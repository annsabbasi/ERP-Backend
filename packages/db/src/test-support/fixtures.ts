import { uuidv7 } from '@erp/contracts';
import type pg from 'pg';

// Test data for the isolation suites: one tenant with a row in every app.* table (and an
// invitation), written as the database owner so RLS does not get in the way. The isolation
// tests then look at the data as app_user.

/** Table → Prisma model, for every tenant-owned table. The schema test keeps it complete. */
export const TENANT_TABLES: Readonly<Record<string, string>> = {
  'app.legal_entities': 'LegalEntity',
  'app.branches': 'Branch',
  'app.departments': 'Department',
  'app.positions': 'Position',
  'app.teams': 'Team',
  'app.memberships': 'Membership',
  'app.team_members': 'TeamMember',
  'app.roles': 'Role',
  'app.role_grants': 'RoleGrant',
  'app.membership_roles': 'MembershipRole',
  'app.membership_exceptions': 'MembershipException',
  'app.settings': 'Setting',
  'app.audit_log': 'AuditLog',
  'app.outbox': 'OutboxEvent',
  'app.processed_events': 'ProcessedEvent',
  'app.tenant_module_state': 'TenantModuleState',
  'app.parties': 'Party',
  'app.party_roles': 'PartyRole',
  'app.party_contacts': 'PartyContact',
  'app.party_addresses': 'PartyAddress',
  'app.customer_profiles': 'CustomerProfile',
  'app.supplier_profiles': 'SupplierProfile',
  'app.cost_centres': 'CostCentre',
  'app.budget_heads': 'BudgetHead',
  'app.budget_proposals': 'BudgetProposal',
  'app.budget_proposal_lines': 'BudgetProposalLine',
  'app.annual_budgets': 'AnnualBudget',
  'app.annual_budget_lines': 'AnnualBudgetLine',
  'app.units': 'Unit',
  'app.item_categories': 'ItemCategory',
  'app.items': 'Item',
  'app.warehouses': 'Warehouse',
  'app.stock_moves': 'StockMove',
  'app.stock_balances': 'StockBalance',
  'app.budget_distribution_methods': 'BudgetDistributionMethod',
  'app.budget_scenarios': 'BudgetScenario',
  'app.budget_scenario_lines': 'BudgetScenarioLine',
  'app.item_units': 'ItemUnit',
  'app.item_barcodes': 'ItemBarcode',
  'app.item_warehouses': 'ItemWarehouse',
  'app.item_alternatives': 'ItemAlternative',
  'app.supplier_catalog_numbers': 'SupplierCatalogNumber',
  'app.stock_documents': 'StockDocument',
  'app.stock_document_lines': 'StockDocumentLine',
  'app.document_counters': 'DocumentCounter',
  'app.price_lists': 'PriceList',
  'app.price_list_items': 'PriceListItem',
  'app.special_prices': 'SpecialPrice',
  'identity.invitations': 'Invitation',
};

