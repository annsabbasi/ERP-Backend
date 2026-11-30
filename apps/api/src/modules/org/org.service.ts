import { Injectable } from '@nestjs/common';
import {
  CostCentreInputSchema,
  DepartmentInputSchema,
  MasterListQuerySchema,
  type CostCentre,
  type Department,
} from '@erp/contracts';
import type { Prisma } from '@erp/db';
import type { z } from 'zod';
import { assertIfMatch } from '../../common/etag';
import { ProblemException } from '../../common/problem';
import { assertId, fieldConflict, fieldInvalid, ref, Records } from '../../common/records';
import { ScopeService } from '../access/scope.service';
import { DatabaseService } from '../database/database.service';

// Departments with their head, and cost centres (Part 04 §4.7, core.org). Codes are unique in
// the company; records are archived, never deleted, so budgets and history keep pointing at them.

type ListQuery = z.output<typeof MasterListQuerySchema>;
type DepartmentInput = z.output<typeof DepartmentInputSchema>;
type CostCentreInput = z.output<typeof CostCentreInputSchema>;

const DEPARTMENT_SCOPE = { createdBy: 'createdBy', department: 'id' } as const;

function search(q: string | undefined) {
  return q
    ? {
        OR: [
          { code: { contains: q.toUpperCase() } },
          { name: { contains: q, mode: 'insensitive' as const } },
        ],
      }
    : {};
}

@Injectable()
export class OrgService {
  constructor(
    private readonly db: DatabaseService,
    private readonly scope: ScopeService,
    private readonly records: Records,
  ) {}

  // ───────────────────────────── departments ─────────────────────────────

  async departments(query: ListQuery): Promise<{ data: Department[] }> {
    const scope = this.scope.where('core.departments.view', DEPARTMENT_SCOPE);
    const rows = await this.db.tx.department.findMany({
      where: {
        AND: [
          (scope ?? {}) as Prisma.DepartmentWhereInput,
          { archivedAt: query.archived ? { not: null } : null },
          search(query.q),
        ],
      },
      orderBy: [{ code: 'asc' }],
      take: 1000,
    });
    return { data: await this.toDepartments(rows) };
  }

  async createDepartment(input: DepartmentInput): Promise<Department> {
    const { membershipId, tenantId } = this.records.access();
    await this.checkDepartmentCode(input.code, null);
    await this.checkParent(null, input.parent_id);
    await this.records.assertActiveMember('head_membership_id', input.head_membership_id);
    const row = await this.db.tx.department.create({
      data: {
        tenantId,
        code: input.code,
        name: input.name,
        parentId: input.parent_id,
        headMembershipId: input.head_membership_id,
        createdBy: membershipId,
        updatedBy: membershipId,
      },
    });
    await this.records.audit('department.created', 'department', row.id, null, { ...input });
    return (await this.toDepartments([row]))[0]!;
  }

  async updateDepartment(
    id: string,
    ifMatch: string | undefined,
    input: DepartmentInput,
  ): Promise<Department> {
    const current = await this.loadDepartment(id, 'core.departments.update');
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the department first');
    await this.checkDepartmentCode(input.code, id);
    await this.checkParent(id, input.parent_id);
    await this.records.assertActiveMember(
      'head_membership_id',
      input.head_membership_id,
      current.headMembershipId,
    );
    await this.bump('department', id, current.version, {
      code: input.code,
      name: input.name,
      parentId: input.parent_id,
      headMembershipId: input.head_membership_id,
      updatedBy: this.records.access().membershipId,
    });
    await this.records.audit(
      'department.updated',
      'department',
      id,
      {
        code: current.code,
        name: current.name,
        parent_id: current.parentId,
        head_membership_id: current.headMembershipId,
      },
      { ...input },
    );
    const row = await this.db.tx.department.findUniqueOrThrow({ where: { id } });
    return (await this.toDepartments([row]))[0]!;
  }

  async archiveDepartment(id: string, ifMatch: string | undefined, archived: boolean) {
    const current = await this.loadDepartment(id, 'core.departments.delete');
    assertIfMatch(ifMatch, current.version);
    if (archived === (current.archivedAt !== null)) {
      throw new ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
    }
    await this.bump('department', id, current.version, {
      archivedAt: archived ? new Date() : null,
      updatedBy: this.records.access().membershipId,
    });
    await this.records.audit(
      archived ? 'department.archived' : 'department.restored',
      'department',
      id,
      null,
      null,
    );
    const row = await this.db.tx.department.findUniqueOrThrow({ where: { id } });
    return (await this.toDepartments([row]))[0]!;
  }

  // ───────────────────────────── cost centres ─────────────────────────────

  async costCentres(query: ListQuery): Promise<{ data: CostCentre[] }> {
    const rows = await this.db.tx.costCentre.findMany({
      where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
      orderBy: [{ code: 'asc' }],
      take: 1000,
    });
    return { data: await this.toCostCentres(rows) };
  }

  async createCostCentre(input: CostCentreInput): Promise<CostCentre> {
    const { membershipId, tenantId } = this.records.access();
    await this.checkCostCentreCode(input.code, null);
    await this.checkActiveDepartment('department_id', input.department_id);
    const row = await this.db.tx.costCentre.create({
      data: {
        tenantId,
        code: input.code,
        name: input.name,
        departmentId: input.department_id,
        createdBy: membershipId,
        updatedBy: membershipId,
      },
    });
    await this.records.audit('cost_centre.created', 'cost_centre', row.id, null, { ...input });
    return (await this.toCostCentres([row]))[0]!;
  }

