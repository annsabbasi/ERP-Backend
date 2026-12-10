import pg from 'pg';

/** Table → Prisma model, for every tenant-owned table. The schema test keeps it complete. */
declare const TENANT_TABLES: Readonly<Record<string, string>>;
type TenantFixture = {
    tenantId: string;
    code: string;
    slug: string;
    legalEntityId: string;
    branchId: string;
    departmentId: string;
    positionId: string;
    teamId: string;
    membershipId: string;
    roleId: string;
    partyId: string;
    partyContactId: string;
    partyAddressId: string;
    customerProfileId: string;
    supplierProfileId: string;
    costCentreId: string;
    budgetHeadId: string;
    budgetProposalId: string;
    budgetProposalLineId: string;
    annualBudgetId: string;
    annualBudgetLineId: string;
    unitId: string;
    itemCategoryId: string;
    itemId: string;
    warehouseId: string;
    stockMoveId: string;
    budgetDistributionMethodId: string;
    budgetScenarioId: string;
    budgetScenarioLineId: string;
    alternativeItemId: string;
    itemBarcodeId: string;
    supplierCatalogNumberId: string;
    stockDocumentId: string;
    stockDocumentLineId: string;
    priceListId: string;
    priceListItemId: string;
    specialPriceId: string;
    invitationId: string;
    invitationTokenHash: string;
};
/** Creates a tenant and one row in every tenant-owned table. */
declare function createTenantWithData(owner: pg.Client, label: string): Promise<TenantFixture>;

type TestDatabase = {
    name: string;
    /** Owner (superuser) URL: fixtures that need to bypass RLS. */
    ownerUrl: string;
    /** app_user: what the API uses; RLS applies. */
    appUrl: string;
    /** app_ops: BYPASSRLS jobs. */
    opsUrl: string;
    /** app_auth: the auth module; sign-in secrets, no tenant data (ADR 0008). */
    authUrl: string;
    /** app_platform: the Platform Console; control-plane tables only (F4). */
    platformUrl: string;
};
/**
 * Drops and recreates `name` as a copy of the migrated template, and enables the login roles.
 * TEST_PG_SERVER (default postgresql://erp:erp@localhost:5433) must be a local superuser.
 */
declare function prepareTestDatabase(name: string): Promise<TestDatabase>;

export { TENANT_TABLES, createTenantWithData, prepareTestDatabase };
export type { TenantFixture, TestDatabase };
