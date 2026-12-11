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

export async function assertAccounts(
  db: Db,
  companyId: string,
  dto: Record<string, unknown>,
): Promise<void> {
  const labels: Record<string, string> = {
    inventoryAccountId: 'Inventory account',
    cogsAccountId: 'Cost of goods sold account',
    adjustmentAccountId: 'Inventory adjustment account',
    priceDifferenceAccountId: 'Price difference account',
  };
  for (const f of ACCOUNT_FIELDS) {
    await assertOwned(
      db,
      'account',
      companyId,
      dto[f] as string | null | undefined,
      labels[f],
    );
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