export type TenantFixture = {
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

let counter = 0;
function code(): string {
  const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  let n = Date.now() * 100 + (counter++ % 100);
  let out = '';
  for (let i = 0; i < 6; i++) {
    out = alphabet[n % 32] + out;
    n = Math.floor(n / 32);
  }
  return `T-${out}`;
}

/** Creates a tenant and one row in every tenant-owned table. */
export async function createTenantWithData(
  owner: pg.Client,
  label: string,
): Promise<TenantFixture> {
  const f: TenantFixture = {
    tenantId: uuidv7(),
    code: code(),
    slug: `${label}-${Date.now().toString(36)}-${counter}`,
    legalEntityId: uuidv7(),
    branchId: uuidv7(),
    departmentId: uuidv7(),
    positionId: uuidv7(),
    teamId: uuidv7(),
    membershipId: uuidv7(),
    roleId: uuidv7(),
    partyId: uuidv7(),
    partyContactId: uuidv7(),
    partyAddressId: uuidv7(),
    customerProfileId: uuidv7(),
    supplierProfileId: uuidv7(),
    costCentreId: uuidv7(),
    budgetHeadId: uuidv7(),
    budgetProposalId: uuidv7(),
    budgetProposalLineId: uuidv7(),
    annualBudgetId: uuidv7(),
    annualBudgetLineId: uuidv7(),
    unitId: uuidv7(),
    itemCategoryId: uuidv7(),
    itemId: uuidv7(),
    warehouseId: uuidv7(),
    stockMoveId: uuidv7(),
    budgetDistributionMethodId: uuidv7(),
    budgetScenarioId: uuidv7(),
    budgetScenarioLineId: uuidv7(),
    alternativeItemId: uuidv7(),
    itemBarcodeId: uuidv7(),
    supplierCatalogNumberId: uuidv7(),
    stockDocumentId: uuidv7(),
    stockDocumentLineId: uuidv7(),
    priceListId: uuidv7(),
    priceListItemId: uuidv7(),
    specialPriceId: uuidv7(),
    invitationId: uuidv7(),
    invitationTokenHash: `${label}-${uuidv7()}`.padEnd(64, '0').slice(0, 64),
  };
  const t = f.tenantId;
  const q = (sql: string, params: unknown[]) => owner.query(sql, params);

  await q(
    `INSERT INTO platform.tenants (id, code, slug, display_name, legal_name, country, base_currency,
       timezone, industry_key, status, region)
     VALUES ($1, $2, $3, $4, $4, 'PK', 'PKR', 'Asia/Karachi', 'restaurant', 'active', 'ap-southeast-1')`,
    [t, f.code, f.slug, `Test ${label}`],
  );
  await q(
    `INSERT INTO app.legal_entities (id, tenant_id, legal_name, base_currency) VALUES ($1, $2, $3, 'PKR')`,
    [f.legalEntityId, t, `Test ${label} (Pvt) Ltd`],
  );
  await q(
    `INSERT INTO app.branches (id, tenant_id, legal_entity_id, name, code, type) VALUES ($1, $2, $3, $4, 'MAIN', 'outlet')`,
    [f.branchId, t, f.legalEntityId, `${label} main`],
  );
  await q(
    `INSERT INTO app.departments (id, tenant_id, name, code) VALUES ($1, $2, 'Kitchen', 'KIT')`,
    [f.departmentId, t],
  );
  await q(
    `INSERT INTO app.positions (id, tenant_id, title, department_id) VALUES ($1, $2, 'Chef', $3)`,
    [f.positionId, t, f.departmentId],
  );
  await q(`INSERT INTO app.teams (id, tenant_id, name) VALUES ($1, $2, 'Evening shift')`, [
    f.teamId,
    t,
  ]);
  await q(
    `INSERT INTO app.memberships (id, tenant_id, kind, display_name, status, primary_branch_id, department_id)
     VALUES ($1, $2, 'device', $3, 'active', $4, $5)`,
    [f.membershipId, t, `${label} waiter`, f.branchId, f.departmentId],
  );
  await q(`INSERT INTO app.team_members (tenant_id, team_id, membership_id) VALUES ($1, $2, $3)`, [
    t,
    f.teamId,
    f.membershipId,
  ]);
  await q(
    `INSERT INTO app.roles (id, tenant_id, key, name, origin) VALUES ($1, $2, 'waiter', 'Waiter', 'template')`,
    [f.roleId, t],
  );
  await q(
    `INSERT INTO app.role_grants (tenant_id, role_id, permission_key, scope_type) VALUES ($1, $2, 'restaurant.orders.create', 'assigned')`,
    [t, f.roleId],
  );
  await q(
    `INSERT INTO app.membership_roles (tenant_id, membership_id, role_id) VALUES ($1, $2, $3)`,
    [t, f.membershipId, f.roleId],
  );
  await q(
    `INSERT INTO app.membership_exceptions (id, tenant_id, membership_id, permission_key, effect, expires_at, reason)
     VALUES ($1, $2, $3, 'restaurant.bills.reprint', 'allow', now() + interval '1 day', 'test')`,
    [uuidv7(), t, f.membershipId],
  );
  await q(
    `INSERT INTO app.settings (id, tenant_id, scope_type, scope_id, module_key, key, value)
     VALUES ($1, $2, 'company', $2, 'core', 'locale', '"en"')`,
    [uuidv7(), t],
  );
  await q(
    `INSERT INTO app.audit_log (id, tenant_id, action, record_type) VALUES ($1, $2, 'test.created', 'tenant')`,
    [uuidv7(), t],
  );
  const eventId = uuidv7();
  await q(`INSERT INTO app.outbox (id, tenant_id, type) VALUES ($1, $2, 'test.happened')`, [
    eventId,
    t,
  ]);
  await q(
    `INSERT INTO app.processed_events (tenant_id, consumer, event_id) VALUES ($1, 'test', $2)`,
    [t, eventId],
  );
  await q(
    `INSERT INTO app.tenant_module_state (tenant_id, module_key, status, version) VALUES ($1, 'restaurant', 'installed', '0')`,
    [t],
  );
  await q(
    `INSERT INTO app.parties (id, tenant_id, kind, name, owner_membership_id)
     VALUES ($1, $2, 'organization', $3, $4)`,
    [f.partyId, t, `${label} Traders`, f.membershipId],
  );
  await q(`INSERT INTO app.party_roles (tenant_id, party_id, role) VALUES ($1, $2, 'customer')`, [
    t,
    f.partyId,
  ]);
  await q(
    `INSERT INTO app.party_contacts (id, tenant_id, party_id, name, is_primary) VALUES ($1, $2, $3, 'Buyer', true)`,
    [f.partyContactId, t, f.partyId],
  );
  await q(
    `INSERT INTO app.party_addresses (id, tenant_id, party_id, kind, line1, country) VALUES ($1, $2, $3, 'billing', 'Mall Road', 'PK')`,
    [f.partyAddressId, t, f.partyId],
  );
  await q(
    `INSERT INTO app.customer_profiles (id, tenant_id, party_id, sales_rep_membership_id) VALUES ($1, $2, $3, $4)`,
    [f.customerProfileId, t, f.partyId, f.membershipId],
  );
  await q(`INSERT INTO app.supplier_profiles (id, tenant_id, party_id) VALUES ($1, $2, $3)`, [
    f.supplierProfileId,
    t,
    f.partyId,
  ]);
  await q(
    `INSERT INTO app.cost_centres (id, tenant_id, code, name, department_id) VALUES ($1, $2, 'CC-1', 'Kitchen costs', $3)`,
    [f.costCentreId, t, f.departmentId],
  );
  await q(
    `INSERT INTO app.budget_heads (id, tenant_id, code, name, kind) VALUES ($1, $2, 'SAL', 'Salaries', 'expense')`,
    [f.budgetHeadId, t],
  );
  await q(
    `INSERT INTO app.budget_proposals (id, tenant_id, fiscal_year, department_id, status, total) VALUES ($1, $2, 2026, $3, 'approved', 1000)`,
    [f.budgetProposalId, t, f.departmentId],
  );
  await q(
    `INSERT INTO app.budget_proposal_lines (id, tenant_id, proposal_id, budget_head_id, cost_centre_id, amount) VALUES ($1, $2, $3, $4, $5, 1000)`,
    [f.budgetProposalLineId, t, f.budgetProposalId, f.budgetHeadId, f.costCentreId],
  );
  await q(
    `INSERT INTO app.annual_budgets (id, tenant_id, fiscal_year, status, total) VALUES ($1, $2, 2026, 'approved', 1000)`,
    [f.annualBudgetId, t],
  );
  await q(
    `INSERT INTO app.annual_budget_lines (id, tenant_id, annual_budget_id, proposal_id, department_id, budget_head_id, amount)
     VALUES ($1, $2, $3, $4, $5, $6, 1000)`,
    [f.annualBudgetLineId, t, f.annualBudgetId, f.budgetProposalId, f.departmentId, f.budgetHeadId],
  );
  await q(`INSERT INTO app.units (id, tenant_id, code, name) VALUES ($1, $2, 'PCS', 'Pieces')`, [
    f.unitId,
    t,
  ]);
  await q(
    `INSERT INTO app.item_categories (id, tenant_id, code, name) VALUES ($1, $2, 'GEN', 'General')`,
    [f.itemCategoryId, t],
  );
  await q(
    `INSERT INTO app.items (id, tenant_id, code, name, type, category_id, unit_id) VALUES ($1, $2, 'RICE', 'Rice', 'stock', $3, $4)`,
    [f.itemId, t, f.itemCategoryId, f.unitId],
  );
  await q(
    `INSERT INTO app.warehouses (id, tenant_id, code, name, branch_id) VALUES ($1, $2, 'MAIN', 'Main store', $3)`,
    [f.warehouseId, t, f.branchId],
  );
  await q(
    `INSERT INTO app.stock_documents (id, tenant_id, kind, number, status, warehouse_id, value, posted_at)
     VALUES ($1, $2, 'receipt', 'GR-000001', 'posted', $3, 50, now())`,
    [f.stockDocumentId, t, f.warehouseId],
  );
  await q(
    `INSERT INTO app.stock_document_lines (id, tenant_id, document_id, item_id, unit_id, quantity, base_quantity, unit_cost)
     VALUES ($1, $2, $3, $4, $5, 5, 5, 10)`,
    [f.stockDocumentLineId, t, f.stockDocumentId, f.itemId, f.unitId],
  );
  await q(`INSERT INTO app.document_counters (tenant_id, series, last) VALUES ($1, 'GR', 1)`, [t]);
  await q(
    `INSERT INTO app.price_lists (id, tenant_id, code, name, is_default) VALUES ($1, $2, 'RETAIL', 'Retail', true)`,
    [f.priceListId, t],
  );
  await q(
    `INSERT INTO app.price_list_items (id, tenant_id, price_list_id, item_id, unit_id, price) VALUES ($1, $2, $3, $4, $5, 15)`,
    [f.priceListItemId, t, f.priceListId, f.itemId, f.unitId],
  );
  await q(
    `INSERT INTO app.special_prices (id, tenant_id, party_id, item_id, unit_id, discount_pct) VALUES ($1, $2, $3, $4, $5, 5)`,
    [f.specialPriceId, t, f.partyId, f.itemId, f.unitId],
  );
  await q(`UPDATE app.customer_profiles SET price_list_id = $2 WHERE id = $1`, [
    f.customerProfileId,
    f.priceListId,
  ]);
  await q(
    `INSERT INTO app.stock_moves (id, tenant_id, document_id, kind, item_id, warehouse_id, quantity, unit_cost)
     VALUES ($1, $2, $3, 'receipt', $4, $5, 5, 10)`,
    [f.stockMoveId, t, f.stockDocumentId, f.itemId, f.warehouseId],
  );
  await q(
    `INSERT INTO app.stock_balances (tenant_id, item_id, warehouse_id, quantity, average_cost) VALUES ($1, $2, $3, 5, 10)`,
    [t, f.itemId, f.warehouseId],
  );
  await q(
    `INSERT INTO app.budget_distribution_methods (id, tenant_id, code, name, ratios)
     VALUES ($1, $2, 'EID', 'Eid heavy', '{8,8,8,8,8,8,8,8,8,8,10,10}')`,
    [f.budgetDistributionMethodId, t],
  );
  await q(
    `INSERT INTO app.budget_scenarios (id, tenant_id, code, name, fiscal_year, is_main, total)
     VALUES ($1, $2, 'MAIN-2026', 'Main 2026-27', 2026, true, 1200)`,
    [f.budgetScenarioId, t],
  );
  await q(
    `INSERT INTO app.budget_scenario_lines (id, tenant_id, scenario_id, budget_head_id, department_id,
       cost_centre_id, distribution_method_id, amount, months)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 1200, '{96,96,96,96,96,96,96,96,96,96,120,120}')`,
    [
      f.budgetScenarioLineId,
      t,
      f.budgetScenarioId,
      f.budgetHeadId,
      f.departmentId,
      f.costCentreId,
      f.budgetDistributionMethodId,
    ],
  );
  await q(
    `UPDATE app.items SET purchase_unit_id = $2, sales_unit_id = $2, preferred_supplier_id = $3 WHERE id = $1`,
    [f.itemId, f.unitId, f.partyId],
  );
  await q(
    `INSERT INTO app.items (id, tenant_id, code, name, type, unit_id) VALUES ($1, $2, 'RICE-B', 'Rice (brown)', 'stock', $3)`,
    [f.alternativeItemId, t, f.unitId],
  );
  await q(
    `INSERT INTO app.item_units (tenant_id, item_id, unit_id, factor) VALUES ($1, $2, $3, 25)`,
    [t, f.alternativeItemId, f.unitId],
  );
  await q(
    `INSERT INTO app.item_barcodes (id, tenant_id, item_id, barcode, unit_id) VALUES ($1, $2, $3, '8964000000017', $4)`,
    [f.itemBarcodeId, t, f.itemId, f.unitId],
  );
  await q(
    `INSERT INTO app.item_warehouses (tenant_id, item_id, warehouse_id, min_qty, max_qty, reorder_point)
     VALUES ($1, $2, $3, 1, 10, 3)`,
    [t, f.itemId, f.warehouseId],
  );
  await q(
    `INSERT INTO app.item_alternatives (tenant_id, item_id, alternative_id, match_pct) VALUES ($1, $2, $3, 90)`,
    [t, f.itemId, f.alternativeItemId],
  );
  await q(
    `INSERT INTO app.supplier_catalog_numbers (id, tenant_id, supplier_id, item_id, catalog_number)
     VALUES ($1, $2, $3, $4, 'NOOR-RICE-25')`,
    [f.supplierCatalogNumberId, t, f.partyId, f.itemId],
  );
  await q(
    `INSERT INTO identity.invitations (id, tenant_id, membership_id, email, kind, token_hash, expires_at)
     VALUES ($1, $2, $3, $4, 'member', $5, now() + interval '7 days')`,
    [f.invitationId, t, f.membershipId, `${label}@example.com`, f.invitationTokenHash],
  );
  return f;
}
