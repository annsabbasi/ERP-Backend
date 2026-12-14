import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type Db = PrismaService | Prisma.TransactionClient;

export const ACCOUNT_FIELDS = [
  'inventoryAccountId',
  'cogsAccountId',
  'adjustmentAccountId',
  'priceDifferenceAccountId',
] as const;

export async function assertOwned(
  db: Db,
  model: string,
  companyId: string,
  id: string | null | undefined,
  label: string,
  extraWhere: Record<string, unknown> = {},
): Promise<void> {
  if (!id) return;
  const delegate = (
    db as unknown as Record<string, { count: (a: unknown) => Promise<number> }>
  )[model];
  const n = await delegate.count({ where: { id, companyId, ...extraWhere } });
  if (!n) {
    throw new BadRequestException(
      `${label} ${id} does not exist in this company.`,
    );
  }
}

function countOf(db: Db, model: string) {
  return (
    db as unknown as Record<string, { count: (a: unknown) => Promise<number> }>
  )[model];
}

export async function assertActive(
  db: Db,
  model: string,
  companyId: string,
  id: string | null | undefined,
  label: string,
  previous?: string | null,
): Promise<void> {
  if (!id) return;
  await assertOwned(db, model, companyId, id, label);
  if (previous !== undefined && previous === id) return;
  const n = await countOf(db, model).count({
    where: { id, companyId, isActive: true },
  });
  if (!n) {
    throw new BadRequestException(
      `${label} ${id} is inactive and cannot be selected.`,
    );
  }
}

export async function assertAccounts(
  db: Db,
  companyId: string,
  dto: Record<string, unknown>,
  previous?: Record<string, unknown> | null,
): Promise<void> {
  const labels: Record<string, string> = {
    inventoryAccountId: 'Inventory account',
    cogsAccountId: 'Cost of goods sold account',
    adjustmentAccountId: 'Inventory adjustment account',
    priceDifferenceAccountId: 'Price difference account',
  };
  for (const f of ACCOUNT_FIELDS) {
    const id = dto[f] as string | null | undefined;
    if (!id) continue;
    await assertOwned(db, 'account', companyId, id, labels[f]);
    if (previous && previous[f] === id) continue;
    const active = await countOf(db, 'account').count({
      where: { id, companyId, isActive: true },
    });
    if (!active) {
      throw new BadRequestException(
        `${labels[f]} ${id} is inactive and cannot be selected.`,
      );
    }
    const posting = await countOf(db, 'account').count({
      where: { id, companyId, isTitle: false },
    });
    if (!posting) {
      throw new BadRequestException(
        `${labels[f]} ${id} is a title account. Choose a posting account.`,
      );
    }
  }
}

export function toDecimal(v: unknown): Prisma.Decimal {
  return new Prisma.Decimal((v as number | string | null | undefined) ?? 0);
}

export function blankToNull<T extends Record<string, unknown>>(dto: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(dto)) out[k] = v === '' ? null : v;
  return out as T;
}
