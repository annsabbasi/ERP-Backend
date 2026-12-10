"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/testing.ts
var testing_exports = {};
__export(testing_exports, {
  TENANT_TABLES: () => TENANT_TABLES,
  createTenantWithData: () => createTenantWithData,
  prepareTestDatabase: () => prepareTestDatabase
});
module.exports = __toCommonJS(testing_exports);

// ../../node_modules/.pnpm/tsup@9.0.0_jiti@2.7.0_postcss@8.5.31_typescript@6.0.3/node_modules/tsup/assets/cjs_shims.js
var getImportMetaUrl = () => typeof document === "undefined" ? new URL(`file:${__filename}`).href : document.currentScript && document.currentScript.tagName.toUpperCase() === "SCRIPT" ? document.currentScript.src : new URL("main.js", document.baseURI).href;
var importMetaUrl = /* @__PURE__ */ getImportMetaUrl();

// src/testing.ts
var import_node_child_process = require("child_process");
var import_node_crypto = require("crypto");
var import_node_fs = require("fs");
var import_node_module = require("module");
var import_node_path = require("path");
var import_node_url = require("url");
var import_pg2 = __toESM(require("pg"), 1);

// src/local-only.ts
var LOCAL_HOSTS = /* @__PURE__ */ new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
var GUARDED_URLS = [
  "DATABASE_URL",
  "DIRECT_URL",
  "OPS_DATABASE_URL",
  "AUTH_DATABASE_URL",
  "PLATFORM_DATABASE_URL",
  "REDIS_URL"
];
function isLocalOnly(env) {
  if (env.NODE_ENV?.trim() === "production") return false;
  return env.LOCAL_ONLY?.trim() !== "0";
}
function hostOf(url) {
  try {
    return new URL(url).hostname || void 0;
  } catch {
    return void 0;
  }
}
function nonLocalUrls(env) {
  const found = [];
  for (const name of GUARDED_URLS) {
    const value = env[name]?.trim();
    if (!value) continue;
    const host = hostOf(value);
    if (!host || !LOCAL_HOSTS.has(host)) found.push({ name, host: host ?? "not a valid URL" });
  }
  return found;
}
function assertLocalOnly(env, what) {
  if (!isLocalOnly(env)) return;
  const found = nonLocalUrls(env);
  if (found.length === 0) return;
  const list = found.map(({ name, host }) => `${name} points at "${host}"`).join(", ");
  throw new Error(
    `LOCAL_ONLY is on, so ${what} refuses to run: ${list}. Only localhost, 127.0.0.1 and ::1 are allowed (docs/adr/0007-local-only-until-go-live.md).`
  );
}

// src/roles.ts
var import_pg = __toESM(require("pg"), 1);
var LOGIN_ROLES = [
  { role: "app_user", url: "DATABASE_URL" },
  { role: "app_ops", url: "OPS_DATABASE_URL" },
  { role: "app_auth", url: "AUTH_DATABASE_URL" },
  { role: "app_platform", url: "PLATFORM_DATABASE_URL" }
];
async function enableLocalLoginRoles(env, adminUrl = env.DIRECT_URL) {
  if (!isLocalOnly(env)) throw new Error("db:local-roles runs only while LOCAL_ONLY is on");
  assertLocalOnly({ ...env, DIRECT_URL: adminUrl }, "db:local-roles");
  if (!adminUrl) throw new Error("db:local-roles needs DIRECT_URL (the database owner)");
  const admin = new import_pg.default.Client({ connectionString: withoutSchema(adminUrl) });
  await admin.connect();
  const done = [];
  try {
    for (const { role, url } of LOGIN_ROLES) {
      const value = env[url];
      if (!value) continue;
      const parsed = new URL(value);
      if (decodeURIComponent(parsed.username) !== role) {
        throw new Error(`${url} must connect as ${role}, not "${parsed.username}"`);
      }
      const password = decodeURIComponent(parsed.password);
      if (!password) throw new Error(`${url} has no password`);
      const { rows } = await admin.query(
        "SELECT format($$ALTER ROLE %I LOGIN PASSWORD %L$$, $1::text, $2::text) AS sql",
        [role, password]
      );
      await admin.query(rows[0].sql);
      done.push(role);
    }
  } finally {
    await admin.end();
  }
  return done;
}
function withoutSchema(url) {
  const u = new URL(url);
  u.searchParams.delete("schema");
  return u.toString();
}

