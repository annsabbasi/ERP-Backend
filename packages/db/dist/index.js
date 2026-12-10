import {
  Decimal,
  PrismaClient,
  createPrismaClient,
  enums_exports,
  prismaNamespace_exports,
  seedConsoleData,
  syncCatalogue
} from "./chunk-JTMGFYDA.js";
import {
  LOGIN_ROLES,
  enableLocalLoginRoles,
  withoutSchema
} from "./chunk-JKG5KCVE.js";
import {
  GUARDED_URLS,
  LOCAL_HOSTS,
  assertLocalOnly,
  hostOf,
  isLocalOnly,
  nonLocalUrls
} from "./chunk-OJXIDCHZ.js";

// src/migration-guard.ts
var DESTRUCTIVE_COMMANDS = [
  ["migrate", "dev"],
  ["migrate", "reset"],
  ["db", "push"]
];
function destructiveCommand(argv) {
  const words = argv.filter((arg) => !arg.startsWith("-"));
  for (const [first, second] of DESTRUCTIVE_COMMANDS) {
    for (let i = 0; i < words.length - 1; i++) {
      if (words[i] === first && words[i + 1] === second) return `${first} ${second}`;
    }
  }
  return void 0;
}
function assertLocalForDestructive(argv, url) {
  const command = destructiveCommand(argv);
  if (!command) return;
  const host = url ? hostOf(url) : void 0;
  if (host && LOCAL_HOSTS.has(host)) return;
  throw new Error(
    `Refusing "prisma ${command}": the database host is "${host ?? "unknown"}". It is allowed only against localhost. Use "pnpm --filter @erp/db db:migrate:deploy" for any other database.`
  );
}

// src/tenant.ts
import { AsyncLocalStorage } from "async_hooks";
var TENANT_MODELS = /* @__PURE__ */ new Set([
  "Membership",
  "Role",
  "RoleGrant",
  "MembershipRole",
  "MembershipException",
  "LegalEntity",
  "Branch",
  "Department",
  "Team",
  "TeamMember",
  "Position",
  "Setting",
  "AuditLog",
  "OutboxEvent",
  "ProcessedEvent",
  "TenantModuleState",
  "Party",
  "PartyRole",
  "PartyContact",
  "PartyAddress",
  "CustomerProfile",
  "SupplierProfile",
  "CostCentre",
  "BudgetHead",
  "BudgetProposal",
  "BudgetProposalLine",
  "AnnualBudget",
  "AnnualBudgetLine",
  "Unit",
  "ItemCategory",
  "Item",
  "Warehouse",
  "StockMove",
  "StockBalance",
  "BudgetDistributionMethod",
  "BudgetScenario",
  "BudgetScenarioLine",
  "ItemUnit",
  "ItemBarcode",
  "ItemWarehouse",
  "ItemAlternative",
  "SupplierCatalogNumber",
  "StockDocument",
  "StockDocumentLine",
  "DocumentCounter",
  "PriceList",
  "PriceListItem",
  "SpecialPrice",
  "Invitation"
]);
var TenantContextMissingError = class extends Error {
  constructor(model, operation) {
    super(`No tenant context for ${model}.${operation}: tenant-owned data needs one (fail closed)`);
    this.name = "TenantContextMissingError";
  }
};
var TenantMismatchError = class extends Error {
  constructor(model) {
    super(`${model}: tenant_id in the data does not match the current tenant`);
    this.name = "TenantMismatchError";
  }
};
var storage = new AsyncLocalStorage();
function currentTenantId() {
  return storage.getStore()?.tenantId;
}
function withTenantData(model, data, tenantId) {
  if (Array.isArray(data)) return data.map((row2) => withTenantData(model, row2, tenantId));
  const row = data ?? {};
  if (row.tenantId !== void 0 && row.tenantId !== tenantId) throw new TenantMismatchError(model);
  return { ...row, tenantId };
}
function scoped(where, tenantId) {
  return where ? { AND: [where, { tenantId }] } : { tenantId };
}
function scopeArgs(model, operation, args, tenantId) {
  switch (operation) {
    case "create":
      return { ...args, data: withTenantData(model, args.data, tenantId) };
    case "createMany":
    case "createManyAndReturn":
      return { ...args, data: withTenantData(model, args.data, tenantId) };
    case "upsert":
      return {
        ...args,
        where: { ...args.where, tenantId },
        create: withTenantData(model, args.create, tenantId)
      };
    case "findUnique":
    case "findUniqueOrThrow":
    case "update":
    case "delete":
      return { ...args, where: { ...args.where, tenantId } };
    case "findFirst":
    case "findFirstOrThrow":
    case "findMany":
    case "count":
    case "aggregate":
    case "groupBy":
    case "updateMany":
    case "updateManyAndReturn":
    case "deleteMany":
      return { ...args, where: scoped(args.where, tenantId) };
    default:
      throw new Error(`Tenant scoping does not know Prisma operation "${operation}" on ${model}`);
  }
}
var tenantScope = prismaNamespace_exports.defineExtension({
  name: "tenant-scope",
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        if (!TENANT_MODELS.has(model)) return query(args);
        const tenantId = currentTenantId();
        if (!tenantId) throw new TenantContextMissingError(model, operation);
        return query(scopeArgs(model, operation, args ?? {}, tenantId));
      }
    }
  }
});
function extendForTenants(client) {
  return client.$extends(tenantScope);
}
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function withTenant(client, tenantId, work, options = {}) {
  if (!UUID.test(tenantId)) throw new Error("withTenant needs a tenant id (uuid)");
  return storage.run(
    { tenantId },
    () => client.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
        return work(tx);
      },
      { timeout: options.timeout ?? 15e3 }
    )
  );
}

// src/events.ts
var EVENT_TYPE = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;
async function addOutboxEvent(tx, event) {
  if (!EVENT_TYPE.test(event.type))
    throw new Error(`event type must be module.entity.verb: ${event.type}`);
  return tx.outboxEvent.create({
    data: {
      type: event.type,
      aggregateType: event.aggregateType,
      aggregateId: event.aggregateId,
      payload: event.payload ?? {}
    }
  });
}
async function runOnce(tx, consumer, eventId, work) {
  const tenantId = currentTenantId();
  if (!tenantId) throw new TenantContextMissingError("ProcessedEvent", "runOnce");
  const inserted = await tx.$executeRaw`
    INSERT INTO app.processed_events (tenant_id, consumer, event_id)
    VALUES (${tenantId}::uuid, ${consumer}, ${eventId}::uuid)
    ON CONFLICT DO NOTHING`;
  if (inserted === 0) return { ran: false };
  return { ran: true, result: await work() };
}
export {
  enums_exports as $Enums,
  Decimal,
  EVENT_TYPE,
  GUARDED_URLS,
  LOCAL_HOSTS,
  LOGIN_ROLES,
  prismaNamespace_exports as Prisma,
  PrismaClient,
  TENANT_MODELS,
  TenantContextMissingError,
  TenantMismatchError,
  addOutboxEvent,
  assertLocalForDestructive,
  assertLocalOnly,
  createPrismaClient,
  currentTenantId,
  destructiveCommand,
  enableLocalLoginRoles,
  extendForTenants,
  hostOf,
  isLocalOnly,
  nonLocalUrls,
  runOnce,
  scopeArgs,
  seedConsoleData,
  syncCatalogue,
  tenantScope,
  withTenant,
  withoutSchema
};