  async updateCostCentre(
    id: string,
    ifMatch: string | undefined,
    input: CostCentreInput,
  ): Promise<CostCentre> {
    assertId(id);
    const current = await this.db.tx.costCentre.findUnique({ where: { id } });
    if (!current) throw new ProblemException('not_found');
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the cost centre first');
    await this.checkCostCentreCode(input.code, id);
    if (input.department_id !== current.departmentId) {
      await this.checkActiveDepartment('department_id', input.department_id);
    }
    await this.bump('costCentre', id, current.version, {
      code: input.code,
      name: input.name,
      departmentId: input.department_id,
      updatedBy: this.records.access().membershipId,
    });
    await this.records.audit(
      'cost_centre.updated',
      'cost_centre',
      id,
      { code: current.code, name: current.name, department_id: current.departmentId },
      { ...input },
    );
    const row = await this.db.tx.costCentre.findUniqueOrThrow({ where: { id } });
    return (await this.toCostCentres([row]))[0]!;
  }

  async archiveCostCentre(id: string, ifMatch: string | undefined, archived: boolean) {
    assertId(id);
    const current = await this.db.tx.costCentre.findUnique({ where: { id } });
    if (!current) throw new ProblemException('not_found');
    assertIfMatch(ifMatch, current.version);
    if (archived === (current.archivedAt !== null)) {
      throw new ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
    }
    await this.bump('costCentre', id, current.version, {
      archivedAt: archived ? new Date() : null,
      updatedBy: this.records.access().membershipId,
    });
    await this.records.audit(
      archived ? 'cost_centre.archived' : 'cost_centre.restored',
      'cost_centre',
      id,
      null,
      null,
    );
    const row = await this.db.tx.costCentre.findUniqueOrThrow({ where: { id } });
    return (await this.toCostCentres([row]))[0]!;
  }

  // ───────────────────────────── helpers ─────────────────────────────

  private async loadDepartment(id: string, permission: string) {
    assertId(id);
    return this.scope.one(permission, DEPARTMENT_SCOPE, (scope) =>
      this.db.tx.department.findFirst({
        where: { AND: [{ id }, (scope ?? {}) as Prisma.DepartmentWhereInput] },
      }),
    );
  }

  /** Writes and moves the version on, only if nobody saved in between (§11.9). */
  private async bump(
    model: 'department' | 'costCentre',
    id: string,
    version: number,
    data: Record<string, unknown>,
  ): Promise<void> {
    const delegate = this.db.tx[model] as unknown as {
      updateMany(args: object): Promise<{ count: number }>;
    };
    const { count } = await delegate.updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });
    if (count !== 1) {
      throw new ProblemException(
        'precondition_failed',
        'The record was changed by someone else; reload it',
      );
    }
  }

  private async checkDepartmentCode(code: string, exceptId: string | null): Promise<void> {
    const taken = await this.db.tx.department.findFirst({
      where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { id: true },
    });
    if (taken) throw fieldConflict('code', 'Another department already uses this code');
  }

  private async checkCostCentreCode(code: string, exceptId: string | null): Promise<void> {
    const taken = await this.db.tx.costCentre.findFirst({
      where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { id: true },
    });
    if (taken) throw fieldConflict('code', 'Another cost centre already uses this code');
  }

  async checkActiveDepartment(field: string, id: string | null): Promise<void> {
    if (!id) return;
    const found = await this.db.tx.department.findFirst({
      where: { id, archivedAt: null },
      select: { id: true },
    });
    if (!found) throw fieldInvalid(field, 'Choose an active department');
  }

  /** The parent must be an active department, and not the department itself or below it. */
  private async checkParent(id: string | null, parentId: string | null): Promise<void> {
    if (!parentId) return;
    if (parentId === id) throw fieldInvalid('parent_id', 'A department cannot be its own parent');
    await this.checkActiveDepartment('parent_id', parentId);
    if (!id) return;
    const all = await this.db.tx.department.findMany({ select: { id: true, parentId: true } });
    const parentOf = new Map(all.map((d) => [d.id, d.parentId]));
    for (let at: string | null = parentId, steps = 0; at && steps < 1000; steps++) {
      if (at === id) throw fieldInvalid('parent_id', 'A department cannot sit below itself');
      at = parentOf.get(at) ?? null;
    }
  }

  private async toDepartments(rows: Prisma.DepartmentGetPayload<object>[]): Promise<Department[]> {
    const parentIds = rows.map((r) => r.parentId).filter((v): v is string => Boolean(v));
    const parents = parentIds.length
      ? await this.db.tx.department.findMany({
          where: { id: { in: parentIds } },
          select: { id: true, code: true, name: true },
        })
      : [];
    const byId = new Map(parents.map((p) => [p.id, p]));
    const names = await this.records.memberNames(rows.map((r) => r.headMembershipId));
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      parent: r.parentId ? (byId.get(r.parentId) ?? null) : null,
      head: ref(r.headMembershipId, names),
      archived_at: r.archivedAt?.toISOString() ?? null,
      updated_at: r.updatedAt.toISOString(),
      version: r.version,
    }));
  }

  private async toCostCentres(rows: Prisma.CostCentreGetPayload<object>[]): Promise<CostCentre[]> {
    const ids = rows.map((r) => r.departmentId).filter((v): v is string => Boolean(v));
    const departments = ids.length
      ? await this.db.tx.department.findMany({
          where: { id: { in: ids } },
          select: { id: true, code: true, name: true },
        })
      : [];
    const byId = new Map(departments.map((d) => [d.id, d]));
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      department: r.departmentId ? (byId.get(r.departmentId) ?? null) : null,
      archived_at: r.archivedAt?.toISOString() ?? null,
      updated_at: r.updatedAt.toISOString(),
      version: r.version,
    }));
  }
}