// src/test-support/fixtures.ts
var import_contracts = require("@erp/contracts");
var TENANT_TABLES = {
  "app.legal_entities": "LegalEntity",
  "app.branches": "Branch",
  "app.departments": "Department",
  "app.positions": "Position",
  "app.teams": "Team",
  "app.memberships": "Membership",
  "app.team_members": "TeamMember",
  "app.roles": "Role",
  "app.role_grants": "RoleGrant",
  "app.membership_roles": "MembershipRole",
  "app.membership_exceptions": "MembershipException",
  "app.settings": "Setting",
  "app.audit_log": "AuditLog",
  "app.outbox": "OutboxEvent",
  "app.processed_events": "ProcessedEvent",
  "app.tenant_module_state": "TenantModuleState",
  "app.parties": "Party",
  "app.party_roles": "PartyRole",
  "app.party_contacts": "PartyContact",
  "app.party_addresses": "PartyAddress",
  "app.customer_profiles": "CustomerProfile",
  "app.supplier_profiles": "SupplierProfile",
  "app.cost_centres": "CostCentre",
  "app.budget_heads": "BudgetHead",
  "app.budget_proposals": "BudgetProposal",
  "app.budget_proposal_lines": "BudgetProposalLine",
  "app.annual_budgets": "AnnualBudget",
  "app.annual_budget_lines": "AnnualBudgetLine",
  "app.units": "Unit",
  "app.item_categories": "ItemCategory",
  "app.items": "Item",
  "app.warehouses": "Warehouse",
  "app.stock_moves": "StockMove",
  "app.stock_balances": "StockBalance",
  "app.budget_distribution_methods": "BudgetDistributionMethod",
  "app.budget_scenarios": "BudgetScenario",
  "app.budget_scenario_lines": "BudgetScenarioLine",
  "app.item_units": "ItemUnit",
  "app.item_barcodes": "ItemBarcode",
  "app.item_warehouses": "ItemWarehouse",
  "app.item_alternatives": "ItemAlternative",
  "app.supplier_catalog_numbers": "SupplierCatalogNumber",
  "app.stock_documents": "StockDocument",
  "app.stock_document_lines": "StockDocumentLine",
  "app.document_counters": "DocumentCounter",
  "app.price_lists": "PriceList",
  "app.price_list_items": "PriceListItem",
  "app.special_prices": "SpecialPrice",
  "identity.invitations": "Invitation"
};
var counter = 0;
function code() {
  const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  let n = Date.now() * 100 + counter++ % 100;
  let out = "";
  for (let i = 0; i < 6; i++) {
    out = alphabet[n % 32] + out;
    n = Math.floor(n / 32);
  }
  return `T-${out}`;
}
async function createTenantWithData(owner, label) {
  const f = {
    tenantId: (0, import_contracts.uuidv7)(),
    code: code(),
    slug: `${label}-${Date.now().toString(36)}-${counter}`,
    legalEntityId: (0, import_contracts.uuidv7)(),
    branchId: (0, import_contracts.uuidv7)(),
    departmentId: (0, import_contracts.uuidv7)(),
    positionId: (0, import_contracts.uuidv7)(),
    teamId: (0, import_contracts.uuidv7)(),
    membershipId: (0, import_contracts.uuidv7)(),
    roleId: (0, import_contracts.uuidv7)(),
    partyId: (0, import_contracts.uuidv7)(),
    partyContactId: (0, import_contracts.uuidv7)(),
    partyAddressId: (0, import_contracts.uuidv7)(),
    customerProfileId: (0, import_contracts.uuidv7)(),
    supplierProfileId: (0, import_contracts.uuidv7)(),
    costCentreId: (0, import_contracts.uuidv7)(),
    budgetHeadId: (0, import_contracts.uuidv7)(),
    budgetProposalId: (0, import_contracts.uuidv7)(),
    budgetProposalLineId: (0, import_contracts.uuidv7)(),
    annualBudgetId: (0, import_contracts.uuidv7)(),
    annualBudgetLineId: (0, import_contracts.uuidv7)(),
    unitId: (0, import_contracts.uuidv7)(),
    itemCategoryId: (0, import_contracts.uuidv7)(),
    itemId: (0, import_contracts.uuidv7)(),
    warehouseId: (0, import_contracts.uuidv7)(),
    stockMoveId: (0, import_contracts.uuidv7)(),
    budgetDistributionMethodId: (0, import_contracts.uuidv7)(),
    budgetScenarioId: (0, import_contracts.uuidv7)(),
    budgetScenarioLineId: (0, import_contracts.uuidv7)(),
    alternativeItemId: (0, import_contracts.uuidv7)(),
    itemBarcodeId: (0, import_contracts.uuidv7)(),
    supplierCatalogNumberId: (0, import_contracts.uuidv7)(),
    stockDocumentId: (0, import_contracts.uuidv7)(),
    stockDocumentLineId: (0, import_contracts.uuidv7)(),
    priceListId: (0, import_contracts.uuidv7)(),
    priceListItemId: (0, import_contracts.uuidv7)(),
    specialPriceId: (0, import_contracts.uuidv7)(),
    invitationId: (0, import_contracts.uuidv7)(),
    invitationTokenHash: `${label}-${(0, import_contracts.uuidv7)()}`.padEnd(64, "0").slice(0, 64)
  };
  const t = f.tenantId;
  const q = (sql, params) => owner.query(sql, params);
  await q(
    `INSERT INTO platform.tenants (id, code, slug, display_name, legal_name, country, base_currency,
       timezone, industry_key, status, region)
     VALUES ($1, $2, $3, $4, $4, 'PK', 'PKR', 'Asia/Karachi', 'restaurant', 'active', 'ap-southeast-1')`,
    [t, f.code, f.slug, `Test ${label}`]
  );
  await q(
    `INSERT INTO app.legal_entities (id, tenant_id, legal_name, base_currency) VALUES ($1, $2, $3, 'PKR')`,
    [f.legalEntityId, t, `Test ${label} (Pvt) Ltd`]
  );
  await q(
    `INSERT INTO app.branches (id, tenant_id, legal_entity_id, name, code, type) VALUES ($1, $2, $3, $4, 'MAIN', 'outlet')`,
    [f.branchId, t, f.legalEntityId, `${label} main`]
  );
  await q(
    `INSERT INTO app.departments (id, tenant_id, name, code) VALUES ($1, $2, 'Kitchen', 'KIT')`,
    [f.departmentId, t]
  );
  await q(
    `INSERT INTO app.positions (id, tenant_id, title, department_id) VALUES ($1, $2, 'Chef', $3)`,
    [f.positionId, t, f.departmentId]
  );
  await q(`INSERT INTO app.teams (id, tenant_id, name) VALUES ($1, $2, 'Evening shift')`, [
    f.teamId,
    t
  ]);
  await q(
    `INSERT INTO app.memberships (id, tenant_id, kind, display_name, status, primary_branch_id, department_id)
     VALUES ($1, $2, 'device', $3, 'active', $4, $5)`,
    [f.membershipId, t, `${label} waiter`, f.branchId, f.departmentId]
  );
  await q(`INSERT INTO app.team_members (tenant_id, team_id, membership_id) VALUES ($1, $2, $3)`, [
    t,
    f.teamId,
    f.membershipId
  ]);
  await q(
    `INSERT INTO app.roles (id, tenant_id, key, name, origin) VALUES ($1, $2, 'waiter', 'Waiter', 'template')`,
    [f.roleId, t]
  );
  await q(
    `INSERT INTO app.role_grants (tenant_id, role_id, permission_key, scope_type) VALUES ($1, $2, 'restaurant.orders.create', 'assigned')`,
    [t, f.roleId]
  );
  await q(
    `INSERT INTO app.membership_roles (tenant_id, membership_id, role_id) VALUES ($1, $2, $3)`,
    [t, f.membershipId, f.roleId]
  );
  await q(
    `INSERT INTO app.membership_exceptions (id, tenant_id, membership_id, permission_key, effect, expires_at, reason)
     VALUES ($1, $2, $3, 'restaurant.bills.reprint', 'allow', now() + interval '1 day', 'test')`,
    [(0, import_contracts.uuidv7)(), t, f.membershipId]
  );
  await q(
    `INSERT INTO app.settings (id, tenant_id, scope_type, scope_id, module_key, key, value)
     VALUES ($1, $2, 'company', $2, 'core', 'locale', '"en"')`,
    [(0, import_contracts.uuidv7)(), t]
  );
  await q(
    `INSERT INTO app.audit_log (id, tenant_id, action, record_type) VALUES ($1, $2, 'test.created', 'tenant')`,
    [(0, import_contracts.uuidv7)(), t]
  );
  const eventId = (0, import_contracts.uuidv7)();
  await q(`INSERT INTO app.outbox (id, tenant_id, type) VALUES ($1, $2, 'test.happened')`, [
    eventId,
    t
  ]);
  await q(
    `INSERT INTO app.processed_events (tenant_id, consumer, event_id) VALUES ($1, 'test', $2)`,
    [t, eventId]
  );
  await q(
    `INSERT INTO app.tenant_module_state (tenant_id, module_key, status, version) VALUES ($1, 'restaurant', 'installed', '0')`,
    [t]
  );
  await q(
    `INSERT INTO app.parties (id, tenant_id, kind, name, owner_membership_id)
     VALUES ($1, $2, 'organization', $3, $4)`,
    [f.partyId, t, `${label} Traders`, f.membershipId]
  );
  await q(`INSERT INTO app.party_roles (tenant_id, party_id, role) VALUES ($1, $2, 'customer')`, [
    t,
    f.partyId
  ]);
  await q(
    `INSERT INTO app.party_contacts (id, tenant_id, party_id, name, is_primary) VALUES ($1, $2, $3, 'Buyer', true)`,
    [f.partyContactId, t, f.partyId]
  );
  await q(
    `INSERT INTO app.party_addresses (id, tenant_id, party_id, kind, line1, country) VALUES ($1, $2, $3, 'billing', 'Mall Road', 'PK')`,
    [f.partyAddressId, t, f.partyId]
  );
  await q(
    `INSERT INTO app.customer_profiles (id, tenant_id, party_id, sales_rep_membership_id) VALUES ($1, $2, $3, $4)`,
    [f.customerProfileId, t, f.partyId, f.membershipId]
  );
  await q(`INSERT INTO app.supplier_profiles (id, tenant_id, party_id) VALUES ($1, $2, $3)`, [
    f.supplierProfileId,
    t,
    f.partyId
  ]);
  await q(
    `INSERT INTO app.cost_centres (id, tenant_id, code, name, department_id) VALUES ($1, $2, 'CC-1', 'Kitchen costs', $3)`,
    [f.costCentreId, t, f.departmentId]
  );
  await q(
    `INSERT INTO app.budget_heads (id, tenant_id, code, name, kind) VALUES ($1, $2, 'SAL', 'Salaries', 'expense')`,
    [f.budgetHeadId, t]
  );
  await q(
    `INSERT INTO app.budget_proposals (id, tenant_id, fiscal_year, department_id, status, total) VALUES ($1, $2, 2026, $3, 'approved', 1000)`,
    [f.budgetProposalId, t, f.departmentId]
  );
  await q(
    `INSERT INTO app.budget_proposal_lines (id, tenant_id, proposal_id, budget_head_id, cost_centre_id, amount) VALUES ($1, $2, $3, $4, $5, 1000)`,
    [f.budgetProposalLineId, t, f.budgetProposalId, f.budgetHeadId, f.costCentreId]
  );
  await q(
    `INSERT INTO app.annual_budgets (id, tenant_id, fiscal_year, status, total) VALUES ($1, $2, 2026, 'approved', 1000)`,
    [f.annualBudgetId, t]
  );
  await q(
    `INSERT INTO app.annual_budget_lines (id, tenant_id, annual_budget_id, proposal_id, department_id, budget_head_id, amount)
     VALUES ($1, $2, $3, $4, $5, $6, 1000)`,
    [f.annualBudgetLineId, t, f.annualBudgetId, f.budgetProposalId, f.departmentId, f.budgetHeadId]
  );
  await q(`INSERT INTO app.units (id, tenant_id, code, name) VALUES ($1, $2, 'PCS', 'Pieces')`, [
    f.unitId,
    t
  ]);
  await q(
    `INSERT INTO app.item_categories (id, tenant_id, code, name) VALUES ($1, $2, 'GEN', 'General')`,
    [f.itemCategoryId, t]
  );
  await q(
    `INSERT INTO app.items (id, tenant_id, code, name, type, category_id, unit_id) VALUES ($1, $2, 'RICE', 'Rice', 'stock', $3, $4)`,
    [f.itemId, t, f.itemCategoryId, f.unitId]
  );
  await q(
    `INSERT INTO app.warehouses (id, tenant_id, code, name, branch_id) VALUES ($1, $2, 'MAIN', 'Main store', $3)`,
    [f.warehouseId, t, f.branchId]
  );
  await q(
    `INSERT INTO app.stock_documents (id, tenant_id, kind, number, status, warehouse_id, value, posted_at)
     VALUES ($1, $2, 'receipt', 'GR-000001', 'posted', $3, 50, now())`,
    [f.stockDocumentId, t, f.warehouseId]
  );
  await q(
    `INSERT INTO app.stock_document_lines (id, tenant_id, document_id, item_id, unit_id, quantity, base_quantity, unit_cost)
     VALUES ($1, $2, $3, $4, $5, 5, 5, 10)`,
    [f.stockDocumentLineId, t, f.stockDocumentId, f.itemId, f.unitId]
  );
  await q(`INSERT INTO app.document_counters (tenant_id, series, last) VALUES ($1, 'GR', 1)`, [t]);
  await q(
    `INSERT INTO app.price_lists (id, tenant_id, code, name, is_default) VALUES ($1, $2, 'RETAIL', 'Retail', true)`,
    [f.priceListId, t]
  );
  await q(
    `INSERT INTO app.price_list_items (id, tenant_id, price_list_id, item_id, unit_id, price) VALUES ($1, $2, $3, $4, $5, 15)`,
    [f.priceListItemId, t, f.priceListId, f.itemId, f.unitId]
  );
  await q(
    `INSERT INTO app.special_prices (id, tenant_id, party_id, item_id, unit_id, discount_pct) VALUES ($1, $2, $3, $4, $5, 5)`,
    [f.specialPriceId, t, f.partyId, f.itemId, f.unitId]
  );
  await q(`UPDATE app.customer_profiles SET price_list_id = $2 WHERE id = $1`, [
    f.customerProfileId,
    f.priceListId
  ]);
  await q(
    `INSERT INTO app.stock_moves (id, tenant_id, document_id, kind, item_id, warehouse_id, quantity, unit_cost)
     VALUES ($1, $2, $3, 'receipt', $4, $5, 5, 10)`,
    [f.stockMoveId, t, f.stockDocumentId, f.itemId, f.warehouseId]
  );
  await q(
    `INSERT INTO app.stock_balances (tenant_id, item_id, warehouse_id, quantity, average_cost) VALUES ($1, $2, $3, 5, 10)`,
    [t, f.itemId, f.warehouseId]
  );
  await q(
    `INSERT INTO app.budget_distribution_methods (id, tenant_id, code, name, ratios)
     VALUES ($1, $2, 'EID', 'Eid heavy', '{8,8,8,8,8,8,8,8,8,8,10,10}')`,
    [f.budgetDistributionMethodId, t]
  );
  await q(
    `INSERT INTO app.budget_scenarios (id, tenant_id, code, name, fiscal_year, is_main, total)
     VALUES ($1, $2, 'MAIN-2026', 'Main 2026-27', 2026, true, 1200)`,
    [f.budgetScenarioId, t]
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
      f.budgetDistributionMethodId
    ]
  );
  await q(
    `UPDATE app.items SET purchase_unit_id = $2, sales_unit_id = $2, preferred_supplier_id = $3 WHERE id = $1`,
    [f.itemId, f.unitId, f.partyId]
  );
  await q(
    `INSERT INTO app.items (id, tenant_id, code, name, type, unit_id) VALUES ($1, $2, 'RICE-B', 'Rice (brown)', 'stock', $3)`,
    [f.alternativeItemId, t, f.unitId]
  );
  await q(
    `INSERT INTO app.item_units (tenant_id, item_id, unit_id, factor) VALUES ($1, $2, $3, 25)`,
    [t, f.alternativeItemId, f.unitId]
  );
  await q(
    `INSERT INTO app.item_barcodes (id, tenant_id, item_id, barcode, unit_id) VALUES ($1, $2, $3, '8964000000017', $4)`,
    [f.itemBarcodeId, t, f.itemId, f.unitId]
  );
  await q(
    `INSERT INTO app.item_warehouses (tenant_id, item_id, warehouse_id, min_qty, max_qty, reorder_point)
     VALUES ($1, $2, $3, 1, 10, 3)`,
    [t, f.itemId, f.warehouseId]
  );
  await q(
    `INSERT INTO app.item_alternatives (tenant_id, item_id, alternative_id, match_pct) VALUES ($1, $2, $3, 90)`,
    [t, f.itemId, f.alternativeItemId]
  );
  await q(
    `INSERT INTO app.supplier_catalog_numbers (id, tenant_id, supplier_id, item_id, catalog_number)
     VALUES ($1, $2, $3, $4, 'NOOR-RICE-25')`,
    [f.supplierCatalogNumberId, t, f.partyId, f.itemId]
  );
  await q(
    `INSERT INTO identity.invitations (id, tenant_id, membership_id, email, kind, token_hash, expires_at)
     VALUES ($1, $2, $3, $4, 'member', $5, now() + interval '7 days')`,
    [f.invitationId, t, f.membershipId, `${label}@example.com`, f.invitationTokenHash]
  );
  return f;
}

// src/testing.ts
var DEFAULT_SERVER = "postgresql://erp:erp@localhost:5433";
function urlFor(server, user, password, database) {
  const u = new URL(server);
  u.username = user;
  u.password = password;
  u.pathname = `/${database}`;
  return u.toString();
}
async function prepareTestDatabase(name) {
  if (!/^erp_test_[a-z0-9_]+$/.test(name))
    throw new Error(`test database names start with erp_test_: ${name}`);
  const server = process.env.TEST_PG_SERVER ?? DEFAULT_SERVER;
  if (!LOCAL_HOSTS.has(hostOf(server) ?? ""))
    throw new Error(`TEST_PG_SERVER must be local: ${hostOf(server)}`);
  const owner = new URL(server);
  const db = testDatabase(server, name);
  const admin = new import_pg2.default.Client({
    connectionString: urlFor(
      server,
      decodeURIComponent(owner.username),
      decodeURIComponent(owner.password),
      "postgres"
    )
  });
  await admin.connect();
  await admin.query("SELECT pg_advisory_lock($1)", [PREPARE_LOCK]);
  try {
    await admin.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
    await ensureTemplate(admin, server);
    await admin.query(`CREATE DATABASE "${name}" TEMPLATE "${TEMPLATE}"`);
    await enableLocalLoginRoles(
      {
        LOCAL_ONLY: "1",
        DATABASE_URL: db.appUrl,
        OPS_DATABASE_URL: db.opsUrl,
        AUTH_DATABASE_URL: db.authUrl,
        PLATFORM_DATABASE_URL: db.platformUrl
      },
      db.ownerUrl
    );
  } finally {
    await admin.query("SELECT pg_advisory_unlock($1)", [PREPARE_LOCK]);
    await admin.end();
  }
  return db;
}
var PREPARE_LOCK = 727001;
var TEMPLATE = "erp_test_template";
function testDatabase(server, name) {
  const owner = new URL(server);
  return {
    name,
    ownerUrl: urlFor(
      server,
      decodeURIComponent(owner.username),
      decodeURIComponent(owner.password),
      name
    ),
    appUrl: urlFor(
      server,
      "app_user",
      process.env.TEST_APP_USER_PASSWORD ?? "app_user_local",
      name
    ),
    opsUrl: urlFor(server, "app_ops", process.env.TEST_APP_OPS_PASSWORD ?? "app_ops_local", name),
    authUrl: urlFor(
      server,
      "app_auth",
      process.env.TEST_APP_AUTH_PASSWORD ?? "app_auth_local",
      name
    ),
    platformUrl: urlFor(
      server,
      "app_platform",
      process.env.TEST_APP_PLATFORM_PASSWORD ?? "app_platform_local",
      name
    )
  };
}
var packageDir = (0, import_node_path.resolve)((0, import_node_path.dirname)((0, import_node_url.fileURLToPath)(importMetaUrl)), "..");
function migrationsFingerprint() {
  const dir = (0, import_node_path.resolve)(packageDir, "prisma", "migrations");
  const hash = (0, import_node_crypto.createHash)("sha256");
  for (const entry of (0, import_node_fs.readdirSync)(dir).sort()) {
    const file = (0, import_node_path.resolve)(dir, entry, "migration.sql");
    if ((0, import_node_fs.existsSync)(file)) hash.update(entry).update((0, import_node_fs.readFileSync)(file));
  }
  return hash.digest("hex").slice(0, 32);
}
async function ensureTemplate(admin, server) {
  const fingerprint = migrationsFingerprint();
  const { rows } = await admin.query(
    `SELECT shobj_description(oid, 'pg_database') AS note FROM pg_database WHERE datname = $1`,
    [TEMPLATE]
  );
  if (rows[0]?.note === fingerprint) return;
  await admin.query(`DROP DATABASE IF EXISTS "${TEMPLATE}" WITH (FORCE)`);
  await admin.query(`CREATE DATABASE "${TEMPLATE}"`);
  migrate(testDatabase(server, TEMPLATE));
  await admin.query(`COMMENT ON DATABASE "${TEMPLATE}" IS '${fingerprint}'`);
}
function migrate(db) {
  const prismaCli = (0, import_node_module.createRequire)((0, import_node_path.resolve)(packageDir, "package.json")).resolve(
    "prisma/build/index.js"
  );
  const redis = process.env.REDIS_URL;
  const result = (0, import_node_child_process.spawnSync)(process.execPath, [prismaCli, "migrate", "deploy"], {
    cwd: packageDir,
    env: {
      ...process.env,
      LOCAL_ONLY: "1",
      DATABASE_URL: `${db.ownerUrl}?schema=platform`,
      DIRECT_URL: `${db.ownerUrl}?schema=platform`,
      OPS_DATABASE_URL: db.opsUrl,
      AUTH_DATABASE_URL: db.authUrl,
      PLATFORM_DATABASE_URL: db.platformUrl,
      REDIS_URL: redis && LOCAL_HOSTS.has(hostOf(redis) ?? "") ? redis : "redis://localhost:6381"
    },
    encoding: "utf8"
  });
  if (result.status !== 0) {
    throw new Error(`migrate deploy failed for ${db.name}:
${result.stdout}
${result.stderr}`);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TENANT_TABLES,
  createTenantWithData,
  prepareTestDatabase
});
