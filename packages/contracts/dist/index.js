// src/health.ts
import { z } from "zod";
var HealthResponseSchema = z.object({
  status: z.literal("ok")
});
var CheckResult = z.enum(["ok", "error"]);
var ReadinessResponseSchema = z.object({
  status: CheckResult,
  db: CheckResult,
  redis: CheckResult
});

// src/ids.ts
import { z as z2 } from "zod";
function randomBytes(length) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}
function uuidv7(now = Date.now()) {
  const bytes = randomBytes(16);
  let time = now;
  for (let i = 5; i >= 0; i--) {
    bytes[i] = time % 256;
    time = Math.floor(time / 256);
  }
  bytes[6] = 112 | (bytes[6] ?? 0) & 15;
  bytes[8] = 128 | (bytes[8] ?? 0) & 63;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
var UUID_V7_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
var CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var TENANT_CODE_PATTERN = /^T-[0-9A-HJKMNP-TV-Z]{6}$/;
function randomTenantCode() {
  const bytes = randomBytes(6);
  return `T-${Array.from(bytes, (b) => CROCKFORD_ALPHABET[b % 32]).join("")}`;
}
async function generateTenantCode(isTaken, attempts = 10) {
  for (let i = 0; i < attempts; i++) {
    const code = randomTenantCode();
    if (!await isTaken(code)) return code;
  }
  throw new Error(`No free tenant code after ${attempts} attempts`);
}
var RESERVED_SLUGS = /* @__PURE__ */ new Set([
  "www",
  "api",
  "console",
  "admin",
  "app",
  "mail",
  "status",
  "help"
]);
var SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;
function slugProblem(slug) {
  if (!SLUG_PATTERN.test(slug)) return "format";
  if (RESERVED_SLUGS.has(slug)) return "reserved";
  return void 0;
}
var SlugSchema = z2.string().regex(SLUG_PATTERN, "3\u201340 characters: lowercase letters, digits and hyphens, not at either end").refine((slug) => !RESERVED_SLUGS.has(slug), "This web address is reserved");
var TenantCodeSchema = z2.string().regex(TENANT_CODE_PATTERN);
var UuidSchema = z2.uuid();

// src/registry/define.ts
var STANDARD_ACTIONS = [
  "view",
  "create",
  "update",
  "delete",
  "submit",
  "approve",
  "reject",
  "post",
  "reverse",
  "cancel",
  "export",
  "import",
  "print",
  "send",
  "assign",
  "configure",
  "view_sensitive"
];
var SCOPE_TYPES = [
  "own",
  "assigned",
  "team",
  "department",
  "branch",
  "legal_entity",
  "company"
];
var MODULE_CATEGORIES = ["core", "business", "industry", "addon", "localization"];
var STATUSES = ["ga", "beta", "preview", "deprecated"];
var RELEASES = ["R1", "R2", "R3", "later"];
var LIMIT_KEYS = [
  "users.max",
  "branches.max",
  "devices.max",
  "devices.kiosks.max",
  "pos.terminals.max",
  "kds.screens.max",
  "restaurant.waiter_devices.max",
  "school.students.max",
  "payroll.employees.max",
  "storage.gb",
  "messaging.sms.monthly",
  "messaging.whatsapp.monthly",
  "api.calls.daily"
];
var ALL_SCOPES = SCOPE_TYPES;
function actions(standard, options = {}) {
  return { actions: standard, special: options.special };
}
function feature(input) {
  return input;
}
function defineModule(input) {
  const moduleStatus = input.status ?? "preview";
  const features = Object.entries(input.features).map(([name, f]) => {
    const permissions = [];
    for (const [resource, r] of Object.entries(f.resources ?? {})) {
      for (const action of [...r.actions, ...r.special ?? []]) {
        permissions.push(`${input.key}.${resource}.${action}`);
      }
    }
    return {
      key: `${input.key}.${name}`,
      module: input.key,
      name: f.name,
      release: f.release,
      status: f.status ?? moduleStatus,
      alwaysOn: f.alwaysOn ?? input.category === "core",
      requires: [.../* @__PURE__ */ new Set([...input.requires ?? [], ...f.requires ?? []])],
      requiresAnyOf: f.requiresAnyOf ?? [],
      recommends: [.../* @__PURE__ */ new Set([...input.recommends ?? [], ...f.recommends ?? []])],
      conflicts: f.conflicts ?? [],
      limits: f.limits ?? [],
      scopes: f.scopes ?? ALL_SCOPES,
      permissions,
      menu: f.menu ?? []
    };
  });
  return {
    key: input.key,
    name: input.name,
    category: input.category,
    group: input.group,
    status: moduleStatus,
    features
  };
}

// src/registry/modules/addons-localization.ts
var addon = defineModule({
  key: "addon",
  name: "Add-ons",
  category: "addon",
  group: "Add-ons",
  features: {
    sms_credits: feature({ name: "SMS credits", release: "R1" }),
    whatsapp_credits: feature({ name: "WhatsApp credits", release: "R1" }),
    extra_storage: feature({ name: "Extra storage", release: "R1" }),
    api_access: feature({ name: "API access", release: "R2" }),
    sso: feature({ name: "Single sign-on", release: "later" }),
    dedicated_database: feature({ name: "Dedicated database", release: "later" }),
    multi_entity: feature({ name: "Multiple legal entities", release: "later" }),
    white_label: feature({ name: "White label", release: "later" })
  }
});
var localization = defineModule({
  key: "localization",
  name: "Localization",
  category: "localization",
  group: "Localization",
  features: {
    "pk.tax": feature({ name: "Pakistan taxes", release: "R1" }),
    "pk.fbr": feature({
      name: "FBR fiscalization",
      release: "R1",
      requires: ["pos.fiscalization"]
    }),
    "pk.pra": feature({
      name: "PRA fiscalization",
      release: "R1",
      requires: ["pos.fiscalization"]
    }),
    "pk.srb": feature({
      name: "SRB fiscalization",
      release: "later",
      requires: ["pos.fiscalization"]
    }),
    "pk.kpra": feature({
      name: "KPRA fiscalization",
      release: "later",
      requires: ["pos.fiscalization"]
    }),
    "pk.bra": feature({
      name: "BRA fiscalization",
      release: "later",
      requires: ["pos.fiscalization"]
    }),
    "pk.onebill": feature({ name: "1BILL collection", release: "R1", requires: ["finance.core"] }),
    "pk.payroll": feature({
      name: "Pakistan payroll statutory rules",
      release: "R1",
      requires: ["payroll.statutory"]
    })
  }
});

// src/registry/modules/collaboration.ts
var meetings = defineModule({
  key: "meetings",
  name: "Meetings",
  category: "business",
  group: "Collaboration",
  features: {
    core: feature({
      name: "Meetings",
      release: "R1",
      resources: {
        meetings: actions(["view", "create", "update", "cancel"], {
          special: ["publish_minutes", "view_confidential"]
        })
      }
    }),
    agenda: feature({ name: "Agenda & Pre-reads", release: "R1", requires: ["meetings.core"] }),
    minutes: feature({
      name: "Minutes, Decisions & Actions",
      release: "R1",
      requires: ["meetings.core"]
    }),
    rooms: feature({ name: "Rooms & Resources", release: "R1", requires: ["meetings.core"] }),
    booking: feature({ name: "Booking Slots", release: "R2", requires: ["meetings.core"] }),
    calendar_sync: feature({ name: "Calendar Sync", release: "R2", requires: ["meetings.core"] }),
    governance: feature({
      name: "Board Governance",
      release: "later",
      requires: ["meetings.minutes"]
    })
  }
});
var projects = defineModule({
  key: "projects",
  name: "Projects & Tasks",
  category: "business",
  group: "Collaboration",
  features: {
    tasks: feature({ name: "Tasks", release: "R1" }),
    projects: feature({ name: "Projects", release: "R1" }),
    time: feature({ name: "Time Tracking", release: "R1", requires: ["projects.projects"] }),
    costing: feature({ name: "Project Costing", release: "R2", requires: ["projects.projects"] }),
    billing: feature({
      name: "Project Billing",
      release: "R2",
      requires: ["projects.projects", "sales.invoicing"]
    }),
    portal: feature({ name: "Client Portal", release: "later", requires: ["projects.projects"] })
  }
});
var helpdesk = defineModule({
  key: "helpdesk",
  name: "Helpdesk & Service",
  category: "business",
  group: "Collaboration",
  features: {
    tickets: feature({ name: "Tickets", release: "R1" }),
    sla: feature({ name: "SLAs", release: "R1", requires: ["helpdesk.tickets"] }),
    kb: feature({ name: "Knowledge Base", release: "R2" }),
    contracts: feature({
      name: "Service Contracts & Warranty",
      release: "R2",
      requires: ["helpdesk.tickets"]
    }),
    field: feature({ name: "Field Service", release: "later", requires: ["helpdesk.tickets"] })
  }
});
var documents = defineModule({
  key: "documents",
  name: "Documents",
  category: "business",
  group: "Collaboration",
  features: {
    library: feature({ name: "Document Library", release: "R2" }),
    acknowledge: feature({
      name: "Acknowledgements",
      release: "R2",
      requires: ["documents.library"]
    }),
    expiry: feature({ name: "Expiry Tracking", release: "R2" }),
    esign: feature({ name: "E-signature", release: "later" })
  }
});
var fleet = defineModule({
  key: "fleet",
  name: "Fleet & Transport",
  category: "business",
  group: "Collaboration",
  features: {
    vehicles: feature({ name: "Vehicles & Drivers", release: "R2" }),
    fuel: feature({ name: "Fuel & Trips", release: "R2", requires: ["fleet.vehicles"] }),
    maintenance: feature({
      name: "Vehicle Maintenance",
      release: "later",
      requires: ["fleet.vehicles"]
    })
  }
});
var announcements = defineModule({
  key: "announcements",
  name: "Announcements",
  category: "business",
  group: "Collaboration",
  features: {
    board: feature({ name: "Notice Board", release: "R1" }),
    polls: feature({ name: "Polls & Surveys", release: "later" })
  }
});

// src/registry/modules/core.ts
var core = defineModule({
  key: "core",
  name: "Core services",
  category: "core",
  group: "Core",
  features: {
    org: feature({
      name: "Organization & Settings",
      release: "R1",
      limits: ["branches.max"],
      resources: {
        company: actions(["view", "configure"]),
        legal_entities: actions(["view", "create", "update", "delete"]),
        branches: actions(["view", "create", "update", "delete"]),
        departments: actions(["view", "create", "update", "delete"]),
        teams: actions(["view", "create", "update", "delete"]),
        positions: actions(["view", "create", "update", "delete"]),
        cost_centres: actions(["view", "create", "update", "delete"]),
        settings: actions(["view", "configure"]),
        plan: actions(["view"], { special: ["request"] }),
        billing: actions(["view", "configure"])
      },
      menu: [
        {
          path: "/settings/overview",
          label: "nav.settings.overview",
          requires: "core.company.view"
        },
        { path: "/settings/company", label: "nav.settings.company", requires: "core.company.view" },
        {
          path: "/settings/organization",
          label: "nav.settings.organization",
          requires: "core.branches.view"
        },
        { path: "/settings/plan", label: "nav.settings.plan", requires: "core.plan.view" },
        { path: "/settings/billing", label: "nav.settings.billing", requires: "core.billing.view" }
      ]
    }),
    iam: feature({
      name: "Identity & Access",
      release: "R1",
      limits: ["users.max", "devices.max", "devices.kiosks.max"],
      resources: {
        members: actions(["view", "update", "export"], {
          special: [
            "invite",
            "suspend",
            "reactivate",
            "deactivate",
            "send_reset",
            "require_mfa",
            "sign_out_all",
            "transfer_ownership"
          ]
        }),
        join_links: actions(["view", "create", "update", "delete"]),
        join_requests: actions(["view", "approve", "reject"]),
        roles: actions(["view", "create", "update", "delete", "assign"]),
        security_policy: actions(["view", "configure"]),
        sessions: actions(["view"], { special: ["revoke"] }),
        devices: actions(["view", "create", "update"], { special: ["pair", "revoke"] }),
        support_grants: actions(["view", "create"], { special: ["revoke"] })
      },
      menu: [
        { path: "/settings/users", label: "nav.settings.users", requires: "core.members.view" },
        {
          path: "/settings/join-requests",
          label: "nav.settings.join_requests",
          requires: "core.join_requests.view"
        },
        { path: "/settings/roles", label: "nav.settings.roles", requires: "core.roles.view" },
        {
          path: "/settings/security",
          label: "nav.settings.security",
          requires: "core.security_policy.view"
        },
        { path: "/settings/devices", label: "nav.settings.devices", requires: "core.devices.view" },
        {
          path: "/settings/support",
          label: "nav.settings.support",
          requires: "core.support_grants.view"
        }
      ]
    }),
    parties: feature({
      name: "Parties",
      release: "R1",
      resources: {
        parties: actions(["view", "create", "update", "export"], { special: ["merge"] }),
        // Sensitive: national ID and passport numbers (Part 04 §4.9.4).
        identity_numbers: actions(["view"])
      },
      // Replaces the old build's Business Partners (Part 06 §6.2.1).
      menu: [{ path: "/parties", label: "nav.parties", requires: "core.parties.view" }]
    }),
    files: feature({
      name: "Files & Attachments",
      release: "R1",
      limits: ["storage.gb"],
      resources: { files: actions(["view", "create", "delete"]) }
    }),
    activity: feature({
      name: "Activity & Comments",
      release: "R1",
      resources: {
        comments: actions(["view", "create", "update", "delete"]),
        tasks: actions(["view", "create", "update", "assign"])
      },
      menu: [{ path: "/tasks", label: "nav.tasks", requires: "core.tasks.view" }]
    }),
    notify: feature({
      name: "Notifications",
      release: "R1",
      limits: ["messaging.sms.monthly", "messaging.whatsapp.monthly"],
      resources: {
        notifications: actions(["view"]),
        notification_rules: actions(["view", "configure"])
      },
      menu: [
        { path: "/notifications", label: "nav.notifications", requires: "core.notifications.view" },
        {
          path: "/settings/notifications",
          label: "nav.settings.notifications",
          requires: "core.notification_rules.view"
        }
      ]
    }),
    workflow: feature({
      name: "Workflow & Approvals",
      release: "R1",
      resources: {
        workflows: actions(["view", "configure"]),
        approvals: actions(["view", "approve", "reject"], { special: ["delegate"] })
      },
      menu: [
        { path: "/approvals", label: "nav.approvals", requires: "core.approvals.view" },
        {
          path: "/settings/workflows",
          label: "nav.settings.workflows",
          requires: "core.workflows.view"
        }
      ]
    }),
    numbering: feature({
      name: "Numbering, document templates and printing",
      release: "R1",
      resources: {
        numbering_series: actions(["view", "configure"]),
        document_templates: actions(["view", "configure"])
      },
      menu: [
        {
          path: "/settings/numbering",
          label: "nav.settings.numbering",
          requires: "core.numbering_series.view"
        },
        {
          path: "/settings/templates",
          label: "nav.settings.templates",
          requires: "core.document_templates.view"
        }
      ]
    }),
    audit: feature({
      name: "Audit",
      release: "R1",
      resources: { audit: actions(["view", "export"]) },
      menu: [{ path: "/settings/audit", label: "nav.settings.audit", requires: "core.audit.view" }]
    }),
    reports: feature({
      name: "Reports engine",
      release: "R1",
      resources: {
        reports: actions(["view", "export"]),
        dashboards: actions(["view", "configure"])
      },
      menu: [
        { path: "/reports", label: "nav.reports", requires: "core.reports.view" },
        {
          path: "/settings/dashboards",
          label: "nav.settings.dashboards",
          requires: "core.dashboards.view"
        }
      ]
    }),
    data: feature({
      name: "Import / Export",
      release: "R1",
      resources: { data: actions(["import", "export"]) },
      menu: [{ path: "/settings/data", label: "nav.settings.data", requires: "core.data.import" }]
    }),
    integrations: feature({
      name: "Integrations, API keys and webhooks",
      release: "R1",
      limits: ["api.calls.daily"],
      resources: {
        integrations: actions(["view", "configure"]),
        api_keys: actions(["view", "create"], { special: ["revoke"] }),
        webhooks: actions(["view", "create", "update", "delete"])
      },
      menu: [
        {
          path: "/settings/integrations",
          label: "nav.settings.integrations",
          requires: "core.integrations.view"
        }
      ]
    }),
    search: feature({ name: "Search", release: "R1" }),
    custom_fields: feature({
      name: "Custom fields",
      release: "later",
      alwaysOn: false,
      resources: { custom_fields: actions(["view", "configure"]) }
    })
  }
});

// src/registry/modules/finance-operations.ts
var finance = defineModule({
  key: "finance",
  name: "Finance & Accounting",
  category: "business",
  group: "Finance",
  features: {
    core: feature({
      name: "General Ledger",
      release: "R1",
      alwaysOn: true,
      resources: {
        journal_entries: actions([
          "view",
          "create",
          "update",
          "submit",
          "approve",
          "post",
          "reverse",
          "export"
        ]),
        periods: actions(["view", "configure"], { special: ["close", "lock"] })
      }
    }),
    receivables: feature({ name: "Receivables", release: "R1" }),
    payables: feature({
      name: "Payables",
      release: "R1",
      resources: {
        payments: actions(["view", "create", "approve", "export"], { special: ["release"] })
      }
    }),
    banking: feature({
      name: "Banking",
      release: "R1",
      // Sensitive: bank account numbers and IBANs (Part 04 §4.9.4).
      resources: { bank_details: actions(["view"]) }
    }),
    cheques: feature({ name: "Cheques & PDC", release: "R1", requires: ["finance.banking"] }),
    cash: feature({ name: "Cash & Petty Cash", release: "R1" }),
    tax: feature({ name: "Taxes", release: "R1" }),
    multicurrency: feature({ name: "Multi-currency", release: "R2" }),
    dimensions: feature({ name: "Dimensions", release: "R1" }),
    budgets: feature({
      name: "Budgets",
      release: "R1",
      // Budget setup: budget heads, the departments' yearly proposals and the annual budget.
      resources: {
        budget_heads: actions(["view", "create", "update", "delete"]),
        budget_proposals: actions([
          "view",
          "create",
          "update",
          "delete",
          "submit",
          "approve",
          "reject",
          "export"
        ]),
        annual_budgets: actions(["view", "create", "submit", "approve", "reject"]),
        // Scenarios (versions of a year's budget) with their lines, and distribution methods.
        budget_scenarios: actions(["view", "create", "update", "delete"]),
        distribution_methods: actions(["view", "create", "update", "delete"])
      },
      menu: [{ path: "/budgets", label: "nav.budgets", requires: "finance.budget_proposals.view" }]
    }),
    assets: feature({ name: "Fixed Assets", release: "R2" }),
    close: feature({ name: "Period Close", release: "R1" }),
    consolidation: feature({
      name: "Consolidation",
      release: "later",
      requires: ["addon.multi_entity"]
    }),
    intercompany: feature({
      name: "Intercompany",
      release: "later",
      requires: ["addon.multi_entity"]
    })
  }
});
var sales = defineModule({
  key: "sales",
  name: "Sales & CRM",
  category: "business",
  group: "Sales",
  requires: ["finance.core"],
  features: {
    crm: feature({ name: "CRM", release: "R1" }),
    quotations: feature({ name: "Quotations", release: "R1" }),
    orders: feature({ name: "Sales Orders", release: "R1" }),
    deliveries: feature({
      name: "Deliveries",
      release: "R1",
      requires: ["sales.orders", "inventory.stock"]
    }),
    invoicing: feature({
      name: "Invoicing",
      release: "R1",
      resources: {
        invoices: actions([
          "view",
          "create",
          "update",
          "post",
          "cancel",
          "print",
          "send",
          "export"
        ])
      }
    }),
    pricing: feature({
      name: "Pricing & Promotions",
      release: "R1",
      // Price lists with period and volume prices, and customers' special prices.
      resources: {
        price_lists: actions(["view", "create", "update", "delete"]),
        special_prices: actions(["view", "update"])
      }
    }),
    returns: feature({ name: "Returns", release: "R1", requires: ["sales.invoicing"] }),
    commissions: feature({ name: "Commissions", release: "R2" }),
    territories: feature({ name: "Territories", release: "R1" }),
    portal: feature({ name: "Customer portal", release: "later" })
  }
});
var purchasing = defineModule({
  key: "purchasing",
  name: "Purchasing",
  category: "business",
  group: "Operations",
  requires: ["finance.core"],
  features: {
    requisitions: feature({ name: "Purchase Requisitions", release: "R1" }),
    rfq: feature({ name: "Quotations & Comparison", release: "R2" }),
    orders: feature({ name: "Purchase Orders", release: "R1" }),
    receipts: feature({ name: "Goods Receipts", release: "R1", requires: ["purchasing.orders"] }),
    bills: feature({ name: "Vendor Bills", release: "R1" }),
    matching: feature({
      name: "Three-way Match",
      release: "R2",
      requires: ["purchasing.orders", "purchasing.receipts", "purchasing.bills"]
    }),
    landed_costs: feature({ name: "Landed Costs", release: "R2", requires: ["inventory.stock"] }),
    returns: feature({ name: "Purchase Returns", release: "R1" }),
    suppliers: feature({ name: "Supplier Performance", release: "later" })
  }
});
var inventory = defineModule({
  key: "inventory",
  name: "Inventory & Warehousing",
  category: "business",
  group: "Operations",
  features: {
    stock: feature({
      name: "Stock",
      release: "R1",
      resources: {
        items: actions(["view", "create", "update"]),
        units: actions(["view", "create", "update"]),
        categories: actions(["view", "create", "update"]),
        warehouses: actions(["view", "create", "update"]),
        stock: actions(["view"], { special: ["receive", "issue"] }),
        // Item management: alternative items and the suppliers' catalog numbers.
        alternative_items: actions(["view", "update"]),
        catalog_numbers: actions(["view", "update"]),
        // Inventory reports (§6.6.3); values in them also need inventory.costs.view.
        reports: actions(["view", "export"])
      }
    }),
    transfers: feature({
      name: "Transfers",
      release: "R1",
      requires: ["inventory.stock"],
      resources: {
        transfers: actions(["view", "create", "update", "delete"], {
          special: ["dispatch", "receive"]
        })
      }
    }),
    adjustments: feature({
      name: "Adjustments",
      release: "R1",
      requires: ["inventory.stock"],
      resources: {
        adjustments: actions(["view", "create", "update", "delete", "approve", "post"])
      }
    }),
    counts: feature({
      name: "Stock Counts",
      release: "R1",
      requires: ["inventory.stock"],
      resources: { counts: actions(["view", "create", "update", "delete", "post"]) }
    }),
    valuation: feature({
      name: "Valuation",
      release: "R1",
      requires: ["inventory.stock"],
      // Sensitive: cost prices, margins and supplier prices (Part 04 §4.9.4).
      resources: { costs: actions(["view"]) }
    }),
    reorder: feature({
      name: "Reorder",
      release: "R1",
      requires: ["inventory.stock"],
      // Reorder suggestions from the stock levels set per item and warehouse.
      resources: { reorder: actions(["view"]) }
    }),
    batches: feature({ name: "Batches & Expiry", release: "R2", requires: ["inventory.stock"] }),
    serials: feature({ name: "Serial Numbers", release: "R2", requires: ["inventory.stock"] }),
    variants: feature({ name: "Variants", release: "R2", requires: ["inventory.stock"] }),
    bins: feature({ name: "Bin Locations", release: "later", requires: ["inventory.stock"] }),
    barcodes: feature({ name: "Barcodes & Labels", release: "R1", requires: ["inventory.stock"] }),
    kits: feature({ name: "Kits & Bundles", release: "R2", requires: ["inventory.stock"] })
  }
});
var pos = defineModule({
  key: "pos",
  name: "Point of Sale",
  category: "business",
  group: "Sales",
  features: {
    core: feature({
      name: "POS",
      release: "R1",
      requires: ["finance.core"],
      limits: ["pos.terminals.max"],
      resources: {
        shifts: actions(["view"], { special: ["open", "close", "reopen", "cash_movement"] })
      }
    }),
    // Needs the country pack's fiscal adapter (§2.9.6); hidden where none exists.
    fiscalization: feature({ name: "Fiscal Integration", release: "R1", requires: ["pos.core"] }),
    promotions: feature({ name: "Promotions", release: "R2", requires: ["pos.core"] }),
    loyalty: feature({ name: "Loyalty", release: "R2", requires: ["pos.core"] }),
    customer_display: feature({ name: "Customer Display", release: "R2", requires: ["pos.core"] }),
    gift_cards: feature({ name: "Gift Cards", release: "later", requires: ["pos.core"] })
  }
});
var manufacturing = defineModule({
  key: "manufacturing",
  name: "Manufacturing",
  category: "business",
  group: "Operations",
  requires: ["inventory.stock"],
  features: {
    bom: feature({ name: "Bills of Materials", release: "later" }),
    routing: feature({ name: "Work Centres & Routings", release: "later" }),
    orders: feature({
      name: "Production Orders",
      release: "later",
      requires: ["manufacturing.bom"]
    }),
    mrp: feature({ name: "Material Planning", release: "later", requires: ["manufacturing.bom"] }),
    quality: feature({ name: "Quality", release: "later" }),
    subcontracting: feature({ name: "Subcontracting", release: "later" })
  }
});
var maintenance = defineModule({
  key: "maintenance",
  name: "Assets & Maintenance",
  category: "business",
  group: "Operations",
  features: {
    equipment: feature({ name: "Equipment register", release: "later" }),
    preventive: feature({
      name: "Preventive maintenance",
      release: "later",
      requires: ["maintenance.equipment"]
    }),
    work_orders: feature({
      name: "Work orders",
      release: "later",
      requires: ["maintenance.equipment"]
    })
  }
});
var analytics = defineModule({
  key: "analytics",
  name: "Analytics & Reports",
  category: "business",
  group: "Reports",
  features: {
    scheduled: feature({ name: "Scheduled reports", release: "R1" }),
    builder: feature({ name: "Report builder", release: "R2" }),
    dashboards: feature({ name: "Dashboard builder", release: "R2" }),
    warehouse: feature({ name: "Data export to BI", release: "later" })
  }
});

// src/registry/modules/industry-other.ts
var realestate = defineModule({
  key: "realestate",
  name: "Real Estate & Housing",
  category: "industry",
  group: "Real Estate",
  requires: ["finance.core"],
  features: {
    inventory: feature({ name: "Projects & Inventory", release: "R1" }),
    sales: feature({
      name: "Bookings & Allotments",
      release: "R1",
      requires: ["realestate.inventory"]
    }),
    plans: feature({ name: "Payment Plans", release: "R1", requires: ["realestate.sales"] }),
    billing: feature({
      name: "Instalment Challans & Collection",
      release: "R1",
      requires: ["realestate.plans"]
    }),
    surcharge: feature({ name: "Surcharge", release: "R1", requires: ["realestate.billing"] }),
    transfers: feature({ name: "Transfers", release: "R2", requires: ["realestate.sales"] }),
    possession: feature({ name: "Possession", release: "R2", requires: ["realestate.sales"] }),
    maintenance: feature({
      name: "Society Maintenance Billing",
      release: "R2",
      requires: ["realestate.inventory"]
    }),
    dealers: feature({
      name: "Dealers & Commissions",
      release: "R2",
      requires: ["realestate.sales"]
    }),
    cancellations: feature({
      name: "Cancellations & Refunds",
      release: "R2",
      requires: ["realestate.sales"]
    })
  }
});
var retail = defineModule({
  key: "retail",
  name: "Retail",
  category: "industry",
  group: "Retail & Distribution",
  requires: ["pos.core", "inventory.stock"],
  features: {
    stores: feature({ name: "Multi-store Retail", release: "R1" }),
    fbr: feature({
      name: "FBR Tier-1 Integration",
      release: "R1",
      requires: ["pos.fiscalization"]
    }),
    loyalty: feature({ name: "Loyalty & Gift Cards", release: "R2", requires: ["pos.loyalty"] })
  }
});
var distribution = defineModule({
  key: "distribution",
  name: "Distribution",
  category: "industry",
  group: "Retail & Distribution",
  requires: ["sales.orders", "inventory.stock"],
  features: {
    routes: feature({ name: "Routes & Beats", release: "R2" }),
    order_booking: feature({
      name: "Order Booking App",
      release: "R2",
      requires: ["distribution.routes"]
    }),
    van_sales: feature({ name: "Van Sales & Delivery", release: "R2" }),
    schemes: feature({ name: "Trade Schemes", release: "R2" }),
    credit: feature({ name: "Credit Control", release: "R2" })
  }
});
var clinic = defineModule({
  key: "clinic",
  name: "Clinic & Diagnostics",
  category: "industry",
  group: "Clinic",
  requires: ["finance.core"],
  features: {
    patients: feature({ name: "Patients", release: "later" }),
    appointments: feature({
      name: "Appointments & Queues",
      release: "later",
      requires: ["clinic.patients"]
    }),
    consultations: feature({
      name: "Consultations",
      release: "later",
      requires: ["clinic.patients"]
    }),
    laboratory: feature({ name: "Laboratory", release: "later", requires: ["clinic.patients"] }),
    pharmacy: feature({ name: "Pharmacy", release: "later", requires: ["inventory.stock"] }),
    billing: feature({
      name: "Billing & Insurance Panels",
      release: "later",
      requires: ["clinic.patients"]
    })
  }
});

// src/registry/modules/people.ts
var hr = defineModule({
  key: "hr",
  name: "HR Core",
  category: "business",
  group: "People",
  features: {
    core: feature({
      name: "Employee Records",
      release: "R1",
      resources: {
        employees: actions(["view", "create", "update", "export", "view_sensitive"]),
        // Sensitive: medical notes (Part 04 §4.9.4).
        medical: actions(["view"])
      }
    }),
    lifecycle: feature({ name: "Employee Lifecycle", release: "R1", requires: ["hr.core"] }),
    letters: feature({ name: "Letters", release: "R1", requires: ["hr.core"] }),
    discipline: feature({ name: "Discipline", release: "R2", requires: ["hr.core"] }),
    assets: feature({ name: "Assets Issued", release: "R2", requires: ["hr.core"] }),
    training: feature({ name: "Training", release: "later", requires: ["hr.core"] })
  }
});
var attendance = defineModule({
  key: "attendance",
  name: "Attendance & Time",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    shifts: feature({ name: "Shifts & Rosters", release: "R1" }),
    capture: feature({ name: "Attendance Capture", release: "R1" }),
    rules: feature({ name: "Rules", release: "R1" }),
    sheet: feature({ name: "Monthly Attendance Sheet", release: "R1" }),
    corrections: feature({ name: "Corrections", release: "R1" }),
    overtime: feature({ name: "Overtime", release: "R1" }),
    timesheets: feature({ name: "Timesheets", release: "R2" }),
    holidays: feature({ name: "Holiday Calendars", release: "R1" })
  }
});
var leave = defineModule({
  key: "leave",
  name: "Leave",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    types: feature({ name: "Leave Types & Policies", release: "R1" }),
    applications: feature({
      name: "Applications",
      release: "R1",
      requires: ["leave.types"],
      resources: { applications: actions(["view", "create", "approve", "cancel"]) }
    }),
    balances: feature({ name: "Balances", release: "R1", requires: ["leave.types"] }),
    calendar: feature({ name: "Team Calendar", release: "R1" }),
    encashment: feature({ name: "Encashment", release: "R2" }),
    compoff: feature({ name: "Compensatory Off", release: "R2" })
  }
});
var payroll = defineModule({
  key: "payroll",
  name: "Payroll",
  category: "business",
  group: "People",
  requires: ["hr.core", "finance.core"],
  recommends: ["attendance.sheet", "leave.applications"],
  features: {
    structures: feature({
      name: "Pay Structures",
      release: "R1",
      // Sensitive: salaries, pay components and others' payslips (Part 04 §4.9.4).
      resources: { compensation: actions(["view_sensitive"]) }
    }),
    periods: feature({ name: "Pay Periods", release: "R1" }),
    runs: feature({
      name: "Payroll Runs",
      release: "R1",
      requires: ["payroll.structures", "payroll.periods"],
      limits: ["payroll.employees.max"],
      resources: {
        runs: actions(["view", "create", "approve", "post"], {
          special: ["generate", "cancel", "bank_file"]
        })
      }
    }),
    adjustments: feature({ name: "Monthly Adjustments", release: "R1" }),
    loans: feature({ name: "Loans & Advances", release: "R1" }),
    tax: feature({ name: "Income Tax", release: "R1" }),
    statutory: feature({ name: "Statutory Contributions", release: "R1" }),
    payments: feature({ name: "Salary Payments", release: "R1" }),
    payslips: feature({ name: "Payslips", release: "R1" }),
    settlement: feature({ name: "Final Settlement", release: "R2" }),
    bonus: feature({ name: "Bonuses & Increments", release: "R2" }),
    costing: feature({ name: "Cost Allocation", release: "R2" })
  }
});
var recruitment = defineModule({
  key: "recruitment",
  name: "Recruitment",
  category: "business",
  group: "People",
  // Works alone; hired candidates become employees only once HR Core is on (§2.9.6).
  recommends: ["hr.core", "meetings.core"],
  features: {
    requisitions: feature({ name: "Job Requisitions", release: "R1" }),
    postings: feature({ name: "Job Postings & Careers Page", release: "R1" }),
    applications: feature({ name: "Applications", release: "R1" }),
    pipeline: feature({
      name: "Candidate Pipeline",
      release: "R1",
      resources: {
        candidates: actions(["view", "create", "update", "export"], { special: ["move_stage"] })
      }
    }),
    interviews: feature({ name: "Interviews & Scorecards", release: "R1" }),
    offers: feature({ name: "Offers", release: "R1" }),
    onboarding: feature({ name: "Hire & Onboard", release: "R1", requires: ["hr.core"] }),
    talent_pool: feature({ name: "Talent Pool", release: "R2" })
  }
});
var performance = defineModule({
  key: "performance",
  name: "Performance",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    goals: feature({ name: "Goals & KPIs", release: "R2" }),
    reviews: feature({ name: "Review Cycles", release: "R2" }),
    feedback: feature({ name: "Continuous Feedback", release: "later" }),
    outcomes: feature({ name: "Outcomes", release: "R2" })
  }
});
var expenses = defineModule({
  key: "expenses",
  name: "Expenses & Travel",
  category: "business",
  group: "People",
  recommends: ["hr.core", "finance.payables"],
  features: {
    claims: feature({ name: "Expense Claims", release: "R1" }),
    travel: feature({ name: "Travel & TA/DA", release: "R2" }),
    cards: feature({ name: "Company Cards", release: "later" })
  }
});
var ess = defineModule({
  key: "ess",
  name: "Employee Self-Service",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    portal: feature({ name: "Self-Service", release: "R1", scopes: ["own"] })
  }
});

// src/registry/modules/restaurant.ts
var shared = {
  settings: actions(["view", "configure"]),
  reports: actions(["view", "export"])
};
var restaurant = defineModule({
  key: "restaurant",
  name: "Restaurant",
  category: "industry",
  group: "Restaurant",
  requires: ["pos.core", "finance.core"],
  recommends: ["inventory.stock"],
  features: {
    floor: feature({
      name: "Floors & Tables",
      release: "R1",
      scopes: ["assigned", "branch", "company"],
      resources: {
        floors: actions(["view", "create", "update", "delete"]),
        sections: actions(["view", "create", "update", "delete", "assign"]),
        tables: actions(["view", "create", "update", "delete"], {
          special: ["seat", "transfer", "merge", "mark_clean"]
        }),
        settings: shared.settings
      },
      menu: [
        {
          path: "/restaurant/floor",
          label: "nav.restaurant.floor",
          requires: "restaurant.tables.view"
        }
      ]
    }),
    menu: feature({
      name: "Menu",
      release: "R1",
      scopes: ["branch", "company"],
      resources: {
        menu_categories: actions(["view", "create", "update", "delete"]),
        menu_items: actions(["view", "create", "update", "delete"], {
          special: ["mark_unavailable"]
        }),
        modifier_groups: actions(["view", "create", "update", "delete"]),
        combos: actions(["view", "create", "update", "delete"]),
        settings: shared.settings,
        reports: shared.reports
      },
      menu: [
        {
          path: "/restaurant/menu",
          label: "nav.restaurant.menu",
          requires: "restaurant.menu_items.view"
        },
        {
          path: "/restaurant/settings",
          label: "nav.restaurant.settings",
          requires: "restaurant.settings.view"
        }
      ]
    }),
    waiter_app: feature({
      name: "Waiter App",
      release: "R1",
      requires: ["restaurant.menu", "restaurant.floor"],
      limits: ["restaurant.waiter_devices.max"],
      scopes: ["assigned", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], { special: ["send_to_kitchen", "transfer"] }),
        voids: actions([], { special: ["request"] }),
        bills: actions([], { special: ["request"] })
      },
      menu: [
        {
          path: "/restaurant/waiter",
          label: "nav.restaurant.waiter",
          requires: "restaurant.orders.create"
        }
      ]
    }),
    kds: feature({
      name: "Kitchen Display",
      release: "R1",
      requires: ["restaurant.menu"],
      recommends: ["restaurant.floor"],
      limits: ["kds.screens.max"],
      scopes: ["assigned", "branch", "company"],
      resources: {
        stations: actions(["view", "create", "update", "delete"]),
        kds_tickets: actions(["view"], { special: ["start", "bump", "recall"] })
      },
      menu: [
        {
          path: "/restaurant/kitchen",
          label: "nav.restaurant.kitchen",
          requires: "restaurant.kds_tickets.view"
        }
      ]
    }),
    cashier: feature({
      name: "Cashier & Billing",
      release: "R1",
      scopes: ["own", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], {
          special: ["send_to_kitchen", "transfer", "complimentary"]
        }),
        bills: actions(["view", "create", "update"], {
          special: ["split", "merge", "discount", "reprint", "refund", "request", "complimentary"]
        }),
        payments: actions(["view", "create"]),
        voids: actions(["view", "approve"], { special: ["request"] }),
        discounts: actions(["view", "create", "approve"]),
        settings: shared.settings,
        reports: shared.reports
      },
      menu: [
        {
          path: "/restaurant/orders",
          label: "nav.restaurant.orders",
          requires: "restaurant.orders.view"
        }
      ]
    }),
    takeaway: feature({
      name: "Takeaway & Counter",
      release: "R1",
      requires: ["restaurant.cashier"],
      scopes: ["own", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], { special: ["send_to_kitchen"] })
      }
    }),
    delivery: feature({
      name: "Delivery",
      release: "R2",
      requires: ["restaurant.cashier"],
      scopes: ["assigned", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], { special: ["send_to_kitchen"] }),
        deliveries: actions(["view", "create", "update", "assign", "cancel"]),
        riders: actions(["view", "create", "update"], { special: ["settle"] }),
        delivery_zones: actions(["view", "create", "update", "delete"])
      },
      menu: [
        {
          path: "/restaurant/delivery",
          label: "nav.restaurant.delivery",
          requires: "restaurant.deliveries.view"
        }
      ]
    }),
    reservations: feature({
      name: "Reservations & Waitlist",
      release: "R2",
      requires: ["restaurant.floor"],
      scopes: ["branch", "company"],
      resources: {
        reservations: actions(["view", "create", "update", "cancel"]),
        waitlist: actions(["view", "create", "update"])
      },
      menu: [
        {
          path: "/restaurant/reservations",
          label: "nav.restaurant.reservations",
          requires: "restaurant.reservations.view"
        }
      ]
    }),
    recipes: feature({
      name: "Recipes & Food Cost",
      release: "R1",
      requires: ["inventory.stock"],
      recommends: ["purchasing.orders"],
      scopes: ["branch", "company"],
      resources: {
        recipes: actions(["view", "create", "update", "delete"]),
        wastage: actions(["view", "create"])
      },
      menu: [
        {
          path: "/restaurant/recipes",
          label: "nav.restaurant.recipes",
          requires: "restaurant.recipes.view"
        }
      ]
    }),
    qr_ordering: feature({
      name: "QR Menu & Table Ordering",
      release: "R3",
      requires: ["restaurant.menu"],
      resources: {
        qr_menus: actions(["view", "configure"]),
        qr_orders: actions(["view"], { special: ["confirm"] })
      }
    }),
    loyalty: feature({
      name: "Guests & Loyalty",
      release: "R2",
      requires: ["core.parties"],
      resources: {
        // contact_view is the sensitive guest contact group (Part 04 §4.9.4).
        guests: actions(["view", "create", "update", "export"], {
          special: ["merge", "contact_view"]
        }),
        loyalty: actions(["view"], { special: ["adjust"] })
      },
      menu: [
        {
          path: "/restaurant/guests",
          label: "nav.restaurant.guests",
          requires: "restaurant.guests.view"
        }
      ]
    }),
    hub: feature({
      name: "Outlet Hub (local-network mode)",
      release: "R2",
      requiresAnyOf: ["restaurant.waiter_app", "restaurant.kds"],
      resources: { hub: actions(["view", "configure"], { special: ["pair"] }) }
    })
  }
});

// src/registry/modules/school.ts
var shared2 = {
  settings: actions(["view", "configure"]),
  reports: actions(["view", "export"])
};
var school = defineModule({
  key: "school",
  name: "School",
  category: "industry",
  group: "School",
  features: {
    academics: feature({
      name: "Academic Structure",
      release: "R1",
      scopes: ["assigned", "branch", "company"],
      resources: {
        academic_years: actions(["view", "create", "update", "delete"]),
        terms: actions(["view", "create", "update", "delete"]),
        grade_levels: actions(["view", "create", "update", "delete"]),
        sections: actions(["view", "create", "update", "delete"]),
        subjects: actions(["view", "create", "update", "delete"]),
        teacher_assignments: actions(["view", "create", "update", "delete"]),
        settings: shared2.settings,
        reports: shared2.reports
      },
      menu: [
        {
          path: "/school/academics",
          label: "nav.school.academics",
          requires: "school.sections.view"
        },
        {
          path: "/school/settings",
          label: "nav.school.settings",
          requires: "school.settings.view"
        }
      ]
    }),
    sis: feature({
      name: "Students",
      release: "R1",
      requires: ["school.academics"],
      limits: ["school.students.max"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        students: actions(["view", "create", "update", "export", "import", "view_sensitive"]),
        // contact_view is the sensitive guardian contact group (Part 04 §4.9.4).
        guardians: actions(["view", "create", "update"], { special: ["contact_view"] }),
        families: actions(["view", "create", "update"]),
        medical: actions(["view"]),
        certificates: actions(["view"], { special: ["issue"] }),
        withdrawals: actions(["view", "create", "approve"]),
        promotions: actions(["view"], { special: ["run"] }),
        settings: shared2.settings,
        reports: shared2.reports
      },
      menu: [
        {
          path: "/school/students",
          label: "nav.school.students",
          requires: "school.students.view"
        }
      ]
    }),
    admissions: feature({
      name: "Admissions",
      release: "R1",
      requires: ["school.sis"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        enquiries: actions(["view", "create", "update", "assign"]),
        applications: actions(["view", "create", "update", "reject"], {
          special: ["offer", "enroll"]
        }),
        admission_tests: actions(["view", "create", "update"], { special: ["enter_marks"] }),
        merit_lists: actions(["view", "create"], { special: ["publish"] }),
        offers: actions(["view", "create", "cancel"])
      },
      menu: [
        {
          path: "/school/admissions",
          label: "nav.school.admissions",
          requires: "school.applications.view"
        }
      ]
    }),
    attendance: feature({
      name: "Student Attendance",
      release: "R1",
      requires: ["school.sis"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        attendance: actions(["view", "update"], { special: ["mark", "approve_leave"] }),
        leave_requests: actions(["view", "create", "approve"]),
        reports: shared2.reports
      },
      menu: [
        {
          path: "/school/attendance",
          label: "nav.school.attendance",
          requires: "school.attendance.view"
        }
      ]
    }),
    fees: feature({
      name: "Fees & Challans",
      release: "R1",
      requires: ["school.sis", "finance.core"],
      recommends: ["localization.pk.onebill"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        fee_heads: actions(["view", "create", "update", "delete"]),
        fee_structures: actions(["view", "create", "update", "delete"]),
        challans: actions(["view", "print", "send", "cancel"], { special: ["generate"] }),
        payments: actions(["view", "import"], { special: ["receive", "reconcile", "refund"] }),
        concessions: actions(["view", "create", "approve"]),
        fines: actions(["view"], { special: ["waive"] }),
        reports: shared2.reports
      },
      menu: [{ path: "/school/fees", label: "nav.school.fees", requires: "school.challans.view" }]
    }),
    exams: feature({
      name: "Exams & Report Cards",
      release: "R1",
      requires: ["school.academics", "school.sis"],
      recommends: ["school.attendance"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        exams: actions(["view", "create", "update"], { special: ["schedule"] }),
        marks: actions(["view", "update"], { special: ["enter", "lock"] }),
        results: actions(["view"], { special: ["publish"] }),
        report_cards: actions(["view", "print"], { special: ["publish"] }),
        grading_scales: actions(["view", "create", "update"]),
        reports: shared2.reports
      },
      menu: [{ path: "/school/exams", label: "nav.school.exams", requires: "school.exams.view" }]
    }),
    portal: feature({
      name: "Parent & Student Portal",
      release: "R1",
      requires: ["school.sis"],
      resources: { portal_access: actions(["view"], { special: ["invite", "revoke"] }) }
    }),
    comms: feature({
      name: "Guardian Communication",
      release: "R1",
      requires: ["school.sis"],
      resources: {
        messages: actions(["view", "send"], { special: ["broadcast"] }),
        message_templates: actions(["view", "create", "update"])
      },
      menu: [
        {
          path: "/school/communication",
          label: "nav.school.communication",
          requires: "school.messages.view"
        }
      ]
    }),
    timetable: feature({
      name: "Timetable",
      release: "R2",
      requires: ["school.academics"],
      resources: {
        timetables: actions(["view", "create", "update"], { special: ["publish"] }),
        substitutions: actions(["view", "create"])
      },
      menu: [
        {
          path: "/school/timetable",
          label: "nav.school.timetable",
          requires: "school.timetables.view"
        }
      ]
    }),
    lms: feature({
      name: "Homework & Diary",
      release: "R2",
      requires: ["school.academics"],
      resources: {
        diary: actions(["view", "create", "update"]),
        homework: actions(["view", "create", "update"], { special: ["review"] })
      },
      menu: [{ path: "/school/diary", label: "nav.school.diary", requires: "school.diary.view" }]
    }),
    transport: feature({
      name: "Transport",
      release: "R2",
      requires: ["school.sis", "fleet.vehicles"],
      resources: {
        routes: actions(["view", "create", "update", "delete"]),
        route_assignments: actions(["view", "assign"])
      },
      menu: [
        {
          path: "/school/transport",
          label: "nav.school.transport",
          requires: "school.routes.view"
        }
      ]
    }),
    library: feature({
      name: "Library",
      release: "R2",
      requires: ["school.sis"],
      resources: {
        library_items: actions(["view", "create", "update", "delete"]),
        loans: actions(["view"], { special: ["issue", "return", "renew"] })
      },
      menu: [
        {
          path: "/school/library",
          label: "nav.school.library",
          requires: "school.library_items.view"
        }
      ]
    }),
    hostel: feature({
      name: "Hostel",
      release: "R3",
      requires: ["school.sis"],
      resources: {
        hostel_rooms: actions(["view", "create", "update", "delete"]),
        hostel_allocations: actions(["view", "assign"])
      },
      menu: [
        {
          path: "/school/hostel",
          label: "nav.school.hostel",
          requires: "school.hostel_rooms.view"
        }
      ]
    })
  }
});

// src/registry/sensitive.ts
var SENSITIVE_GROUPS = [
  {
    key: "compensation",
    name: "Salaries, pay components and payslips of others",
    permissions: ["payroll.compensation.view_sensitive"],
    withoutPermission: "hidden"
  },
  {
    key: "identity_numbers",
    name: "National ID (CNIC) and passport numbers",
    permissions: ["core.identity_numbers.view"],
    withoutPermission: "masked"
  },
  {
    key: "bank_details",
    name: "Bank account numbers and IBANs",
    permissions: ["finance.bank_details.view"],
    withoutPermission: "masked"
  },
  {
    key: "medical",
    name: "Medical notes of students and employees",
    permissions: ["hr.medical.view", "school.medical.view"],
    withoutPermission: "hidden"
  },
  {
    key: "contacts",
    name: "Guardian and guest contact details",
    permissions: ["school.guardians.contact_view", "restaurant.guests.contact_view"],
    withoutPermission: "masked"
  },
  {
    key: "costs",
    name: "Cost prices, margins and supplier prices",
    permissions: ["inventory.costs.view"],
    withoutPermission: "hidden"
  }
];

// src/registry/catalogue.ts
var FEATURE_KEY = /^[a-z][a-z0-9_]*\.[a-z0-9_]+(\.[a-z0-9_]+)?$/;
var PERMISSION_KEY = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;
function buildCatalogue(modules, sensitiveGroups = []) {
  const features = modules.flatMap((m) => m.features);
  const featuresByKey = new Map(features.map((f) => [f.key, f]));
  const owners = /* @__PURE__ */ new Map();
  for (const f of features) {
    for (const p of f.permissions) {
      const list = owners.get(p) ?? [];
      if (!list.includes(f.key)) list.push(f.key);
      owners.set(p, list);
    }
  }
  const effectiveFeatures2 = (given) => {
    const effective = /* @__PURE__ */ new Set();
    for (const key of given) if (featuresByKey.has(key)) effective.add(key);
    for (const f of features) if (f.alwaysOn) effective.add(f.key);
    let changed = true;
    while (changed) {
      changed = false;
      for (const key of [...effective]) {
        const f = featuresByKey.get(key);
        const missing = f.requires.some((r) => !effective.has(r));
        const noneOf = f.requiresAnyOf.length > 0 && !f.requiresAnyOf.some((r) => effective.has(r));
        if (missing || noneOf) {
          effective.delete(key);
          changed = true;
        }
      }
    }
    return effective;
  };
  const cycles = () => {
    const found = [];
    const state = /* @__PURE__ */ new Map();
    const stack = [];
    const visit = (key) => {
      if (state.get(key) === "done") return;
      if (state.get(key) === "visiting") {
        found.push([...stack.slice(stack.indexOf(key)), key]);
        return;
      }
      state.set(key, "visiting");
      stack.push(key);
      const f = featuresByKey.get(key);
      for (const next of [...f?.requires ?? [], ...f?.requiresAnyOf ?? []]) visit(next);
      stack.pop();
      state.set(key, "done");
    };
    for (const f of features) visit(f.key);
    return found;
  };
  const problems = () => {
    const list = [];
    const seenModules = /* @__PURE__ */ new Set();
    for (const m of modules) {
      if (seenModules.has(m.key)) list.push(`duplicate module key ${m.key}`);
      seenModules.add(m.key);
    }
    const seenFeatures = /* @__PURE__ */ new Set();
    for (const f of features) {
      if (seenFeatures.has(f.key)) list.push(`duplicate feature key ${f.key}`);
      seenFeatures.add(f.key);
      if (!FEATURE_KEY.test(f.key)) list.push(`malformed feature key ${f.key}`);
      for (const p of f.permissions) {
        if (!PERMISSION_KEY.test(p)) list.push(`malformed permission key ${p} in ${f.key}`);
      }
      if (new Set(f.permissions).size !== f.permissions.length) {
        list.push(`${f.key} declares a permission twice`);
      }
      for (const t of [...f.requires, ...f.requiresAnyOf, ...f.recommends, ...f.conflicts]) {
        if (!featuresByKey.has(t)) list.push(`${f.key} refers to unknown feature ${t}`);
        if (t === f.key) list.push(`${f.key} refers to itself`);
      }
      if (f.alwaysOn) {
        for (const r of [...f.requires, ...f.requiresAnyOf]) {
          if (featuresByKey.get(r)?.alwaysOn === false) {
            list.push(`always-on ${f.key} requires ${r}, which is not always on`);
          }
        }
      }
      for (const entry of f.menu) {
        if (!f.permissions.includes(entry.requires)) {
          list.push(
            `${f.key} menu ${entry.path} requires ${entry.requires}, not one of its permissions`
          );
        }
      }
    }
    const paths = features.flatMap((f) => f.menu.map((m) => m.path));
    for (const path of new Set(paths)) {
      if (paths.filter((p) => p === path).length > 1) list.push(`menu path ${path} used twice`);
    }
    for (const cycle of cycles()) list.push(`dependency cycle ${cycle.join(" \u2192 ")}`);
    for (const group of sensitiveGroups) {
      for (const p of group.permissions) {
        if (!owners.has(p)) list.push(`sensitive group ${group.key} uses unknown ${p}`);
      }
    }
    return list;
  };
  return {
    modules,
    features,
    permissionKeys: [...owners.keys()].sort(),
    getFeature: (key) => featuresByKey.get(key),
    getModule: (key) => modules.find((m) => m.key === key),
    featuresOfPermission: (permission) => owners.get(permission) ?? [],
    effectiveFeatures: effectiveFeatures2,
    problems
  };
}
var CATALOGUE = buildCatalogue(
  [
    core,
    finance,
    sales,
    purchasing,
    inventory,
    pos,
    manufacturing,
    maintenance,
    analytics,
    hr,
    attendance,
    leave,
    payroll,
    recruitment,
    performance,
    expenses,
    ess,
    meetings,
    projects,
    helpdesk,
    documents,
    fleet,
    announcements,
    restaurant,
    school,
    realestate,
    retail,
    distribution,
    clinic,
    addon,
    localization
  ],
  SENSITIVE_GROUPS
);
var MODULES = CATALOGUE.modules;
var FEATURES = CATALOGUE.features;
var PERMISSION_KEYS = CATALOGUE.permissionKeys;
var getFeature = CATALOGUE.getFeature;
var getModule = CATALOGUE.getModule;
var featuresOfPermission = CATALOGUE.featuresOfPermission;
var effectiveFeatures = CATALOGUE.effectiveFeatures;

// src/api.ts
import { z as z4 } from "zod";

// src/access.ts
import { z as z3 } from "zod";
var TENANT_STATUSES = [
  "provisioning",
  "trial",
  "trial_expired",
  "active",
  "past_due",
  "suspended_read_only",
  "suspended_locked",
  "pending_termination",
  "terminated"
];
var READ_ONLY_ACTIONS = ["view", "view_sensitive", "export"];
var BILLING_PERMISSIONS = /* @__PURE__ */ new Set([
  "core.billing.view",
  "core.billing.configure",
  "core.plan.view",
  "core.plan.request"
]);
var FULL_EXPORT = "core.data.export";
var actionOf = (key) => key.slice(key.lastIndexOf(".") + 1);
function canEnterTenant(status, isOwner) {
  switch (status) {
    case "trial":
    case "active":
    case "past_due":
    case "trial_expired":
    case "suspended_read_only":
      return true;
    case "suspended_locked":
    case "pending_termination":
      return isOwner;
    default:
      return false;
  }
}
function allowedByTenantStatus(status, isOwner, permission) {
  const action = actionOf(permission);
  switch (status) {
    case "trial":
    case "active":
    case "past_due":
      return true;
    case "trial_expired":
      return READ_ONLY_ACTIONS.includes(action) || isOwner && BILLING_PERMISSIONS.has(permission);
    case "suspended_read_only":
      return READ_ONLY_ACTIONS.includes(action);
    case "suspended_locked":
      return isOwner && (BILLING_PERMISSIONS.has(permission) || action === "export");
    case "pending_termination":
      return isOwner && (permission === FULL_EXPORT || action === "export");
    default:
      return false;
  }
}
function allowedByFeatureState(state, permission) {
  return state === "on" || READ_ONLY_ACTIONS.includes(actionOf(permission));
}
var FEATURE_STATES = ["on", "read_only"];
var GrantSchema = z3.object({
  scope: z3.enum(SCOPE_TYPES),
  /** branch_ids, department_ids, legal_entity_ids, member_ids (team), section_ids, class_ids… */
  values: z3.record(z3.string(), z3.array(z3.string())),
  /** For example { "max_discount_pct": 10 } (Part 04 §4.9.5). */
  thresholds: z3.record(z3.string(), z3.unknown())
});
var MenuEntrySchema = z3.object({
  path: z3.string(),
  /** i18n key */
  label: z3.string(),
  feature: z3.string(),
  requires: z3.string()
});
var MeAccessSchema = z3.object({
  tenant: z3.object({ id: z3.string(), code: z3.string(), status: z3.enum(TENANT_STATUSES) }),
  membership_id: z3.string(),
  is_owner: z3.boolean(),
  /** The version this answer belongs to; a different X-Access-Version means ask again. */
  pv: z3.number().int(),
  /** When this answer changes by itself (an entitlement, trial or exception ends). */
  valid_until: z3.string().nullable(),
  features: z3.array(z3.object({ key: z3.string(), state: z3.enum(FEATURE_STATES) })),
  /** Permission key → its grants. A key that is absent is not allowed. */
  permissions: z3.record(z3.string(), z3.array(GrantSchema)),
  /** Navigation: groups in registry order, each with the entries this member may open. */
  menu: z3.array(z3.object({ group: z3.string(), entries: z3.array(MenuEntrySchema) })),
  /** The role home page (Part 05 §5.6); "home" until role home pages exist. */
  home: z3.string(),
  quick_create: z3.array(MenuEntrySchema)
});
var ACCESS_VERSION_HEADER = "x-access-version";
var VALUE_KEYS = {
  branch: "branch_id",
  department: "department_id",
  legal_entity: "legal_entity_id"
};
var VALUE_LISTS = {
  branch: "branch_ids",
  department: "department_ids",
  legal_entity: "legal_entity_ids"
};
function grantCovers(grant, record, membershipId) {
  const owner = record.created_by ?? record.membership_id ?? null;
  switch (grant.scope) {
    case "company":
      return true;
    case "own":
      return record.created_by === membershipId || record.membership_id === membershipId;
    case "team":
      return owner !== null && (grant.values.member_ids ?? []).includes(owner);
    case "assigned":
      return Object.entries(record.assigned ?? {}).some(
        ([kind, id]) => !!id && (grant.values[kind] ?? []).includes(id)
      );
    default: {
      const id = record[VALUE_KEYS[grant.scope]];
      return !!id && (grant.values[VALUE_LISTS[grant.scope]] ?? []).includes(id);
    }
  }
}
function canAccess(access, permission, record) {
  const grants = access.permissions[permission];
  if (!grants || grants.length === 0) return false;
  if (!record) return true;
  return grants.some((g) => grantCovers(g, record, access.membership_id));
}
var LIMIT_POLICIES = {
  "school.students.max": { warnAt: 0.9, grace: 0.05 },
  "storage.gb": { warnAt: 0.8 }
};
var LimitUsageSchema = z3.object({
  key: z3.string(),
  used: z3.number(),
  limit: z3.number()
});

// src/api.ts
var PROBLEM_CODES = [
  "feature_not_entitled",
  "permission_denied",
  "not_found",
  "validation_failed",
  "conflict",
  "precondition_required",
  "precondition_failed",
  "limit_reached",
  "period_closed",
  "tenant_read_only",
  "approval_required",
  "rate_limited",
  "unauthenticated",
  "invalid_credentials",
  "mfa_invalid",
  "step_up_required",
  "link_invalid",
  "internal_error"
];
var FieldErrorSchema = z4.object({
  /** Path of the field, for example "lines.2.amount". */
  field: z4.string(),
  message: z4.string(),
  /** Stable code of the broken rule when there is one, for example "length". */
  code: z4.string().optional()
});
var ProblemDetailsSchema = z4.object({
  type: z4.string(),
  title: z4.string(),
  status: z4.number().int(),
  detail: z4.string().optional(),
  instance: z4.string().optional(),
  code: z4.enum(PROBLEM_CODES),
  /** Quote this to support (Part 10 §10.15). */
  correlation_id: z4.string().optional(),
  errors: z4.array(FieldErrorSchema).optional(),
  /** With limit_reached: which limit, how much is used and the limit (Part 02 §2.11.1). */
  limit: LimitUsageSchema.optional()
});
var PageQuerySchema = z4.object({
  limit: z4.coerce.number().int().min(1).max(200).default(50),
  cursor: z4.string().min(1).optional()
});
function pageSchema(item) {
  return z4.object({
    data: z4.array(item),
    next_cursor: z4.string().nullable()
  });
}
var FeatureFlagsResponseSchema = z4.object({
  flags: z4.record(z4.string(), z4.boolean())
});

// src/auth.ts
import { z as z5 } from "zod";
var PASSWORD_POLICY = {
  /** A password used as the only factor. */
  minWithoutMfa: 15,
  /** A password used with MFA. A company may require more. */
  minWithMfa: 8,
  /** At least 64 must be accepted; the cap only bounds hashing work. */
  max: 256
};
function normalizePassword(password) {
  return password.normalize("NFKC");
}
function passwordLength(password) {
  return [...normalizePassword(password)].length;
}
function checkPassword(password, context) {
  const value = normalizePassword(password);
  const lower = value.toLowerCase();
  const length = [...value].length;
  const min = context.mfa ? PASSWORD_POLICY.minWithMfa : PASSWORD_POLICY.minWithoutMfa;
  const local = context.email?.split("@")[0]?.toLowerCase() ?? "";
  const company = context.companyName?.toLowerCase().replace(/\s+/g, "") ?? "";
  return [
    { key: "length", ok: length >= min, min },
    { key: "max_length", ok: length <= PASSWORD_POLICY.max, max: PASSWORD_POLICY.max },
    {
      key: "not_email",
      ok: !context.email || (local.length < 3 ? true : !lower.includes(local))
    },
    {
      key: "not_company",
      ok: company.length < 3 || !lower.replace(/\s+/g, "").includes(company)
    }
  ];
}
var EmailSchema = z5.string().trim().max(254).pipe(z5.email({ error: "Enter a valid e-mail address" }));
var PasswordInput = z5.string().min(1).max(1024);
var TotpCode = z5.string().regex(/^\d{6}$/, "Enter the 6-digit code");
var RecoveryCode = z5.string().trim().min(8).max(32);
var Opaque = z5.string().min(16).max(512);
var AUDIENCES = ["app", "console"];
var MembershipSummarySchema = z5.object({
  membership_id: z5.uuid(),
  tenant_id: z5.uuid(),
  tenant_code: z5.string(),
  tenant_slug: z5.string(),
  tenant_name: z5.string(),
  display_name: z5.string(),
  kind: z5.string()
});
var SignedInSchema = z5.object({
  status: z5.literal("signed_in"),
  access_token: z5.string(),
  token_type: z5.literal("Bearer"),
  /** Seconds until the access token expires. */
  expires_in: z5.number().int(),
  /** Desktop only: the main process keeps it; the web app gets an httpOnly cookie instead. */
  refresh_token: z5.string().optional(),
  /** The company the token is for, or null until one is chosen (/auth/switch). */
  membership: MembershipSummarySchema.nullable(),
  memberships: z5.array(MembershipSummarySchema)
});
var MfaRequiredSchema = z5.object({
  status: z5.literal("mfa_required"),
  challenge: z5.string(),
  methods: z5.array(z5.enum(["totp", "recovery_code"]))
});
var MfaEnrolmentRequiredSchema = z5.object({
  status: z5.literal("mfa_enrolment_required"),
  challenge: z5.string(),
  secret: z5.string(),
  otpauth_uri: z5.string()
});
var LoginResponseSchema = z5.discriminatedUnion("status", [
  SignedInSchema,
  MfaRequiredSchema,
  MfaEnrolmentRequiredSchema
]);
var LoginRequestSchema = z5.object({
  email: EmailSchema,
  password: PasswordInput,
  /** A random id the browser or desktop keeps, to notice sign-ins from a new device. */
  device_id: z5.string().min(16).max(128).optional()
});
var MfaVerifyRequestSchema = z5.object({ challenge: Opaque, code: TotpCode.optional(), recovery_code: RecoveryCode.optional() }).refine((v) => Boolean(v.code) !== Boolean(v.recovery_code), {
  error: "Send either the code or a recovery code",
  path: ["code"]
});
var MfaEnrolConfirmRequestSchema = z5.object({ challenge: Opaque, code: TotpCode });
var RefreshRequestSchema = z5.object({ refresh_token: Opaque.optional() });
var SwitchRequestSchema = z5.object({ membership_id: z5.uuid() });
var ForgotPasswordRequestSchema = z5.object({ email: EmailSchema });
var ResetPasswordRequestSchema = z5.object({ token: Opaque, password: PasswordInput });
var ChangePasswordRequestSchema = z5.object({
  current_password: PasswordInput,
  new_password: PasswordInput
});
var StepUpRequestSchema = z5.object({ code: TotpCode.optional(), recovery_code: RecoveryCode.optional() }).refine((v) => Boolean(v.code) !== Boolean(v.recovery_code), {
  error: "Send either the code or a recovery code",
  path: ["code"]
});
var TotpConfirmRequestSchema = z5.object({ code: TotpCode });
var EmailChangeRequestSchema = z5.object({
  new_email: EmailSchema,
  password: PasswordInput
});
var LinkTokenRequestSchema = z5.object({ token: Opaque });
var StaffSetupRequestSchema = z5.object({ token: Opaque, password: PasswordInput });
var AcceptedSchema = z5.object({ status: z5.literal("accepted") });
var DoneSchema = z5.object({ status: z5.literal("done") });
var MeSchema = z5.object({
  id: z5.uuid(),
  email: z5.string(),
  name: z5.string(),
  locale: z5.string(),
  mfa: z5.object({
    enrolled: z5.boolean(),
    /** A company or the Owner role requires MFA, so it cannot be turned off. */
    required: z5.boolean()
  }),
  /** The password is long enough to be used without MFA (gap G16). */
  password_single_factor_ok: z5.boolean(),
  membership_id: z5.uuid().nullable()
});
var MembershipsSchema = z5.object({ data: z5.array(MembershipSummarySchema) });
var SessionSummarySchema = z5.object({
  id: z5.uuid(),
  client: z5.enum(["web", "desktop"]),
  user_agent: z5.string().nullable(),
  ip: z5.string().nullable(),
  created_at: z5.iso.datetime(),
  last_seen_at: z5.iso.datetime(),
  current: z5.boolean()
});
var SessionsSchema = z5.object({ data: z5.array(SessionSummarySchema) });
var TotpEnrolmentSchema = z5.object({ secret: z5.string(), otpauth_uri: z5.string() });
var RecoveryCodesSchema = z5.object({ recovery_codes: z5.array(z5.string()) });
var StaffEnrolledSchema = SignedInSchema.extend({ recovery_codes: z5.array(z5.string()) });
var StaffMeSchema = z5.object({
  id: z5.uuid(),
  email: z5.string(),
  name: z5.string(),
  roles: z5.array(z5.string())
});
var StaffSetupInfoSchema = z5.object({ email: z5.string(), name: z5.string() });
var JwksSchema = z5.object({ keys: z5.array(z5.record(z5.string(), z5.unknown())) });

// src/email.ts
import { z as z6 } from "zod";
var EMAIL_QUEUE = "email";
var EMAIL_TEMPLATES = {
  password_reset: ["name", "link", "expires_minutes"],
  password_changed: ["name"],
  new_sign_in: ["name", "when", "device"],
  mfa_changed: ["name", "change"],
  account_locked: ["name", "link", "minutes"],
  email_change_confirm: ["name", "link", "new_email"],
  email_change_notice: ["name", "new_email"],
  account_setup: ["name", "link", "expires_hours"],
  staff_setup: ["name", "link", "expires_hours"]
};
var EmailJobSchema = z6.object({
  template: z6.enum(Object.keys(EMAIL_TEMPLATES)),
  to: z6.email(),
  data: z6.record(z6.string(), z6.string())
}).superRefine((job, ctx) => {
  for (const key of EMAIL_TEMPLATES[job.template]) {
    if (!job.data[key])
      ctx.addIssue({ code: "custom", path: ["data", key], message: "required" });
  }
});

// src/staff.ts
import { z as z7 } from "zod";
var STAFF_ROLES = [
  "platform_owner",
  "platform_admin",
  "onboarding_specialist",
  "billing_manager",
  "support_agent",
  "operations",
  "auditor"
];
var MAX_PLATFORM_OWNERS = 2;
var STAFF_PERMISSIONS = [
  "dashboard.view",
  "tenants.view",
  "requests.view",
  "requests.manage",
  "requests.decide",
  "tenants.provision",
  "tenants.provision_enterprise",
  "tenants.update",
  "entitlements.manage",
  "entitlements.plan_change",
  "tenants.lifecycle",
  "tenants.terminate",
  "billing.view",
  "billing.manage",
  "billing.refund",
  "catalogue.view",
  "catalogue.edit",
  "catalogue.draft",
  "catalogue.publish",
  "catalogue.prices",
  "country_packs.view",
  "country_packs.edit",
  "country_packs.publish",
  "support.sessions",
  "break_glass",
  "communications.view",
  "communications.manage",
  "ops.view",
  "ops.manage",
  "staff.view",
  "staff.manage",
  "approvals.view",
  "audit.view",
  "audit.view_own",
  "audit.view_billing",
  "audit.view_ops",
  "audit.export"
];
var A = "allow";
var F = "four_eyes";
var all = (mode = A) => Object.fromEntries(STAFF_ROLES.map((r) => [r, mode]));
var STAFF_MATRIX = {
  "dashboard.view": all(),
  "tenants.view": all(),
  "requests.view": {
    platform_owner: A,
    platform_admin: A,
    onboarding_specialist: A,
    support_agent: A,
    auditor: A
  },
  "requests.manage": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "requests.decide": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "tenants.provision": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "tenants.provision_enterprise": {
    platform_owner: A,
    platform_admin: F,
    onboarding_specialist: F
  },
  "tenants.update": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "entitlements.manage": { platform_owner: A, platform_admin: A, onboarding_specialist: F },
  "entitlements.plan_change": { platform_owner: A, platform_admin: A, billing_manager: A },
  "tenants.lifecycle": { platform_owner: A, platform_admin: A, billing_manager: A },
  "tenants.terminate": { platform_owner: A, platform_admin: F, billing_manager: F },
  "billing.view": {
    platform_owner: A,
    platform_admin: A,
    onboarding_specialist: A,
    billing_manager: A,
    auditor: A
  },
  "billing.manage": { platform_owner: A, billing_manager: A },
  "billing.refund": { platform_owner: A, billing_manager: F },
  "catalogue.view": { platform_owner: A, platform_admin: A, onboarding_specialist: A, auditor: A },
  "catalogue.edit": { platform_owner: A, platform_admin: A },
  "catalogue.draft": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "catalogue.publish": { platform_owner: F, platform_admin: F },
  "catalogue.prices": { platform_owner: A, platform_admin: A, billing_manager: F },
  "country_packs.view": { platform_owner: A, platform_admin: A, auditor: A },
  "country_packs.edit": { platform_owner: A, platform_admin: A },
  "country_packs.publish": { platform_owner: F, platform_admin: F },
  "support.sessions": {
    platform_owner: A,
    platform_admin: A,
    onboarding_specialist: A,
    support_agent: A
  },
  break_glass: { platform_owner: F },
  "communications.view": { platform_owner: A, platform_admin: A, auditor: A },
  "communications.manage": { platform_owner: A, platform_admin: A },
  "ops.view": { platform_owner: A, platform_admin: A, support_agent: A, operations: A, auditor: A },
  "ops.manage": { platform_owner: A, operations: A },
  "staff.view": { platform_owner: A, auditor: A },
  "staff.manage": { platform_owner: A },
  "approvals.view": { platform_owner: A, platform_admin: A, billing_manager: A, auditor: A },
  "audit.view": { platform_owner: A, platform_admin: A, auditor: A },
  "audit.view_own": { onboarding_specialist: A, support_agent: A },
  "audit.view_billing": { billing_manager: A },
  "audit.view_ops": { operations: A },
  "audit.export": { platform_owner: A, auditor: A }
};
function staffPermissionsOf(roles) {
  const out = {};
  for (const permission of STAFF_PERMISSIONS) {
    for (const role2 of roles) {
      const mode = STAFF_MATRIX[permission][role2];
      if (mode === A || mode === F && out[permission] !== A) out[permission] = mode;
    }
  }
  return out;
}
var CONSOLE_MENU = [
  { group: "main", entries: [{ path: "/", label: "console.nav.home", anyOf: ["dashboard.view"] }] },
  {
    group: "catalogue",
    entries: [
      { path: "/catalogue/modules", label: "console.nav.modules", anyOf: ["catalogue.view"] },
      {
        path: "/catalogue/templates",
        label: "console.nav.templates",
        anyOf: ["catalogue.view", "catalogue.draft"]
      },
      {
        path: "/catalogue/plans",
        label: "console.nav.plans",
        anyOf: ["catalogue.view", "catalogue.prices"]
      },
      {
        path: "/catalogue/country-packs",
        label: "console.nav.country_packs",
        anyOf: ["country_packs.view"]
      }
    ]
  },
  {
    group: "governance",
    entries: [
      { path: "/approvals", label: "console.nav.approvals", anyOf: ["approvals.view"] },
      {
        path: "/audit",
        label: "console.nav.audit",
        anyOf: ["audit.view", "audit.view_own", "audit.view_billing", "audit.view_ops"]
      },
      { path: "/staff", label: "console.nav.staff", anyOf: ["staff.view"] }
    ]
  }
];
var StaffAccessSchema = z7.object({
  staff_id: z7.string(),
  roles: z7.array(z7.enum(STAFF_ROLES)),
  permissions: z7.partialRecord(z7.enum(STAFF_PERMISSIONS), z7.enum(["allow", "four_eyes"])),
  menu: z7.array(
    z7.object({
      group: z7.string(),
      entries: z7.array(z7.object({ path: z7.string(), label: z7.string() }))
    })
  ),
  /** Items waiting for this person: approvals they may decide. */
  badges: z7.record(z7.string(), z7.number().int()),
  /** When the last MFA check of this session happened (step-up), or null. */
  mfa_verified_at: z7.string().nullable()
});
function consoleMenuOf(permissions) {
  return CONSOLE_MENU.map((g) => ({
    group: g.group,
    entries: g.entries.filter((e) => e.anyOf.some((p) => permissions[p])).map(({ path, label }) => ({ path, label }))
  })).filter((g) => g.entries.length > 0);
}

// src/templates/define.ts
import { z as z8 } from "zod";
var TERM_CONCEPTS = [
  "branch",
  "customer",
  "sales_invoice",
  "item",
  "employee",
  "department",
  "appointment"
];
var WIZARD_STEPS = [
  "welcome",
  "company_profile",
  "localization",
  "organization",
  "finance_basics",
  "industry_setup",
  "team",
  "review",
  "service_modes",
  "floors_tables",
  "menu",
  "kitchen_stations",
  "devices_printers",
  "taxes_fiscal",
  "payment_methods",
  "service_charge_tips",
  "academic_year",
  "grade_levels",
  "subjects",
  "fee_structure",
  "challan_settings",
  "admission_settings",
  "attendance_mode",
  "grading_scale",
  "parent_portal"
];
var TEMPLATE_STATUSES = ["draft", "in_review", "published", "deprecated"];
var Name = z8.string().min(1);
var KEY = /^[a-z][a-z0-9_]*$/;
var SEMVER = /^\d+\.\d+\.\d+$/;
var RoleTemplateSchema = z8.object({
  key: z8.string().regex(KEY),
  name: Name,
  description: z8.string(),
  /** The protected Owner role: holds everything the company is entitled to, no grants listed. */
  owner: z8.boolean().optional(),
  grants: z8.array(
    z8.object({
      permission: z8.string(),
      scope: z8.enum(SCOPE_TYPES),
      thresholds: z8.record(z8.string(), z8.number()).optional()
    })
  )
});
var TemplateDefinitionSchema = z8.object({
  key: z8.string().regex(KEY),
  version: z8.string().regex(SEMVER),
  name: Name,
  industry: z8.string().regex(KEY),
  description: z8.string(),
  entitlements: z8.array(z8.string()),
  limits: z8.partialRecord(z8.enum(LIMIT_KEYS), z8.number().int().min(0)),
  terminology: z8.partialRecord(z8.enum(TERM_CONCEPTS), Name),
  roles: z8.array(RoleTemplateSchema),
  settings: z8.record(z8.string(), z8.unknown()),
  wizard: z8.array(z8.enum(WIZARD_STEPS))
});
function templateFeatures(definition, catalogue = CATALOGUE) {
  return catalogue.effectiveFeatures(definition.entitlements);
}
function templateProblems(definition, catalogue = CATALOGUE) {
  const problems = [];
  const effective = templateFeatures(definition, catalogue);
  for (const key of definition.entitlements) {
    const feature2 = catalogue.getFeature(key);
    if (!feature2) problems.push(`entitlement ${key} is not in the registry`);
    else if (!effective.has(key)) {
      const missing = feature2.requires.filter((r) => !effective.has(r));
      problems.push(
        `entitlement ${key} needs ${missing.join(", ") || feature2.requiresAnyOf.join(" or ")}`
      );
    }
  }
  const keys = /* @__PURE__ */ new Set();
  const owners = definition.roles.filter((r) => r.owner);
  if (owners.length !== 1 || owners[0].key !== "owner") {
    problems.push('exactly one role must be the Owner, with the key "owner"');
  }
  for (const role2 of definition.roles) {
    if (keys.has(role2.key)) problems.push(`role ${role2.key} appears twice`);
    keys.add(role2.key);
    if (role2.owner && role2.grants.length) problems.push("the Owner role lists no grants");
    const seen = /* @__PURE__ */ new Set();
    for (const grant of role2.grants) {
      if (seen.has(grant.permission))
        problems.push(`role ${role2.key} grants ${grant.permission} twice`);
      seen.add(grant.permission);
      const owning = catalogue.featuresOfPermission(grant.permission);
      if (owning.length === 0) {
        problems.push(`role ${role2.key}: ${grant.permission} is not in the registry`);
        continue;
      }
      const entitled = owning.filter((f) => effective.has(f));
      if (entitled.length === 0) {
        problems.push(
          `role ${role2.key}: ${grant.permission} needs ${owning.join(" or ")}, which the template does not entitle`
        );
        continue;
      }
      const scopes = new Set(entitled.flatMap((f) => catalogue.getFeature(f).scopes));
      if (!scopes.has(grant.scope)) {
        problems.push(`role ${role2.key}: ${grant.permission} cannot have ${grant.scope} scope`);
      }
    }
  }
  return problems;
}
function role(key, name, description, specs) {
  return { key, name, description, specs };
}
function buildTemplate(input, catalogue = CATALOGUE) {
  const effective = templateFeatures(input, catalogue);
  const roles = input.roles.map(({ specs, ...rest }) => {
    const grants = /* @__PURE__ */ new Map();
    for (const [resource, actions2, scope, thresholds] of specs) {
      const [module, name] = resource.split(".");
      for (const permission of catalogue.permissionKeys) {
        const [m, r, a] = permission.split(".");
        if (m !== module || name !== "*" && r !== name) continue;
        if (actions2 !== "*" && !actions2.includes(a)) continue;
        const entitled = catalogue.featuresOfPermission(permission).filter((f) => effective.has(f));
        if (!entitled.some((f) => catalogue.getFeature(f).scopes.includes(scope))) continue;
        grants.set(permission, { permission, scope, ...thresholds ? { thresholds } : {} });
      }
    }
    return {
      ...rest,
      grants: [...grants.values()].sort((x, y) => x.permission.localeCompare(y.permission))
    };
  });
  return { ...input, roles };
}
function templateDiff(before, after) {
  const diffSets = (a, b) => {
    const A2 = new Set(a);
    const B = new Set(b);
    return {
      added: [...B].filter((x) => !A2.has(x)).sort(),
      removed: [...A2].filter((x) => !B.has(x)).sort()
    };
  };
  const grantKey = (g) => `${g.permission} (${g.scope}${g.thresholds ? ` ${JSON.stringify(g.thresholds)}` : ""})`;
  const rolesBefore = new Map(before.roles.map((r) => [r.key, r]));
  const rolesAfter = new Map(after.roles.map((r) => [r.key, r]));
  const roleKeys = diffSets(rolesBefore.keys(), rolesAfter.keys());
  const changed = [...rolesAfter.keys()].filter((k) => rolesBefore.has(k)).map((k) => ({
    key: k,
    ...diffSets(
      rolesBefore.get(k).grants.map(grantKey),
      rolesAfter.get(k).grants.map(grantKey)
    )
  })).filter((c) => c.added.length || c.removed.length);
  const limitKeys = [
    .../* @__PURE__ */ new Set([...Object.keys(before.limits), ...Object.keys(after.limits)])
  ].sort();
  const limit = (d, k) => d.limits[k] ?? null;
  const changedKeys = (a, b) => [.../* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).sort();
  return {
    entitlements: diffSets(before.entitlements, after.entitlements),
    limits: limitKeys.map((key) => ({ key, before: limit(before, key), after: limit(after, key) })).filter((l) => l.before !== l.after),
    roles: { ...roleKeys, changed },
    terminology: changedKeys(before.terminology, after.terminology),
    settings: changedKeys(before.settings, after.settings),
    wizard: JSON.stringify(before.wizard) !== JSON.stringify(after.wizard)
  };
}

// src/templates/company-roles.ts
var OWNER = {
  key: "owner",
  name: "Owner",
  description: "The company\u2019s owner: everything the company is entitled to (Part 04 \xA74.1).",
  owner: true,
  specs: []
};
var ORG = ["legal_entities", "branches", "departments", "teams", "positions", "cost_centres"];
var ADMIN_TOOLS = [
  "join_links",
  "join_requests",
  "roles",
  "sessions",
  "devices",
  "parties",
  "files",
  "comments",
  "tasks",
  "notifications",
  "notification_rules",
  "workflows",
  "approvals",
  "numbering_series",
  "document_templates",
  "reports",
  "dashboards",
  "integrations",
  "api_keys",
  "webhooks"
];
var COMPANY_ADMIN = role(
  "company_admin",
  "Company Admin",
  "Users, roles, organization, workflows, settings, devices and integrations; not billing, ownership or closing the account (Part 04 \xA74.1).",
  [
    ["core.company", ["view", "configure"], "company"],
    ["core.settings", "*", "company"],
    ["core.plan", ["view", "request"], "company"],
    [
      "core.members",
      [
        "view",
        "update",
        "export",
        "invite",
        "suspend",
        "reactivate",
        "deactivate",
        "send_reset",
        "require_mfa",
        "sign_out_all"
      ],
      "company"
    ],
    ["core.security_policy", ["view"], "company"],
    ["core.support_grants", ["view"], "company"],
    ["core.audit", ["view"], "company"],
    ["core.data", ["import"], "company"],
    ...ORG.map((r) => [`core.${r}`, "*", "company"]),
    ...ADMIN_TOOLS.map((r) => [`core.${r}`, "*", "company"])
  ]
);
var FINANCE_MANAGER = role(
  "finance_manager",
  "Finance Manager",
  "Books, payments and period close; approves and posts payroll prepared by the Payroll Officer.",
  [
    ["finance.journal_entries", "*", "company"],
    ["finance.periods", "*", "company"],
    ["finance.payments", "*", "company"],
    ["finance.bank_details", ["view"], "company"],
    ["sales.invoices", ["view", "export"], "company"],
    ["inventory.costs", ["view"], "company"],
    ["payroll.runs", ["view", "approve", "post"], "company"],
    ["core.approvals", ["view", "approve", "reject"], "company"],
    ["core.reports", ["view", "export"], "company"],
    ["core.dashboards", ["view"], "company"],
    ["core.parties", ["view"], "company"]
  ]
);
var ACCOUNTANT = role(
  "accountant",
  "Accountant",
  "Day-to-day entries, receipts and payments; submits for approval, does not close periods.",
  [
    ["finance.journal_entries", ["view", "create", "update", "submit", "export"], "company"],
    ["finance.periods", ["view"], "company"],
    ["finance.payments", ["view", "create"], "company"],
    ["sales.invoices", ["view", "create", "update", "post", "print", "send", "export"], "company"],
    ["core.parties", ["view", "create", "update"], "company"],
    ["core.reports", ["view", "export"], "company"]
  ]
);
var HR_MANAGER = role(
  "hr_manager",
  "HR Manager",
  "Employees, leave and attendance of their own department(s); no salaries (Part 02 \xA72.12.3).",
  [
    ["hr.employees", ["view", "create", "update", "export"], "department"],
    ["leave.applications", ["view", "approve", "cancel"], "department"],
    ["core.approvals", ["view", "approve", "reject"], "department"],
    ["core.reports", ["view"], "department"]
  ]
);
var HR_OFFICER = role(
  "hr_officer",
  "HR Officer",
  "Adds and updates employee records and follows leave.",
  [
    ["hr.employees", ["view", "create", "update"], "company"],
    ["leave.applications", ["view"], "company"]
  ]
);
var PAYROLL_OFFICER = role(
  "payroll_officer",
  "Payroll Officer",
  "Prepares payroll runs and bank files; the Finance Manager approves and posts them.",
  [
    ["payroll.runs", ["view", "create", "generate", "bank_file"], "company"],
    ["payroll.compensation", ["view_sensitive"], "company"],
    ["hr.employees", ["view"], "company"]
  ]
);
var EMPLOYEE = role(
  "employee",
  "Employee (self-service)",
  "Their own leave, tasks, meetings and notifications.",
  [
    ["leave.applications", ["view", "create", "cancel"], "own"],
    ["meetings.meetings", ["view"], "own"],
    ["core.tasks", ["view", "update"], "own"],
    ["core.notifications", ["view"], "own"]
  ]
);
var AUDITOR = role(
  "auditor",
  "Auditor (read-only)",
  "Reads the books, reports and the audit log; changes nothing.",
  [
    ["finance.*", ["view", "export"], "company"],
    ["sales.*", ["view", "export"], "company"],
    ["core.audit", ["view", "export"], "company"],
    ["core.reports", ["view", "export"], "company"],
    ["core.parties", ["view"], "company"]
  ]
);
var COMPANY_ROLES = [
  OWNER,
  COMPANY_ADMIN,
  FINANCE_MANAGER,
  ACCOUNTANT,
  HR_MANAGER,
  HR_OFFICER,
  PAYROLL_OFFICER,
  EMPLOYEE,
  AUDITOR
];

// src/templates/general-business.ts
var COMMON_WIZARD = [
  "welcome",
  "company_profile",
  "localization",
  "organization",
  "finance_basics",
  "team",
  "review"
];
var GENERAL_BUSINESS = buildTemplate({
  key: "general_business",
  version: "1.0.0",
  name: "General Business",
  industry: "general",
  description: "Finance, sales, purchasing, inventory and people for trading and service companies.",
  entitlements: [
    "finance.receivables",
    "finance.payables",
    "finance.banking",
    "finance.cheques",
    "finance.cash",
    "finance.tax",
    "finance.dimensions",
    "finance.budgets",
    "finance.close",
    "sales.crm",
    "sales.quotations",
    "sales.orders",
    "sales.deliveries",
    "sales.invoicing",
    "sales.pricing",
    "sales.returns",
    "sales.territories",
    "purchasing.requisitions",
    "purchasing.orders",
    "purchasing.receipts",
    "purchasing.bills",
    "purchasing.returns",
    "inventory.stock",
    "inventory.transfers",
    "inventory.adjustments",
    "inventory.counts",
    "inventory.valuation",
    "inventory.reorder",
    "inventory.barcodes",
    "hr.core",
    "hr.lifecycle",
    "hr.letters",
    "attendance.shifts",
    "attendance.capture",
    "attendance.sheet",
    "leave.types",
    "leave.applications",
    "leave.balances",
    "payroll.structures",
    "payroll.periods",
    "payroll.runs",
    "payroll.payslips",
    "ess.portal",
    "expenses.claims",
    "meetings.core"
  ],
  limits: { "users.max": 10, "branches.max": 1, "storage.gb": 5 },
  terminology: {},
  roles: COMPANY_ROLES,
  settings: {
    "core.locale": "en",
    "core.fiscal_year_start_month": 7,
    "core.week_start": "monday",
    "core.security.mfa_required": false
  },
  wizard: [...COMMON_WIZARD]
});

// src/templates/restaurant-cafe.ts
var MENU_VIEW = [
  ["restaurant.menu_categories", ["view"], "branch"],
  ["restaurant.menu_items", ["view"], "branch"],
  ["restaurant.modifier_groups", ["view"], "branch"],
  ["restaurant.combos", ["view"], "branch"]
];
var OUTLET_MANAGER = role(
  "outlet_manager",
  "Outlet Manager",
  "Runs one outlet: floor, menu availability, orders, voids, bills, discounts up to 30%, shifts.",
  [
    ["restaurant.floors", ["view", "create", "update"], "branch"],
    ["restaurant.sections", ["view", "create", "update", "assign"], "branch"],
    [
      "restaurant.tables",
      ["view", "create", "update", "seat", "transfer", "merge", "mark_clean"],
      "branch"
    ],
    ["restaurant.menu_categories", ["view", "update"], "branch"],
    ["restaurant.menu_items", ["view", "update", "mark_unavailable"], "branch"],
    ["restaurant.modifier_groups", ["view", "update"], "branch"],
    ["restaurant.combos", ["view", "update"], "branch"],
    [
      "restaurant.orders",
      ["view", "create", "update", "send_to_kitchen", "transfer", "complimentary"],
      "branch"
    ],
    ["restaurant.voids", ["view", "approve"], "branch"],
    ["restaurant.kds_tickets", ["view"], "branch"],
    ["restaurant.stations", ["view"], "branch"],
    [
      "restaurant.bills",
      [
        "view",
        "create",
        "update",
        "split",
        "merge",
        "discount",
        "reprint",
        "refund",
        "request",
        "complimentary"
      ],
      "branch"
    ],
    ["restaurant.payments", ["view", "create"], "branch"],
    ["restaurant.discounts", ["view", "create", "approve"], "branch", { max_discount_pct: 30 }],
    ["pos.shifts", ["view", "reopen"], "branch"],
    ["restaurant.recipes", ["view"], "branch"],
    ["inventory.stock", ["view"], "branch"],
    ["restaurant.reports", ["view"], "branch"],
    ["restaurant.settings", ["view"], "branch"]
  ]
);
var CASHIER = role(
  "cashier",
  "Cashier",
  "Takes orders and payments at the POS; discounts up to 10%; opens and closes their own shift.",
  [
    ["restaurant.tables", ["view"], "branch"],
    ...MENU_VIEW,
    ["restaurant.orders", ["view", "create", "update", "send_to_kitchen"], "branch"],
    ["restaurant.voids", ["request"], "branch"],
    ["restaurant.bills", ["view", "create", "update", "split", "merge", "reprint"], "branch"],
    ["restaurant.payments", ["view", "create"], "branch"],
    ["restaurant.discounts", ["create"], "branch", { max_discount_pct: 10 }],
    ["pos.shifts", ["view", "open", "close", "cash_movement"], "own"],
    ["restaurant.reports", ["view"], "own"]
  ]
);
var WAITER = role(
  "waiter",
  "Waiter",
  "Their own sections\u2019 tables: takes orders, sends them to the kitchen, asks for the bill.",
  [
    ["restaurant.sections", ["view"], "assigned"],
    ["restaurant.tables", ["view", "update", "seat", "transfer"], "assigned"],
    ["restaurant.menu_items", ["view"], "branch"],
    ["restaurant.menu_categories", ["view"], "branch"],
    ["restaurant.modifier_groups", ["view"], "branch"],
    ["restaurant.orders", ["view", "create", "update", "send_to_kitchen"], "assigned"],
    ["restaurant.voids", ["request"], "assigned"],
    ["restaurant.bills", ["request"], "assigned"]
  ]
);
var HOST = role("host", "Host", "Seats guests and keeps the floor moving.", [
  ["restaurant.tables", ["view", "update", "seat"], "branch"],
  ["restaurant.sections", ["view"], "branch"],
  ...MENU_VIEW,
  ["restaurant.orders", ["view"], "branch"]
]);
var CHEF = role(
  "chef",
  "Chef / Kitchen Manager",
  "All stations\u2019 tickets, items sold out (86), recipes and wastage for the outlet.",
  [
    ["restaurant.menu_items", ["view", "mark_unavailable"], "branch"],
    ["restaurant.menu_categories", ["view"], "branch"],
    ["restaurant.orders", ["view"], "branch"],
    ["restaurant.voids", ["view"], "branch"],
    ["restaurant.kds_tickets", ["view", "start", "bump", "recall"], "branch"],
    ["restaurant.stations", ["view"], "branch"],
    ["restaurant.recipes", ["view", "create", "update"], "branch"],
    ["restaurant.wastage", ["view", "create"], "branch"]
  ]
);
var KITCHEN_STAFF = role(
  "kitchen_staff",
  "Kitchen Staff",
  "Their station\u2019s ticket board: start and bump; marks items sold out.",
  [
    ["restaurant.menu_items", ["view", "mark_unavailable"], "branch"],
    ["restaurant.kds_tickets", ["view", "start", "bump"], "assigned"],
    ["restaurant.recipes", ["view"], "branch"]
  ]
);
var STORE_KEEPER = role(
  "store_keeper",
  "Store Keeper",
  "Receives and issues stock for the outlet\u2019s kitchen store.",
  [
    ...MENU_VIEW,
    ["restaurant.recipes", ["view"], "branch"],
    ["inventory.items", ["view", "create", "update"], "branch"],
    ["inventory.stock", ["view", "receive", "issue"], "branch"]
  ]
);
var DELIVERY_DISPATCHER = role(
  "delivery_dispatcher",
  "Delivery Dispatcher",
  "Phone and takeaway orders for delivery; the Delivery feature (Release 2) adds riders and zones.",
  [
    ...MENU_VIEW,
    ["restaurant.orders", ["view", "create", "update"], "branch"],
    ["restaurant.voids", ["request"], "branch"],
    ["restaurant.bills", ["view", "create"], "branch"]
  ]
);
var RESTAURANT_CAFE = buildTemplate({
  key: "restaurant_cafe",
  version: "1.0.0",
  name: "Restaurant & Caf\xE9",
  industry: "restaurant",
  description: "Floor and tables, menu, waiter app, kitchen display, cashier and takeaway, recipes and stock, with people and payroll.",
  entitlements: [
    "pos.core",
    "restaurant.floor",
    "restaurant.menu",
    "restaurant.waiter_app",
    "restaurant.kds",
    "restaurant.cashier",
    "restaurant.takeaway",
    "inventory.stock",
    "restaurant.recipes",
    "hr.core",
    "attendance.shifts",
    "attendance.capture",
    "attendance.sheet",
    "payroll.structures",
    "payroll.periods",
    "payroll.runs",
    "payroll.payslips"
  ],
  limits: {
    "branches.max": 1,
    "pos.terminals.max": 2,
    "kds.screens.max": 2,
    "restaurant.waiter_devices.max": 5,
    "users.max": 15
  },
  terminology: {
    branch: "Outlet",
    customer: "Guest",
    sales_invoice: "Bill",
    item: "Menu item",
    employee: "Staff",
    appointment: "Reservation"
  },
  roles: [
    ...COMPANY_ROLES,
    OUTLET_MANAGER,
    CASHIER,
    WAITER,
    HOST,
    CHEF,
    KITCHEN_STAFF,
    STORE_KEEPER,
    DELIVERY_DISPATCHER
  ],
  settings: {
    "core.locale": "en",
    "core.fiscal_year_start_month": 7,
    "restaurant.service_modes": ["dine_in", "takeaway"],
    "restaurant.service_charge_pct": 0,
    "restaurant.tips_enabled": true,
    "restaurant.kitchen_routing": "by_category",
    "restaurant.kds_target_minutes": { green: 8, amber: 15 }
  },
  wizard: [
    "welcome",
    "company_profile",
    "localization",
    "organization",
    "floors_tables",
    "menu",
    "kitchen_stations",
    "devices_printers",
    "taxes_fiscal",
    "payment_methods",
    "service_charge_tips",
    "team",
    "review"
  ]
});

// src/templates/school-k12.ts
var ACADEMICS = [
  "academic_years",
  "terms",
  "grade_levels",
  "sections",
  "subjects",
  "teacher_assignments"
];
var academics = (actions2, scope) => ACADEMICS.map((r) => [`school.${r}`, actions2, scope]);
var PRINCIPAL = role(
  "principal",
  "Principal",
  "Runs the campus: structure, students, approves concessions and publishes results.",
  [
    ...academics(["view", "create", "update"], "branch"),
    ["school.enquiries", ["view"], "branch"],
    ["school.applications", ["view"], "branch"],
    ["school.merit_lists", ["view", "publish"], "branch"],
    ["school.students", ["view", "create", "update"], "branch"],
    ["school.guardians", ["view", "create", "update"], "branch"],
    ["school.families", ["view", "create", "update"], "branch"],
    ["school.attendance", ["view"], "branch"],
    ["school.challans", ["view"], "branch"],
    ["school.payments", ["view"], "branch"],
    ["school.concessions", ["view", "approve"], "branch"],
    ["school.exams", ["view"], "branch"],
    ["school.marks", ["view"], "branch"],
    ["school.results", ["view", "publish"], "branch"],
    ["school.report_cards", ["view", "publish"], "branch"],
    ["school.messages", ["view", "send", "broadcast"], "branch"],
    ["school.reports", ["view", "export"], "branch"],
    ["school.settings", ["view", "configure"], "branch"]
  ]
);
var ADMISSIONS_OFFICER = role(
  "admissions_officer",
  "Admissions Officer",
  "Enquiries to enrollment: applications, tests, merit lists and offers.",
  [
    ...academics(["view"], "branch"),
    ["school.enquiries", ["view", "create", "update", "assign"], "branch"],
    ["school.applications", ["view", "create", "update", "reject", "offer", "enroll"], "branch"],
    ["school.admission_tests", ["view", "create", "update"], "branch"],
    ["school.merit_lists", ["view", "create"], "branch"],
    ["school.offers", ["view", "create"], "branch"],
    ["school.students", ["view", "create"], "branch"],
    ["school.guardians", ["view", "create"], "branch"],
    ["school.challans", ["view"], "branch"],
    ["school.messages", ["view", "send"], "branch"]
  ]
);
var FEE_OFFICER = role(
  "fee_officer",
  "Fee Officer",
  "Fee structures, challans, collection and reconciliation; concessions go to the Principal.",
  [
    ...academics(["view"], "branch"),
    ["school.applications", ["view"], "branch"],
    ["school.students", ["view"], "branch"],
    ["school.families", ["view"], "branch"],
    ["school.fee_heads", ["view", "create", "update"], "branch"],
    ["school.fee_structures", ["view", "create", "update"], "branch"],
    ["school.challans", ["view", "generate", "print", "send"], "branch"],
    ["school.payments", ["view", "import", "receive", "reconcile"], "branch"],
    ["school.concessions", ["view", "create"], "branch"],
    ["school.fines", ["view"], "branch"],
    ["school.messages", ["view", "send"], "branch"],
    ["school.reports", ["view", "export"], "branch"]
  ]
);
var TEACHER = role(
  "teacher",
  "Teacher",
  "Their own classes: attendance, marks, test marks for admissions, messages to their sections.",
  [
    ["school.sections", ["view"], "assigned"],
    ["school.subjects", ["view"], "assigned"],
    ["school.teacher_assignments", ["view"], "assigned"],
    ["school.admission_tests", ["view", "enter_marks"], "assigned"],
    ["school.students", ["view"], "assigned"],
    ["school.attendance", ["view", "mark"], "assigned"],
    ["school.exams", ["view"], "assigned"],
    ["school.marks", ["view", "enter"], "assigned"],
    ["school.messages", ["view", "send"], "assigned"],
    ["school.reports", ["view"], "assigned"]
  ]
);
var CLASS_TEACHER = role(
  "class_teacher",
  "Class Teacher",
  "Their homeroom section: attendance and leave, remarks, fee status, guardians\u2019 messages.",
  [
    ["school.sections", ["view"], "assigned"],
    ["school.subjects", ["view"], "assigned"],
    ["school.students", ["view", "update"], "assigned"],
    ["school.attendance", ["view", "mark", "update", "approve_leave"], "assigned"],
    ["school.leave_requests", ["view", "approve"], "assigned"],
    ["school.challans", ["view"], "assigned"],
    ["school.marks", ["view", "update"], "assigned"],
    ["school.report_cards", ["view"], "assigned"],
    ["school.messages", ["view", "send"], "assigned"],
    ["school.reports", ["view"], "assigned"]
  ]
);
var EXAM_CONTROLLER = role(
  "exam_controller",
  "Exam Controller",
  "Exam schedule, marks completion, locking and publishing results and report cards.",
  [
    ...academics(["view"], "branch"),
    ["school.students", ["view"], "branch"],
    ["school.attendance", ["view"], "branch"],
    ["school.exams", ["view", "create", "update", "schedule"], "branch"],
    ["school.marks", ["view", "update", "lock"], "branch"],
    ["school.results", ["view", "publish"], "branch"],
    ["school.report_cards", ["view", "print", "publish"], "branch"],
    ["school.grading_scales", ["view", "create", "update"], "branch"],
    ["school.messages", ["view", "send"], "branch"],
    ["school.reports", ["view", "export"], "branch"]
  ]
);
var FRONT_DESK = role(
  "front_desk",
  "Front Desk",
  "Walk-in enquiries, basic student look-up and fee payments at the counter.",
  [
    ...academics(["view"], "branch"),
    ["school.enquiries", ["view", "create"], "branch"],
    ["school.students", ["view"], "branch"],
    ["school.payments", ["view", "receive"], "branch"],
    ["school.messages", ["view"], "branch"]
  ]
);
var SCHOOL_K12 = buildTemplate({
  key: "school_k12",
  version: "1.0.0",
  name: "School (K-12)",
  industry: "school",
  description: "Academic structure, students, admissions, attendance, fees and challans, exams and report cards, parent portal, with people and payroll.",
  entitlements: [
    "school.academics",
    "school.sis",
    "school.admissions",
    "school.attendance",
    "school.fees",
    "school.exams",
    "school.portal",
    "school.comms",
    "hr.core",
    "attendance.capture",
    "attendance.sheet",
    "leave.types",
    "leave.applications",
    "payroll.structures",
    "payroll.periods",
    "payroll.runs",
    "payroll.payslips",
    "meetings.core"
  ],
  limits: { "users.max": 50, "branches.max": 1, "school.students.max": 500 },
  terminology: {
    branch: "Campus",
    customer: "Student and Guardian",
    sales_invoice: "Fee Challan",
    item: "Fee head",
    employee: "Faculty & Staff",
    department: "Department / Wing",
    appointment: "Parent-Teacher Meeting"
  },
  roles: [
    ...COMPANY_ROLES,
    PRINCIPAL,
    ADMISSIONS_OFFICER,
    FEE_OFFICER,
    TEACHER,
    CLASS_TEACHER,
    EXAM_CONTROLLER,
    FRONT_DESK
  ],
  settings: {
    "core.locale": "en",
    "core.fiscal_year_start_month": 7,
    "school.attendance_mode": "daily",
    "school.attendance_threshold_pct": 75,
    "school.fees.due_day": 10,
    "school.portal.enabled": true
  },
  wizard: [
    "welcome",
    "company_profile",
    "localization",
    "organization",
    "academic_year",
    "grade_levels",
    "subjects",
    "fee_structure",
    "challan_settings",
    "admission_settings",
    "attendance_mode",
    "grading_scale",
    "parent_portal",
    "team",
    "review"
  ]
});

// src/templates/index.ts
var SHIPPED_TEMPLATES = [GENERAL_BUSINESS, RESTAURANT_CAFE, SCHOOL_K12];

// src/country-packs.ts
import { z as z9 } from "zod";
var CountryPackDataSchema = z9.object({
  name: z9.string().min(1),
  currency: z9.string().regex(/^[A-Z]{3}$/),
  timezone: z9.string().min(1),
  /** 1 = January … 7 = July (Pakistan's fiscal year starts in July). */
  fiscal_year_start_month: z9.number().int().min(1).max(12),
  languages: z9.array(z9.string().min(2)),
  /** Identity numbers the country uses, with a pattern to check them. */
  id_formats: z9.record(
    z9.string().regex(/^[a-z_]+$/),
    z9.object({ label: z9.string(), pattern: z9.string(), example: z9.string() })
  ),
  holidays: z9.array(
    z9.object({
      date: z9.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      name: z9.string().min(1),
      /** Depends on the moon or a notification not issued yet: confirm before relying on it. */
      tentative: z9.boolean()
    })
  ),
  /** Phase 1: tax types and rates, withholding rules, payroll statutory items, income-tax slabs. */
  tax: z9.null()
});
function countryPackProblems(data) {
  const problems = [];
  for (const [key, format] of Object.entries(data.id_formats)) {
    try {
      if (!new RegExp(format.pattern).test(format.example)) {
        problems.push(`id format ${key}: its example does not match its pattern`);
      }
    } catch {
      problems.push(`id format ${key}: the pattern is not a valid regular expression`);
    }
  }
  const dates = data.holidays.map((h) => h.date);
  if (new Set(dates.map((d, i) => `${d}|${data.holidays[i].name}`)).size !== dates.length) {
    problems.push("a holiday is listed twice");
  }
  return problems;
}
var PAKISTAN_1_0 = {
  country: "PK",
  version: "1.0",
  effective_from: "2026-07-01",
  data: {
    name: "Pakistan",
    currency: "PKR",
    timezone: "Asia/Karachi",
    fiscal_year_start_month: 7,
    languages: ["en"],
    id_formats: {
      cnic: { label: "CNIC", pattern: "^\\d{5}-\\d{7}-\\d$", example: "35202-1234567-1" },
      ntn: { label: "NTN", pattern: "^\\d{7}-\\d$", example: "1234567-8" },
      strn: {
        label: "STRN",
        pattern: "^(\\d{13}|\\d{2}-\\d{2}-\\d{4}-\\d{3}-\\d{2})$",
        example: "32-77-8761-234-56"
      }
    },
    holidays: [
      { date: "2026-08-14", name: "Independence Day", tentative: false },
      { date: "2026-08-26", name: "Eid Milad-un-Nabi (12 Rabi-ul-Awwal)", tentative: true },
      { date: "2026-11-09", name: "Iqbal Day", tentative: false },
      { date: "2026-12-25", name: "Quaid-e-Azam Day", tentative: false },
      { date: "2027-02-05", name: "Kashmir Solidarity Day", tentative: false },
      { date: "2027-03-10", name: "Eid-ul-Fitr", tentative: true },
      { date: "2027-03-11", name: "Eid-ul-Fitr", tentative: true },
      { date: "2027-03-12", name: "Eid-ul-Fitr", tentative: true },
      { date: "2027-03-23", name: "Pakistan Day", tentative: false },
      { date: "2027-05-01", name: "Labour Day", tentative: false },
      { date: "2027-05-17", name: "Eid-ul-Adha", tentative: true },
      { date: "2027-05-18", name: "Eid-ul-Adha", tentative: true },
      { date: "2027-05-19", name: "Eid-ul-Adha", tentative: true },
      { date: "2027-05-28", name: "Youm-e-Takbeer", tentative: false },
      { date: "2027-06-14", name: "Ashura (9 Muharram)", tentative: true },
      { date: "2027-06-15", name: "Ashura (10 Muharram)", tentative: true }
    ],
    tax: null
  }
};

// src/console.ts
import { z as z10 } from "zod";
var Reason = z10.string().trim().min(3).max(500);
var StaffRef = z10.object({ id: z10.string(), name: z10.string() });
var StaffMemberSchema = z10.object({
  id: z10.string(),
  email: z10.string(),
  name: z10.string(),
  status: z10.enum(["invited", "active", "suspended", "removed"]),
  roles: z10.array(z10.enum(STAFF_ROLES)),
  last_sign_in_at: z10.string().nullable(),
  created_at: z10.string()
});
var StaffListSchema = z10.object({ data: z10.array(StaffMemberSchema) });
var InviteStaffRequestSchema = z10.object({
  email: z10.string().trim().email().max(254),
  name: z10.string().trim().min(1).max(200),
  roles: z10.array(z10.enum(STAFF_ROLES)).min(1),
  reason: Reason
});
var StaffRolesRequestSchema = z10.object({
  roles: z10.array(z10.enum(STAFF_ROLES)).min(1),
  reason: Reason
});
var StaffDeactivateRequestSchema = z10.object({ reason: Reason });
var CatalogueFeatureViewSchema = z10.object({
  key: z10.string(),
  name: z10.string(),
  display_name: z10.string().nullable(),
  description: z10.string().nullable(),
  icon: z10.string().nullable(),
  display_order: z10.number().int().nullable(),
  countries: z10.array(z10.string()),
  status: z10.enum(STATUSES),
  status_override: z10.enum(STATUSES).nullable(),
  release: z10.string(),
  always_on: z10.boolean(),
  requires: z10.array(z10.string()),
  permissions: z10.number().int()
});
var CatalogueModuleViewSchema = z10.object({
  key: z10.string(),
  name: z10.string(),
  display_name: z10.string().nullable(),
  description: z10.string().nullable(),
  icon: z10.string().nullable(),
  display_order: z10.number().int().nullable(),
  category: z10.string(),
  group: z10.string(),
  status: z10.enum(STATUSES),
  features: z10.array(CatalogueFeatureViewSchema)
});
var CatalogueModulesSchema = z10.object({ data: z10.array(CatalogueModuleViewSchema) });
var DisplayFields = {
  display_name: z10.string().trim().max(120).nullable().optional(),
  description: z10.string().trim().max(2e3).nullable().optional(),
  icon: z10.string().trim().max(60).nullable().optional(),
  display_order: z10.number().int().min(0).max(1e4).nullable().optional()
};
var ModuleDisplayPatchSchema = z10.object({ ...DisplayFields, reason: Reason });
var FeatureDisplayPatchSchema = z10.object({
  ...DisplayFields,
  countries: z10.array(z10.string().regex(/^[A-Z]{2}$/)).optional(),
  status_override: z10.enum(STATUSES).nullable().optional(),
  reason: Reason
});
var PricesSchema = z10.record(
  z10.string().regex(/^[A-Z]{3}$/),
  z10.partialRecord(z10.enum(["monthly", "quarterly", "yearly"]), z10.number().nonnegative())
);
var PlanSchema = z10.object({
  key: z10.string(),
  kind: z10.enum(["plan", "addon"]),
  name: z10.string(),
  tier: z10.number().int().nullable(),
  limits: z10.record(z10.string(), z10.number().int().nonnegative()),
  feature_keys: z10.array(z10.string()),
  prices: PricesSchema,
  visibility: z10.enum(["public", "private"]),
  effective_from: z10.string(),
  archived_at: z10.string().nullable(),
  version: z10.number().int()
});
var PlansSchema = z10.object({ data: z10.array(PlanSchema) });
var PlanUpsertSchema = z10.object({
  key: z10.string().regex(/^[a-z][a-z0-9_]*$/),
  kind: z10.enum(["plan", "addon"]),
  name: z10.string().trim().min(1).max(120),
  tier: z10.number().int().min(1).max(99).nullable(),
  limits: z10.record(z10.string(), z10.number().int().nonnegative()),
  feature_keys: z10.array(z10.string()),
  prices: PricesSchema,
  visibility: z10.enum(["public", "private"]),
  effective_from: z10.string().optional(),
  reason: Reason
});
var PlanPricesRequestSchema = z10.object({ prices: PricesSchema, reason: Reason });
var ArchiveRequestSchema = z10.object({ reason: Reason });
var TemplateSummarySchema = z10.object({
  key: z10.string(),
  version: z10.string(),
  status: z10.enum(TEMPLATE_STATUSES),
  name: z10.string(),
  industry: z10.string(),
  roles: z10.number().int(),
  entitlements: z10.number().int(),
  published_at: z10.string().nullable(),
  published_by: StaffRef.nullable(),
  updated_at: z10.string(),
  revision: z10.number().int()
});
var TemplatesSchema = z10.object({ data: z10.array(TemplateSummarySchema) });
var TemplateDetailSchema = TemplateSummarySchema.extend({
  definition: TemplateDefinitionSchema,
  /** What stops this version from being published; empty when it can be. */
  problems: z10.array(z10.string())
});
var TemplateDraftCreateSchema = z10.object({
  /** The new version; copied from `from_version` of the same template. */
  version: z10.string().regex(SEMVER),
  from_version: z10.string().regex(SEMVER),
  reason: Reason
});
var TemplateDraftUpdateSchema = z10.object({
  definition: TemplateDefinitionSchema,
  reason: Reason
});
var TemplateDiffSchema = z10.object({
  from: z10.string(),
  to: z10.string(),
  entitlements: z10.object({ added: z10.array(z10.string()), removed: z10.array(z10.string()) }),
  limits: z10.array(
    z10.object({ key: z10.string(), before: z10.number().nullable(), after: z10.number().nullable() })
  ),
  roles: z10.object({
    added: z10.array(z10.string()),
    removed: z10.array(z10.string()),
    changed: z10.array(
      z10.object({ key: z10.string(), added: z10.array(z10.string()), removed: z10.array(z10.string()) })
    )
  }),
  terminology: z10.array(z10.string()),
  settings: z10.array(z10.string()),
  wizard: z10.boolean()
});
var CountryPackSummarySchema = z10.object({
  country: z10.string(),
  version: z10.string(),
  status: z10.enum(TEMPLATE_STATUSES),
  name: z10.string(),
  effective_from: z10.string(),
  published_at: z10.string().nullable(),
  published_by: StaffRef.nullable(),
  updated_at: z10.string(),
  revision: z10.number().int()
});
var CountryPacksSchema = z10.object({ data: z10.array(CountryPackSummarySchema) });
var CountryPackDetailSchema = CountryPackSummarySchema.extend({
  data: CountryPackDataSchema,
  problems: z10.array(z10.string())
});
var CountryPackDraftCreateSchema = z10.object({
  version: z10.string().regex(/^\d+\.\d+(\.\d+)?$/),
  from_version: z10.string(),
  reason: Reason
});
var CountryPackDraftUpdateSchema = z10.object({
  effective_from: z10.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  data: CountryPackDataSchema,
  reason: Reason
});
var APPROVAL_ACTIONS = [
  "template.publish",
  "country_pack.publish",
  "plan.prices"
];
var ApprovalSchema = z10.object({
  id: z10.string(),
  action: z10.enum(APPROVAL_ACTIONS),
  target_type: z10.string(),
  target_id: z10.string(),
  payload: z10.record(z10.string(), z10.unknown()),
  reason: z10.string(),
  status: z10.enum(["pending", "approved", "rejected", "cancelled", "expired"]),
  requested_by: StaffRef,
  requested_at: z10.string(),
  expires_at: z10.string(),
  decided_by: StaffRef.nullable(),
  decided_at: z10.string().nullable(),
  decision_note: z10.string().nullable(),
  /** Whether the person asking may approve or reject it (eligible and not the requester). */
  can_decide: z10.boolean()
});
var ApprovalsSchema = z10.object({ data: z10.array(ApprovalSchema) });
var PublishRequestSchema = z10.object({ reason: Reason });
var ApprovalDecisionSchema = z10.object({ note: z10.string().trim().max(500).optional() });
var ApprovalRejectSchema = z10.object({ note: z10.string().trim().min(3).max(500) });
var AuditEntrySchema = z10.object({
  seq: z10.string(),
  id: z10.string(),
  at: z10.string(),
  actor: StaffRef.nullable(),
  action: z10.string(),
  target_tenant_id: z10.string().nullable(),
  target_type: z10.string().nullable(),
  target_id: z10.string().nullable(),
  before: z10.unknown().nullable(),
  after: z10.unknown().nullable(),
  reason: z10.string().nullable(),
  correlation_id: z10.string().nullable(),
  result: z10.enum(["success", "failure"])
});
var AuditPageSchema = z10.object({
  data: z10.array(AuditEntrySchema),
  next_cursor: z10.string().nullable()
});
var AuditQuerySchema = z10.object({
  limit: z10.coerce.number().int().min(1).max(200).default(50),
  cursor: z10.string().regex(/^\d+$/).optional(),
  actor: z10.string().uuid().optional(),
  /** Matches the action key or its prefix, for example "catalogue." */
  action: z10.string().max(100).optional(),
  target_type: z10.string().max(60).optional(),
  target_id: z10.string().max(200).optional(),
  from: z10.string().datetime().optional(),
  to: z10.string().datetime().optional()
});
var ConsoleSearchSchema = z10.object({
  tenants: z10.array(
    z10.object({
      id: z10.string(),
      code: z10.string(),
      slug: z10.string(),
      display_name: z10.string(),
      status: z10.string()
    })
  ),
  pages: z10.array(z10.object({ path: z10.string(), label: z10.string() }))
});
var ChangeResultSchema = z10.union([
  z10.object({ status: z10.literal("done") }),
  z10.object({ status: z10.literal("pending"), approval_id: z10.string() })
]);

// src/parties.ts
import { z as z11 } from "zod";
var PARTY_KINDS = ["person", "organization"];
var PARTY_STATUSES = ["active", "inactive"];
var PARTY_ROLES = ["customer", "supplier"];
var ADDRESS_KINDS = ["billing", "shipping", "office", "home", "other"];
var DUPLICATE_REASONS = ["name", "email", "phone", "national_id"];
function optionalText(max) {
  return z11.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var optionalEmail = z11.string().trim().max(254).nullish().transform((v) => v ? v.toLowerCase() : null).pipe(z11.email({ error: "Enter a valid e-mail address" }).nullable());
var optionalPhone = optionalText(30).refine((v) => v === null || /^\+?[0-9 ()-]{5,30}$/.test(v), {
  message: "Enter a phone number with digits, spaces, dashes or a leading +"
});
var optionalCurrency = z11.string().trim().toUpperCase().nullish().transform((v) => v ? v : null).pipe(
  z11.string().regex(/^[A-Z]{3}$/, "Use a three-letter currency code, for example PKR").nullable()
);
function optionalDecimal(max) {
  return z11.union([z11.string().trim(), z11.number()]).nullish().transform((v) => v === null || v === void 0 || v === "" ? null : String(v)).refine((v) => v === null || /^\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) <= max, {
    message: `Enter a number from 0 to ${max}, with at most four decimals`
  });
}
function optionalCount(min, max) {
  return z11.number().int().min(min).max(max).nullish().transform((v) => v ?? null);
}
var Uuid = z11.uuid();
var optionalUuid = Uuid.nullish().transform((v) => v ?? null);
var PartyContactInputSchema = z11.object({
  /** Present for a contact person that already exists; new ones have none. */
  id: Uuid.optional(),
  name: z11.string().trim().min(1, "Enter the name").max(120),
  position: optionalText(80),
  email: optionalEmail,
  phone: optionalPhone,
  mobile: optionalPhone,
  is_primary: z11.boolean().default(false),
  notes: optionalText(500)
});
var PartyAddressInputSchema = z11.object({
  id: Uuid.optional(),
  kind: z11.enum(ADDRESS_KINDS),
  label: optionalText(60),
  line1: z11.string().trim().min(1, "Enter the street address").max(200),
  line2: optionalText(200),
  city: optionalText(80),
  region: optionalText(80),
  postal_code: optionalText(20),
  /** ISO 3166-1 alpha-2, for example PK. */
  country: z11.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use a two-letter country code, for example PK"),
  /** The address used for this kind unless a document says otherwise; one per kind. */
  is_default: z11.boolean().default(false)
});
var CustomerProfileInputSchema = z11.object({
  customer_group: optionalText(60),
  currency: optionalCurrency,
  payment_terms_days: optionalCount(0, 365),
  credit_limit: optionalDecimal(999999999999),
  credit_hold: z11.boolean().default(false),
  discount_pct: optionalDecimal(100),
  sales_rep_membership_id: optionalUuid,
  /** The customer's price list (sales.pricing); the company's default list when none. */
  price_list_id: optionalUuid
});
var SupplierProfileInputSchema = z11.object({
  supplier_group: optionalText(60),
  currency: optionalCurrency,
  payment_terms_days: optionalCount(0, 365),
  lead_time_days: optionalCount(0, 365),
  rating: optionalCount(1, 5),
  withholding_profile: optionalText(60),
  bank_name: optionalText(80),
  bank_account_title: optionalText(120),
  /**
   * Sensitive (Part 04 §4.9.4). Leave it out to keep the stored number (clients that only see
   * it masked never send it back); null removes it.
   */
  bank_account_number: z11.string().trim().max(34).regex(/^[A-Za-z0-9 -]*$/, "Use letters, digits, spaces or dashes").nullish().transform((v) => v === void 0 ? void 0 : v ? v.toUpperCase() : null)
});
var PartyFields = z11.object({
  kind: z11.enum(PARTY_KINDS),
  name: z11.string().trim().min(1, "Enter the name").max(200),
  /** The name in another language or script, for example Urdu. */
  other_name: optionalText(200),
  /** The company's own reference, for example C-0042, kept in capitals; unique in the company. */
  code: optionalText(30).refine((v) => v === null || /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(v), {
    message: "Use letters, digits, dots, dashes or slashes"
  }).transform((v) => v?.toUpperCase() ?? null),
  status: z11.enum(PARTY_STATUSES).default("active"),
  /**
   * CNIC or registration number, sensitive (Part 04 §4.9.4). Leave it out to keep the stored
   * number; null removes it.
   */
  national_id: z11.string().trim().max(40).regex(/^[A-Za-z0-9 -]*$/, "Use letters, digits, spaces or dashes").nullish().transform((v) => v === void 0 ? void 0 : v ? v.toUpperCase() : null),
  /** National Tax Number and Sales Tax Registration Number (Pakistan pack). */
  ntn: optionalText(30),
  strn: optionalText(30),
  email: optionalEmail,
  phone: optionalPhone,
  mobile: optionalPhone,
  whatsapp: optionalPhone,
  website: optionalText(200),
  tags: z11.array(z11.string().trim().min(1).max(40)).max(20).default([]).transform((tags) => [...new Set(tags)]),
  /** The account manager: a member of the company. */
  owner_membership_id: optionalUuid,
  notes: optionalText(4e3),
  contacts: z11.array(PartyContactInputSchema).max(50).default([]),
  addresses: z11.array(PartyAddressInputSchema).max(20).default([]),
  /** null: not a customer. */
  customer: CustomerProfileInputSchema.nullish().transform((v) => v ?? null),
  /** null: not a supplier. */
  supplier: SupplierProfileInputSchema.nullish().transform((v) => v ?? null)
});
function checkParty(party, ctx) {
  if (party.kind === "person" && party.contacts.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["contacts"],
      message: "Contact persons belong to organizations; a person is contacted directly"
    });
  }
  if (party.contacts.filter((c) => c.is_primary).length > 1) {
    ctx.addIssue({
      code: "custom",
      path: ["contacts"],
      message: "Only one contact person can be the primary contact"
    });
  }
  for (const kind of ADDRESS_KINDS) {
    if (party.addresses.filter((a) => a.kind === kind && a.is_default).length > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["addresses"],
        message: `Only one ${kind} address can be the default`
      });
    }
  }
  for (const list of ["contacts", "addresses"]) {
    const ids = party[list].map((row) => row.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", path: [list], message: "The same row is listed twice" });
    }
  }
}
var PartyInputSchema = PartyFields.superRefine(checkParty);
var PartyListQuerySchema = z11.object({
  q: z11.string().trim().max(100).optional(),
  role: z11.enum(PARTY_ROLES).optional(),
  kind: z11.enum(PARTY_KINDS).optional(),
  status: z11.enum(PARTY_STATUSES).optional(),
  /** true: only archived parties; otherwise archived ones are left out. */
  archived: z11.enum(["true", "false"]).optional().transform((v) => v === "true"),
  tag: z11.string().trim().min(1).max(40).optional(),
  limit: z11.coerce.number().int().min(1).max(200).default(50),
  cursor: z11.string().min(1).optional()
});
var PartyDuplicateQuerySchema = z11.object({
  name: optionalText(200),
  email: optionalText(254).transform((v) => v ? v.toLowerCase() : null),
  phones: z11.array(z11.string().trim().max(30)).max(10).default([]),
  national_id: optionalText(40),
  /** The record being edited, so it is not reported as its own duplicate. */
  exclude_id: optionalUuid
});
var PartyArchiveRequestSchema = z11.object({
  reason: optionalText(500)
});
var MemberRefSchema = z11.object({ id: z11.string(), name: z11.string() });
var SensitiveValueSchema = z11.object({
  value: z11.string(),
  masked: z11.boolean()
});
var PartyContactSchema = z11.object({
  id: z11.string(),
  name: z11.string(),
  position: z11.string().nullable(),
  email: z11.string().nullable(),
  phone: z11.string().nullable(),
  mobile: z11.string().nullable(),
  is_primary: z11.boolean(),
  notes: z11.string().nullable()
});
var PartyAddressSchema = z11.object({
  id: z11.string(),
  kind: z11.enum(ADDRESS_KINDS),
  label: z11.string().nullable(),
  line1: z11.string(),
  line2: z11.string().nullable(),
  city: z11.string().nullable(),
  region: z11.string().nullable(),
  postal_code: z11.string().nullable(),
  country: z11.string(),
  is_default: z11.boolean()
});
var CustomerProfileSchema = z11.object({
  customer_group: z11.string().nullable(),
  currency: z11.string().nullable(),
  payment_terms_days: z11.number().int().nullable(),
  credit_limit: z11.string().nullable(),
  credit_hold: z11.boolean(),
  discount_pct: z11.string().nullable(),
  sales_rep: MemberRefSchema.nullable(),
  price_list: z11.object({ id: z11.string(), code: z11.string(), name: z11.string() }).nullable()
});
var SupplierProfileSchema = z11.object({
  supplier_group: z11.string().nullable(),
  currency: z11.string().nullable(),
  payment_terms_days: z11.number().int().nullable(),
  lead_time_days: z11.number().int().nullable(),
  rating: z11.number().int().nullable(),
  withholding_profile: z11.string().nullable(),
  bank_name: z11.string().nullable(),
  bank_account_title: z11.string().nullable(),
  bank_account_number: SensitiveValueSchema.nullable()
});
var PartySummarySchema = z11.object({
  id: z11.string(),
  code: z11.string().nullable(),
  kind: z11.enum(PARTY_KINDS),
  name: z11.string(),
  other_name: z11.string().nullable(),
  status: z11.enum(PARTY_STATUSES),
  archived: z11.boolean(),
  roles: z11.array(z11.enum(PARTY_ROLES)),
  email: z11.string().nullable(),
  /** The first of phone, mobile and WhatsApp that is set. */
  phone: z11.string().nullable(),
  /** City of the default billing address, or of the first address. */
  city: z11.string().nullable(),
  tags: z11.array(z11.string()),
  owner: MemberRefSchema.nullable(),
  updated_at: z11.string()
});
var PartyPageSchema = pageSchema(PartySummarySchema);
var PartyDetailSchema = z11.object({
  id: z11.string(),
  code: z11.string().nullable(),
  kind: z11.enum(PARTY_KINDS),
  name: z11.string(),
  other_name: z11.string().nullable(),
  status: z11.enum(PARTY_STATUSES),
  archived_at: z11.string().nullable(),
  national_id: SensitiveValueSchema.nullable(),
  ntn: z11.string().nullable(),
  strn: z11.string().nullable(),
  email: z11.string().nullable(),
  phone: z11.string().nullable(),
  mobile: z11.string().nullable(),
  whatsapp: z11.string().nullable(),
  website: z11.string().nullable(),
  tags: z11.array(z11.string()),
  owner: MemberRefSchema.nullable(),
  notes: z11.string().nullable(),
  roles: z11.array(z11.enum(PARTY_ROLES)),
  contacts: z11.array(PartyContactSchema),
  addresses: z11.array(PartyAddressSchema),
  customer: CustomerProfileSchema.nullable(),
  supplier: SupplierProfileSchema.nullable(),
  created_at: z11.string(),
  created_by: MemberRefSchema.nullable(),
  updated_at: z11.string(),
  updated_by: MemberRefSchema.nullable(),
  version: z11.number().int()
});
var PartyDuplicatesSchema = z11.object({
  data: z11.array(PartySummarySchema.extend({ reasons: z11.array(z11.enum(DUPLICATE_REASONS)).min(1) }))
});
var PartyActivitySchema = z11.object({
  data: z11.array(
    z11.object({
      id: z11.string(),
      at: z11.string(),
      action: z11.enum(["created", "updated", "archived", "restored"]),
      actor: MemberRefSchema.nullable(),
      /** Top-level fields whose value changed; sensitive ones are named, never shown. */
      fields: z11.array(z11.string()),
      reason: z11.string().nullable()
    })
  )
});
var PartyMembersSchema = z11.object({ data: z11.array(MemberRefSchema) });
function maskSensitive(value, keep = 4) {
  const positions = [...value].flatMap((ch, i) => /[A-Za-z0-9]/.test(ch) ? [i] : []);
  const shown = new Set(positions.slice(-keep));
  return [...value].map((ch, i) => /[A-Za-z0-9]/.test(ch) && !shown.has(i) ? "\u2022" : ch).join("");
}

// src/budgets.ts
import { z as z12 } from "zod";
var Uuid2 = z12.uuid();
var optionalUuid2 = Uuid2.nullish().transform((v) => v ?? null);
function optionalText2(max) {
  return z12.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var CodeSchema = z12.string().trim().min(1, "Enter a code").max(20).regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/, "Use letters, digits, dots, dashes or slashes").transform((v) => v.toUpperCase());
var NameSchema = z12.string().trim().min(1, "Enter the name").max(120);
var FiscalYearSchema = z12.coerce.number().int().min(2e3, "Use a year from 2000").max(2100, "Use a year up to 2100");
function fiscalYearLabel(year) {
  return `${year}-${String((year + 1) % 100).padStart(2, "0")}`;
}
var AmountSchema = z12.union([z12.string().trim(), z12.number()]).transform((v) => String(v)).refine((v) => /^\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) > 0, {
  message: "Enter an amount above 0, with at most four decimals"
});
var RefSchema = z12.object({ id: z12.string(), code: z12.string(), name: z12.string() });
var MemberRefSchema2 = z12.object({ id: z12.string(), name: z12.string() });
var MasterListQuerySchema = z12.object({
  q: z12.string().trim().max(100).optional(),
  archived: z12.enum(["true", "false"]).optional().transform((v) => v === "true")
});
var MasterArchiveSchema = z12.object({ archived: z12.boolean() });
var DepartmentInputSchema = z12.object({
  code: CodeSchema,
  name: NameSchema,
  parent_id: optionalUuid2,
  /** The head of the department: an active member, who submits its budget proposals. */
  head_membership_id: optionalUuid2
});
var DepartmentSchema = z12.object({
  id: z12.string(),
  code: z12.string(),
  name: z12.string(),
  parent: RefSchema.nullable(),
  head: MemberRefSchema2.nullable(),
  archived_at: z12.string().nullable(),
  updated_at: z12.string(),
  version: z12.number().int()
});
var DepartmentsSchema = z12.object({ data: z12.array(DepartmentSchema) });
var MemberChoicesSchema = z12.object({ data: z12.array(MemberRefSchema2) });
var CostCentreInputSchema = z12.object({
  code: CodeSchema,
  name: NameSchema,
  department_id: optionalUuid2
});
var CostCentreSchema = z12.object({
  id: z12.string(),
  code: z12.string(),
  name: z12.string(),
  department: RefSchema.nullable(),
  archived_at: z12.string().nullable(),
  updated_at: z12.string(),
  version: z12.number().int()
});
var CostCentresSchema = z12.object({ data: z12.array(CostCentreSchema) });
var BUDGET_HEAD_KINDS = ["expense", "income", "capital"];
var BudgetHeadInputSchema = z12.object({
  code: CodeSchema,
  name: NameSchema,
  kind: z12.enum(BUDGET_HEAD_KINDS),
  description: optionalText2(500)
});
var BudgetHeadSchema = z12.object({
  id: z12.string(),
  code: z12.string(),
  name: z12.string(),
  kind: z12.enum(BUDGET_HEAD_KINDS),
  description: z12.string().nullable(),
  archived_at: z12.string().nullable(),
  updated_at: z12.string(),
  version: z12.number().int()
});
var BudgetHeadsSchema = z12.object({ data: z12.array(BudgetHeadSchema) });
var PROPOSAL_STATUSES = ["draft", "submitted", "approved", "returned"];
var BudgetProposalLineInputSchema = z12.object({
  id: Uuid2.optional(),
  budget_head_id: Uuid2,
  cost_centre_id: optionalUuid2,
  amount: AmountSchema,
  justification: optionalText2(500)
});
var BudgetProposalInputSchema = z12.object({
  fiscal_year: FiscalYearSchema,
  department_id: Uuid2,
  title: optionalText2(120),
  notes: optionalText2(2e3),
  lines: z12.array(BudgetProposalLineInputSchema).max(200).default([])
}).superRefine((p, ctx) => {
  const ids = p.lines.map((l) => l.id).filter(Boolean);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({ code: "custom", path: ["lines"], message: "The same line is listed twice" });
  }
});
var DecisionRequestSchema = z12.object({ remark: optionalText2(1e3) });
var BudgetProposalListQuerySchema = z12.object({
  fiscal_year: FiscalYearSchema.optional(),
  department_id: Uuid2.optional(),
  status: z12.enum(PROPOSAL_STATUSES).optional()
});
var HeadRefSchema = RefSchema.extend({ kind: z12.enum(BUDGET_HEAD_KINDS) });
var BudgetProposalSummarySchema = z12.object({
  id: z12.string(),
  fiscal_year: z12.number().int(),
  fiscal_year_label: z12.string(),
  department: RefSchema,
  title: z12.string().nullable(),
  status: z12.enum(PROPOSAL_STATUSES),
  total: z12.string(),
  lines: z12.number().int(),
  submitted_at: z12.string().nullable(),
  updated_at: z12.string()
});
var BudgetProposalsSchema = z12.object({ data: z12.array(BudgetProposalSummarySchema) });
var BudgetProposalSchema = BudgetProposalSummarySchema.extend({
  notes: z12.string().nullable(),
  lines_detail: z12.array(
    z12.object({
      id: z12.string(),
      budget_head: HeadRefSchema,
      cost_centre: RefSchema.nullable(),
      amount: z12.string(),
      justification: z12.string().nullable()
    })
  ),
  department_head: MemberRefSchema2.nullable(),
  submitted_by: MemberRefSchema2.nullable(),
  decided_at: z12.string().nullable(),
  decided_by: MemberRefSchema2.nullable(),
  decision_remark: z12.string().nullable(),
  /** True once the year's annual budget is submitted or approved: nothing can change. */
  locked: z12.boolean(),
  created_at: z12.string(),
  created_by: MemberRefSchema2.nullable(),
  version: z12.number().int()
});
var ANNUAL_STATUSES = ["draft", "submitted", "approved"];
var AnnualBudgetCreateSchema = z12.object({
  fiscal_year: FiscalYearSchema,
  title: optionalText2(120),
  notes: optionalText2(2e3)
});
var AnnualBudgetSummarySchema = z12.object({
  id: z12.string(),
  fiscal_year: z12.number().int(),
  fiscal_year_label: z12.string(),
  title: z12.string().nullable(),
  status: z12.enum(ANNUAL_STATUSES),
  total: z12.string(),
  approved_at: z12.string().nullable(),
  updated_at: z12.string()
});
var AnnualBudgetsSchema = z12.object({ data: z12.array(AnnualBudgetSummarySchema) });
var AnnualBudgetSchema = AnnualBudgetSummarySchema.extend({
  notes: z12.string().nullable(),
  /** Approved proposals included, one per department. */
  departments: z12.array(
    z12.object({ department: RefSchema, proposal_id: z12.string(), total: z12.string() })
  ),
  heads: z12.array(z12.object({ budget_head: HeadRefSchema, total: z12.string() })),
  /** Proposals of the year that are not approved, so not included. */
  not_included: z12.array(
    z12.object({
      department: RefSchema,
      proposal_id: z12.string(),
      status: z12.enum(PROPOSAL_STATUSES),
      total: z12.string()
    })
  ),
  submitted_at: z12.string().nullable(),
  submitted_by: MemberRefSchema2.nullable(),
  approved_by: MemberRefSchema2.nullable(),
  remark: z12.string().nullable(),
  version: z12.number().int()
});

// src/budget-scenarios.ts
import { z as z13 } from "zod";
var Uuid3 = z13.uuid();
var optionalUuid3 = Uuid3.nullish().transform((v) => v ?? null);
var NameSchema2 = z13.string().trim().min(1, "Enter the name").max(120);
function optionalText3(max) {
  return z13.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var FISCAL_MONTHS = [
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun"
];
var SCALE = 10000n;
var DECIMAL = /^\d{1,15}(\.\d{1,4})?$/;
function units(text2) {
  const [whole = "0", fraction = ""] = text2.trim().split(".");
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(4, "0").slice(0, 4) || "0");
}
function text(value) {
  const whole = value / SCALE;
  const fraction = (value % SCALE).toString().padStart(4, "0").replace(/0{1,2}$/, "");
  return `${whole}.${fraction.length >= 2 ? fraction : fraction.padEnd(2, "0")}`;
}
function sumDecimals(values) {
  return text(values.reduce((total, v) => total + units(v), 0n));
}
function percentOf(value, percent) {
  const product = units(value) * units(percent);
  return text((product + 50n * SCALE) / (100n * SCALE));
}
function spreadOverMonths(amount, ratios) {
  const total = units(amount);
  const cumulative = [];
  if (ratios) {
    let running = 0n;
    for (const r of ratios) cumulative.push(running += units(r));
  }
  const cent = 100n;
  const upTo = (i) => {
    if (i === 11) return total;
    const share = ratios ? total * cumulative[i] / 1000000n : total * BigInt(i + 1) / 12n;
    return share / cent * cent;
  };
  const months = [];
  let previous = 0n;
  for (let i = 0; i < 12; i++) {
    const current = upTo(i);
    months.push(text(current - previous));
    previous = current;
  }
  return months;
}
var PercentSchema = z13.union([z13.string().trim(), z13.number()]).transform((v) => String(v)).refine((v) => DECIMAL.test(v) && units(v) <= 100n * SCALE, {
  message: "Enter a percentage from 0 to 100, with at most four decimals"
});
var DistributionMethodInputSchema = z13.object({
  code: CodeSchema,
  name: NameSchema2,
  description: optionalText3(500),
  /** Twelve percentages in fiscal order (July to June) that add up to exactly 100. */
  ratios: z13.array(PercentSchema).length(12, "Give a percentage for each of the 12 months")
}).superRefine((m, ctx) => {
  if (m.ratios.length !== 12 || !m.ratios.every((r) => DECIMAL.test(r))) return;
  const total = sumDecimals(m.ratios);
  if (units(total) !== 100n * SCALE) {
    ctx.addIssue({
      code: "custom",
      path: ["ratios"],
      message: `The months add up to ${total}%; they must add up to 100%`
    });
  }
});
var DistributionMethodSchema = z13.object({
  id: z13.string(),
  code: z13.string(),
  name: z13.string(),
  description: z13.string().nullable(),
  ratios: z13.array(z13.string()),
  /** Scenario lines spread by this method. */
  used_by: z13.number().int(),
  archived_at: z13.string().nullable(),
  updated_at: z13.string(),
  version: z13.number().int()
});
var DistributionMethodsSchema = z13.object({ data: z13.array(DistributionMethodSchema) });
var RefSchema2 = z13.object({ id: z13.string(), code: z13.string(), name: z13.string() });
var HeadRefSchema2 = RefSchema2.extend({ kind: z13.enum(BUDGET_HEAD_KINDS) });
var MemberRefSchema3 = z13.object({ id: z13.string(), name: z13.string() });
var BudgetScenarioInputSchema = z13.object({
  code: CodeSchema,
  name: NameSchema2,
  fiscal_year: FiscalYearSchema,
  notes: optionalText3(2e3)
});
var BudgetScenarioCopySchema = z13.object({
  code: CodeSchema,
  name: NameSchema2,
  fiscal_year: FiscalYearSchema,
  ratio: z13.union([z13.string().trim(), z13.number()]).transform((v) => String(v)).refine((v) => DECIMAL.test(v) && units(v) > 0n && units(v) <= 1000n * SCALE, {
    message: "Enter a percentage above 0 and up to 1000"
  }).default("100")
});
var LoadAnnualBudgetSchema = z13.object({ distribution_method_id: optionalUuid3 });
var BudgetScenarioListQuerySchema = z13.object({
  fiscal_year: FiscalYearSchema.optional(),
  archived: z13.enum(["true", "false"]).optional().transform((v) => v === "true")
});
var AmountSchema2 = z13.union([z13.string().trim(), z13.number()]).transform((v) => String(v)).refine((v) => DECIMAL.test(v) && units(v) > 0n, {
  message: "Enter an amount above 0, with at most four decimals"
});
var BudgetScenarioLineInputSchema = z13.object({
  budget_head_id: Uuid3,
  department_id: optionalUuid3,
  cost_centre_id: optionalUuid3,
  distribution_method_id: optionalUuid3,
  amount: AmountSchema2,
  notes: optionalText3(500)
});
var BudgetScenarioLinesInputSchema = z13.object({ lines: z13.array(BudgetScenarioLineInputSchema).max(2e3) }).superRefine((input, ctx) => {
  const seen = /* @__PURE__ */ new Set();
  input.lines.forEach((l, i) => {
    const key = `${l.budget_head_id}|${l.department_id ?? ""}|${l.cost_centre_id ?? ""}`;
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "budget_head_id"],
        message: "This budget head already has a line for the same department and cost centre"
      });
    }
    seen.add(key);
  });
});
var BudgetScenarioSummarySchema = z13.object({
  id: z13.string(),
  code: z13.string(),
  name: z13.string(),
  fiscal_year: z13.number().int(),
  fiscal_year_label: z13.string(),
  /** The scenario the year's budget is: one per fiscal year. */
  is_main: z13.boolean(),
  based_on: RefSchema2.nullable(),
  ratio: z13.string(),
  total: z13.string(),
  lines: z13.number().int(),
  archived_at: z13.string().nullable(),
  updated_at: z13.string(),
  version: z13.number().int()
});
var BudgetScenariosSchema = z13.object({ data: z13.array(BudgetScenarioSummarySchema) });
var BudgetScenarioLineSchema = z13.object({
  id: z13.string(),
  budget_head: HeadRefSchema2,
  department: RefSchema2.nullable(),
  cost_centre: RefSchema2.nullable(),
  /** Null: spread equally. */
  distribution_method: RefSchema2.nullable(),
  amount: z13.string(),
  /** Twelve amounts in fiscal order (FISCAL_MONTHS) that add up to amount. */
  months: z13.array(z13.string()),
  notes: z13.string().nullable()
});
var BudgetScenarioSchema = BudgetScenarioSummarySchema.extend({
  notes: z13.string().nullable(),
  /** Totals per month across all lines. */
  months: z13.array(z13.string()),
  budget_lines: z13.array(BudgetScenarioLineSchema),
  /** The fiscal year's annual budget, if there is one, to compare with or load from. */
  annual_budget: z13.object({ id: z13.string(), status: z13.string(), total: z13.string() }).nullable(),
  created_at: z13.string(),
  created_by: MemberRefSchema3.nullable()
});

// src/inventory.ts
import { z as z14 } from "zod";
var Uuid4 = z14.uuid();
var optionalUuid4 = Uuid4.nullish().transform((v) => v ?? null);
var NameSchema3 = z14.string().trim().min(1, "Enter the name").max(120);
function optionalText4(max) {
  return z14.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
function decimal(options) {
  return z14.union([z14.string().trim(), z14.number()]).transform((v) => String(v)).refine((v) => /^\d{1,15}(\.\d{1,4})?$/.test(v) && (!options.positive || Number(v) > 0), {
    message: options.positive ? "Enter a number above 0, with at most four decimals" : "Enter a number from 0, with at most four decimals"
  });
}
var ITEM_TYPES = ["stock", "ingredient", "finished", "consumable", "service"];
var ITEM_STATUSES = ["active", "inactive"];
var WAREHOUSE_TYPES = ["warehouse", "store", "kitchen", "shop"];
var STOCK_MOVE_KINDS = [
  "receipt",
  "issue",
  "transfer_out",
  "transfer_in",
  "adjustment",
  "count"
];
var UnitInputSchema = z14.object({
  code: CodeSchema,
  name: NameSchema3,
  /** Decimal places a quantity may have: 0 for pieces, 3 for kilograms. */
  decimals: z14.number().int().min(0).max(4).default(0)
});
var UnitSchema = z14.object({
  id: z14.string(),
  code: z14.string(),
  name: z14.string(),
  decimals: z14.number().int(),
  archived_at: z14.string().nullable(),
  version: z14.number().int()
});
var UnitsSchema = z14.object({ data: z14.array(UnitSchema) });
var ItemCategoryInputSchema = z14.object({
  code: CodeSchema,
  name: NameSchema3,
  parent_id: optionalUuid4
});
var RefSchema3 = z14.object({ id: z14.string(), code: z14.string(), name: z14.string() });
var ItemCategorySchema = z14.object({
  id: z14.string(),
  code: z14.string(),
  name: z14.string(),
  parent: RefSchema3.nullable(),
  archived_at: z14.string().nullable(),
  version: z14.number().int()
});
var ItemCategoriesSchema = z14.object({ data: z14.array(ItemCategorySchema) });
var optionalDecimal2 = decimal({ positive: false }).nullish().transform((v) => v ?? null);
var FactorSchema = z14.union([z14.string().trim(), z14.number()]).transform((v) => String(v)).refine((v) => /^\d{1,12}(\.\d{1,6})?$/.test(v) && Number(v) > 0, {
  message: "Enter how many base units it holds (above 0, at most six decimals)"
});
var BarcodeSchema = z14.string().trim().min(1, "Enter the barcode").max(64).regex(/^[\x21-\x7E]+$/, "Use letters, digits and symbols without spaces");
var ItemInputSchema = z14.object({
  code: CodeSchema,
  name: z14.string().trim().min(1, "Enter the name").max(200),
  /** Name in another language (Urdu), for labels and receipts. */
  other_name: optionalText4(200),
  type: z14.enum(ITEM_TYPES),
  status: z14.enum(ITEM_STATUSES).default("active"),
  category_id: optionalUuid4,
  /** The base unit: stock is kept and valued in it. */
  unit_id: Uuid4,
  manufacturer: optionalText4(120),
  description: optionalText4(1e3),
  /** Purchasing data: the unit bought in, the usual supplier and price per base unit. */
  purchase_unit_id: optionalUuid4,
  preferred_supplier_id: optionalUuid4,
  purchase_price: optionalDecimal2,
  /** Sales data: the unit sold in and the price per base unit. */
  sales_unit_id: optionalUuid4,
  sales_price: optionalDecimal2,
  weight_kg: optionalDecimal2,
  /** Stock on hand below this in a warehouse without its own reorder point asks for reordering. */
  reorder_level: optionalDecimal2,
  /** Other units the item is counted in, as base units each. */
  units: z14.array(z14.object({ unit_id: Uuid4, factor: FactorSchema })).max(20).default([]),
  barcodes: z14.array(z14.object({ barcode: BarcodeSchema, unit_id: optionalUuid4 })).max(50).default([]),
  /** Stock levels per warehouse (inventory.reorder). */
  warehouses: z14.array(
    z14.object({
      warehouse_id: Uuid4,
      min_qty: optionalDecimal2,
      max_qty: optionalDecimal2,
      reorder_point: optionalDecimal2
    })
  ).max(200).default([])
}).superRefine((item, ctx) => {
  const once = (list, key, field, message) => {
    const seen = /* @__PURE__ */ new Set();
    list.forEach((x, i) => {
      if (seen.has(key(x))) ctx.addIssue({ code: "custom", path: [field, i], message });
      seen.add(key(x));
    });
  };
  once(item.units, (u) => u.unit_id, "units", "This unit is listed twice");
  once(item.barcodes, (b) => b.barcode, "barcodes", "This barcode is listed twice");
  once(item.warehouses, (w) => w.warehouse_id, "warehouses", "This warehouse is listed twice");
  item.units.forEach((u, i) => {
    if (u.unit_id === item.unit_id) {
      ctx.addIssue({
        code: "custom",
        path: ["units", i, "unit_id"],
        message: "The base unit needs no conversion"
      });
    }
  });
  item.warehouses.forEach((w, i) => {
    if (w.min_qty !== null && w.max_qty !== null && Number(w.max_qty) < Number(w.min_qty)) {
      ctx.addIssue({
        code: "custom",
        path: ["warehouses", i, "max_qty"],
        message: "The maximum cannot be below the minimum"
      });
    }
  });
});
var PartyRefSchema = z14.object({ id: z14.string(), name: z14.string() });
var ItemSchema = z14.object({
  id: z14.string(),
  code: z14.string(),
  name: z14.string(),
  other_name: z14.string().nullable(),
  type: z14.enum(ITEM_TYPES),
  status: z14.enum(ITEM_STATUSES),
  category: RefSchema3.nullable(),
  unit: RefSchema3,
  manufacturer: z14.string().nullable(),
  barcodes: z14.array(z14.object({ barcode: z14.string(), unit: RefSchema3.nullable() })),
  description: z14.string().nullable(),
  /** Left out without inventory.costs.view. */
  purchase_price: z14.string().nullable(),
  sales_price: z14.string().nullable(),
  reorder_level: z14.string().nullable(),
  /** Across all warehouses. */
  on_hand: z14.string(),
  archived_at: z14.string().nullable(),
  updated_at: z14.string(),
  version: z14.number().int()
});
var ItemDetailSchema = ItemSchema.extend({
  purchase_unit: RefSchema3.nullable(),
  sales_unit: RefSchema3.nullable(),
  preferred_supplier: PartyRefSchema.nullable(),
  weight_kg: z14.string().nullable(),
  units: z14.array(z14.object({ unit: RefSchema3, factor: z14.string() })),
  warehouses: z14.array(
    z14.object({
      warehouse: RefSchema3,
      on_hand: z14.string(),
      /** Left out without inventory.costs.view. */
      average_cost: z14.string().nullable(),
      min_qty: z14.string().nullable(),
      max_qty: z14.string().nullable(),
      reorder_point: z14.string().nullable()
    })
  ),
  alternatives: z14.number().int(),
  created_at: z14.string()
});
var ItemPageSchema = z14.object({
  data: z14.array(ItemSchema),
  next_cursor: z14.string().nullable()
});
var ItemListQuerySchema = z14.object({
  /** Code, name, other name or barcode. */
  q: z14.string().trim().max(100).optional(),
  type: z14.enum(ITEM_TYPES).optional(),
  status: z14.enum(ITEM_STATUSES).optional(),
  category_id: Uuid4.optional(),
  archived: z14.enum(["true", "false"]).optional().transform((v) => v === "true"),
  limit: z14.coerce.number().int().min(1).max(200).default(50),
  cursor: z14.string().min(1).optional()
});
var WarehouseInputSchema = z14.object({
  code: CodeSchema,
  name: NameSchema3,
  type: z14.enum(WAREHOUSE_TYPES).default("warehouse"),
  branch_id: optionalUuid4
});
var WarehouseSchema = z14.object({
  id: z14.string(),
  code: z14.string(),
  name: z14.string(),
  type: z14.enum(WAREHOUSE_TYPES),
  branch: RefSchema3.nullable(),
  archived_at: z14.string().nullable(),
  version: z14.number().int()
});
var WarehousesSchema = z14.object({ data: z14.array(WarehouseSchema) });
var StockReceiptSchema = z14.object({
  warehouse_id: Uuid4,
  reference: optionalText4(60),
  note: optionalText4(500),
  lines: z14.array(
    z14.object({
      item_id: Uuid4,
      /** A unit of the item other than its base unit; quantity and cost are then per that unit. */
      unit_id: optionalUuid4,
      quantity: decimal({ positive: true }),
      unit_cost: decimal({ positive: false })
    })
  ).min(1, "Add at least one line").max(200)
});
var StockIssueSchema = z14.object({
  warehouse_id: Uuid4,
  reference: optionalText4(60),
  note: optionalText4(500),
  lines: z14.array(
    z14.object({ item_id: Uuid4, unit_id: optionalUuid4, quantity: decimal({ positive: true }) })
  ).min(1, "Add at least one line").max(200)
});
var StockMoveSchema = z14.object({
  id: z14.string(),
  document_id: z14.string(),
  /** The stock document's number: GR-000001, TR-000004 … */
  document_number: z14.string(),
  moved_at: z14.string(),
  kind: z14.enum(STOCK_MOVE_KINDS),
  item: RefSchema3,
  warehouse: RefSchema3,
  /** Positive for receipts, negative for issues. */
  quantity: z14.string(),
  /** Left out without inventory.costs.view. */
  unit_cost: z14.string().nullable(),
  reference: z14.string().nullable(),
  note: z14.string().nullable(),
  by: z14.object({ id: z14.string(), name: z14.string() }).nullable()
});
var StockMovesSchema = z14.object({ data: z14.array(StockMoveSchema) });
var StockPostedSchema = z14.object({
  document_id: z14.string(),
  number: z14.string(),
  moves: z14.array(StockMoveSchema)
});
var StockQuerySchema = z14.object({
  warehouse_id: Uuid4.optional(),
  item_id: Uuid4.optional()
});
var StockBalanceSchema = z14.object({
  item: RefSchema3,
  warehouse: RefSchema3,
  unit: RefSchema3,
  quantity: z14.string(),
  /** Left out without inventory.costs.view. */
  average_cost: z14.string().nullable(),
  value: z14.string().nullable(),
  below_reorder_level: z14.boolean()
});
var StockBalancesSchema = z14.object({ data: z14.array(StockBalanceSchema) });
var BarcodeLookupSchema = z14.object({
  item: ItemSchema,
  /** The unit printed on the pack, or the base unit. */
  unit: RefSchema3,
  /** Base units in one of `unit`. */
  factor: z14.string()
});
var AlternativeItemsInputSchema = z14.object({
  alternatives: z14.array(
    z14.object({
      item_id: Uuid4,
      /** How well it stands in, in percent. */
      match_pct: z14.number().int().min(1).max(100).default(100),
      remarks: optionalText4(254)
    })
  ).max(50)
}).superRefine((input, ctx) => {
  const seen = /* @__PURE__ */ new Set();
  input.alternatives.forEach((a, i) => {
    if (seen.has(a.item_id)) {
      ctx.addIssue({
        code: "custom",
        path: ["alternatives", i, "item_id"],
        message: "This item is listed twice"
      });
    }
    seen.add(a.item_id);
  });
});
var AlternativeItemsSchema = z14.object({
  item: RefSchema3,
  alternatives: z14.array(
    z14.object({
      item: RefSchema3,
      status: z14.enum(ITEM_STATUSES),
      on_hand: z14.string(),
      match_pct: z14.number().int(),
      remarks: z14.string().nullable()
    })
  )
});
var CatalogNumberQuerySchema = z14.object({
  supplier_id: Uuid4.optional(),
  item_id: Uuid4.optional(),
  q: z14.string().trim().max(100).optional()
});
var SupplierCatalogInputSchema = z14.object({
  items: z14.array(
    z14.object({
      item_id: Uuid4,
      catalog_number: z14.string().trim().min(1, "Enter the supplier's number").max(60),
      description: optionalText4(254)
    })
  ).max(2e3)
}).superRefine((input, ctx) => {
  const items = /* @__PURE__ */ new Set();
  const numbers = /* @__PURE__ */ new Set();
  input.items.forEach((x, i) => {
    if (items.has(x.item_id)) {
      ctx.addIssue({
        code: "custom",
        path: ["items", i, "item_id"],
        message: "This item is listed twice"
      });
    }
    if (numbers.has(x.catalog_number.toUpperCase())) {
      ctx.addIssue({
        code: "custom",
        path: ["items", i, "catalog_number"],
        message: "This number is listed twice"
      });
    }
    items.add(x.item_id);
    numbers.add(x.catalog_number.toUpperCase());
  });
});
var CatalogNumberSchema = z14.object({
  id: z14.string(),
  supplier: PartyRefSchema,
  item: RefSchema3,
  catalog_number: z14.string(),
  description: z14.string().nullable()
});
var CatalogNumbersSchema = z14.object({ data: z14.array(CatalogNumberSchema) });
var ReorderQuerySchema = z14.object({ warehouse_id: Uuid4.optional() });
var ReorderSuggestionSchema = z14.object({
  item: RefSchema3,
  warehouse: RefSchema3,
  unit: RefSchema3,
  on_hand: z14.string(),
  reorder_point: z14.string(),
  min_qty: z14.string().nullable(),
  max_qty: z14.string().nullable(),
  suggested_quantity: z14.string(),
  preferred_supplier: PartyRefSchema.nullable()
});
var ReorderSuggestionsSchema = z14.object({ data: z14.array(ReorderSuggestionSchema) });

// src/inventory-transactions.ts
import { z as z15 } from "zod";
var Uuid5 = z15.uuid();
var optionalUuid5 = Uuid5.nullish().transform((v) => v ?? null);
var RefSchema4 = z15.object({ id: z15.string(), code: z15.string(), name: z15.string() });
var MemberRefSchema4 = z15.object({ id: z15.string(), name: z15.string() });
function optionalText5(max) {
  return z15.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var DECIMAL2 = /^\d{1,15}(\.\d{1,4})?$/;
var QuantitySchema = z15.union([z15.string().trim(), z15.number()]).transform((v) => String(v)).refine((v) => DECIMAL2.test(v) && Number(v) > 0, {
  message: "Enter a quantity above 0, with at most four decimals"
});
var CountedSchema = z15.union([z15.string().trim(), z15.number()]).transform((v) => String(v)).refine((v) => DECIMAL2.test(v), {
  message: "Enter a quantity from 0, with at most four decimals"
});
var SignedQuantitySchema = z15.union([z15.string().trim(), z15.number()]).transform((v) => String(v)).refine((v) => /^-?\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) !== 0, {
  message: "Enter a quantity other than 0: positive adds stock, negative takes it away"
});
var CostSchema = z15.union([z15.string().trim(), z15.number()]).transform((v) => String(v)).refine((v) => DECIMAL2.test(v), {
  message: "Enter a cost from 0, with at most four decimals"
});
var STOCK_DOCUMENT_KINDS = [
  "receipt",
  "issue",
  "transfer",
  "adjustment",
  "count"
];
var STOCK_DOCUMENT_PREFIX = {
  receipt: "GR",
  issue: "GI",
  transfer: "TR",
  adjustment: "ADJ",
  count: "CNT"
};
var STOCK_DOCUMENT_STATUSES = [
  "draft",
  "submitted",
  "approved",
  "dispatched",
  "received",
  "counting",
  "counted",
  "posted",
  "cancelled"
];
var ADJUSTMENT_REASONS = [
  "wastage",
  "damage",
  "expiry",
  "theft",
  "found",
  "correction",
  "other"
];
var LOSS_REASONS = ["wastage", "damage", "expiry", "theft"];
var TransferInputSchema = z15.object({
  from_warehouse_id: Uuid5,
  to_warehouse_id: Uuid5,
  reference: optionalText5(60),
  note: optionalText5(500),
  lines: z15.array(
    z15.object({
      item_id: Uuid5,
      /** A unit of the item; its base unit when left out. */
      unit_id: optionalUuid5,
      quantity: QuantitySchema,
      note: optionalText5(254)
    })
  ).min(1, "Add at least one line").max(500)
}).refine((t) => t.from_warehouse_id !== t.to_warehouse_id, {
  path: ["to_warehouse_id"],
  message: "Choose a different warehouse to transfer to"
});
var TransferReceiptSchema = z15.object({
  lines: z15.array(z15.object({ line_id: Uuid5, received_quantity: CountedSchema })).max(500).default([]),
  note: optionalText5(500)
});
var AdjustmentInputSchema = z15.object({
  warehouse_id: Uuid5,
  reason: z15.enum(ADJUSTMENT_REASONS),
  reference: optionalText5(60),
  note: optionalText5(500),
  lines: z15.array(
    z15.object({
      item_id: Uuid5,
      unit_id: optionalUuid5,
      /** + adds stock, − takes it away. */
      quantity: SignedQuantitySchema,
      /** Cost per entered unit of stock added; the average cost when left out. */
      unit_cost: CostSchema.nullish().transform((v) => v ?? null),
      note: optionalText5(254)
    })
  ).min(1, "Add at least one line").max(500)
}).superRefine((a, ctx) => {
  a.lines.forEach((l, i) => {
    const adds = !l.quantity.startsWith("-");
    if (LOSS_REASONS.includes(a.reason) && adds) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "quantity"],
        message: "A loss takes stock away: enter a negative quantity"
      });
    }
    if (a.reason === "found" && !adds) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "quantity"],
        message: "Found stock is added: enter a positive quantity"
      });
    }
    if (!adds && l.unit_cost !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "unit_cost"],
        message: "Stock taken away goes at its average cost; leave the cost empty"
      });
    }
  });
});
var StockDecisionSchema = z15.object({ remark: optionalText5(1e3) });
var COUNT_SCOPES = ["full", "partial"];
var CountInputSchema = z15.object({
  warehouse_id: Uuid5,
  /** full: every stock item in the warehouse; partial: the items or category given. */
  scope: z15.enum(COUNT_SCOPES),
  item_ids: z15.array(Uuid5).max(2e3).default([]),
  category_id: optionalUuid5,
  /** Counters do not see what the system expects; reviewers do. */
  blind: z15.boolean().default(true),
  reference: optionalText5(60),
  note: optionalText5(500)
}).refine((c) => c.scope === "full" || c.item_ids.length > 0 || c.category_id !== null, {
  path: ["item_ids"],
  message: "Choose the items or a category to count"
});
var CountEntriesSchema = z15.object({
  lines: z15.array(z15.object({ item_id: Uuid5, counted_quantity: CountedSchema.nullable() })).min(1).max(2e3)
});
var StockDocumentQuerySchema = z15.object({
  kind: z15.enum(STOCK_DOCUMENT_KINDS).optional(),
  status: z15.enum(STOCK_DOCUMENT_STATUSES).optional(),
  warehouse_id: Uuid5.optional(),
  q: z15.string().trim().max(60).optional()
});
var StockDocumentSummarySchema = z15.object({
  id: z15.string(),
  number: z15.string(),
  kind: z15.enum(STOCK_DOCUMENT_KINDS),
  status: z15.enum(STOCK_DOCUMENT_STATUSES),
  warehouse: RefSchema4,
  /** Transfers: where the stock goes. */
  to_warehouse: RefSchema4.nullable(),
  reason: z15.enum(ADJUSTMENT_REASONS).nullable(),
  reference: z15.string().nullable(),
  lines: z15.number().int(),
  /** Value at cost; left out without inventory.costs.view. */
  value: z15.string().nullable(),
  created_at: z15.string(),
  posted_at: z15.string().nullable(),
  version: z15.number().int()
});
var StockDocumentsSchema = z15.object({ data: z15.array(StockDocumentSummarySchema) });
var StockDocumentLineSchema = z15.object({
  id: z15.string(),
  item: RefSchema4,
  /** The unit the quantity was entered in. */
  unit: RefSchema4,
  /** Base units in one of `unit`. */
  factor: z15.string(),
  base_unit: RefSchema4,
  /** As entered; adjustments carry a sign. */
  quantity: z15.string(),
  /** In base units. */
  base_quantity: z15.string(),
  /** Per base unit; left out without inventory.costs.view. */
  unit_cost: z15.string().nullable(),
  /** Transfers, once received: what arrived and what was short, in base units. */
  received_quantity: z15.string().nullable(),
  short_quantity: z15.string().nullable(),
  /** Counts: frozen when the count started (hidden from blind counters), what was counted, and the difference. */
  expected_quantity: z15.string().nullable(),
  counted_quantity: z15.string().nullable(),
  variance: z15.string().nullable(),
  note: z15.string().nullable()
});
var StockDocumentSchema = StockDocumentSummarySchema.extend({
  note: z15.string().nullable(),
  blind: z15.boolean(),
  count_scope: z15.enum(COUNT_SCOPES).nullable(),
  document_lines: z15.array(StockDocumentLineSchema),
  /** Adjustments: the value above which approval is needed. */
  approval_threshold: z15.string().nullable(),
  decision_remark: z15.string().nullable(),
  created_by: MemberRefSchema4.nullable(),
  submitted_by: MemberRefSchema4.nullable(),
  approved_by: MemberRefSchema4.nullable(),
  dispatched_by: MemberRefSchema4.nullable(),
  dispatched_at: z15.string().nullable(),
  received_by: MemberRefSchema4.nullable(),
  received_at: z15.string().nullable(),
  posted_by: MemberRefSchema4.nullable()
});

// src/inventory-reports.ts
import { z as z16 } from "zod";
var Uuid6 = z16.uuid();
var RefSchema5 = z16.object({ id: z16.string(), code: z16.string(), name: z16.string() });
var DaySchema = z16.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date such as 2026-12-31").refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), { message: "Not a real date" });
var PeriodSchema = {
  from: DaySchema.optional(),
  to: DaySchema.optional()
};
var LedgerReportQuerySchema = z16.object({
  item_id: Uuid6,
  warehouse_id: Uuid6.optional(),
  ...PeriodSchema
});
var LedgerReportSchema = z16.object({
  item: RefSchema5,
  unit: RefSchema5,
  warehouse: RefSchema5.nullable(),
  from: z16.string(),
  to: z16.string(),
  opening: z16.string(),
  closing: z16.string(),
  rows: z16.array(
    z16.object({
      moved_at: z16.string(),
      document_number: z16.string(),
      kind: z16.enum(STOCK_MOVE_KINDS),
      warehouse: RefSchema5,
      quantity: z16.string(),
      balance: z16.string(),
      unit_cost: z16.string().nullable(),
      reference: z16.string().nullable()
    })
  )
});
var VALUATION_GROUPS = ["item", "warehouse", "category"];
var ValuationReportQuerySchema = z16.object({
  warehouse_id: Uuid6.optional(),
  category_id: Uuid6.optional(),
  group_by: z16.enum(VALUATION_GROUPS).default("item")
});
var ValuationReportSchema = z16.object({
  group_by: z16.enum(VALUATION_GROUPS),
  rows: z16.array(
    z16.object({
      key: RefSchema5.nullable(),
      /** Items only: quantity in base units and the average cost across the warehouses. */
      unit: RefSchema5.nullable(),
      quantity: z16.string().nullable(),
      average_cost: z16.string().nullable(),
      value: z16.string(),
      /** Share of the total value, in percent. */
      share_pct: z16.string()
    })
  ),
  total_value: z16.string()
});
var MOVEMENT_CLASSES = ["fast", "slow", "non_moving"];
var MovementReportQuerySchema = z16.object({
  warehouse_id: Uuid6.optional(),
  ...PeriodSchema,
  /** Issued within this many days of the end of the period: fast moving. */
  fast_days: z16.coerce.number().int().min(1).max(365).default(7),
  /** Issued within this many days (but not fast): slow moving; else non-moving. */
  slow_days: z16.coerce.number().int().min(1).max(3650).default(30)
});
var MovementReportSchema = z16.object({
  from: z16.string(),
  to: z16.string(),
  rows: z16.array(
    z16.object({
      item: RefSchema5,
      unit: RefSchema5,
      quantity_in: z16.string(),
      quantity_out: z16.string(),
      on_hand: z16.string(),
      last_issue: z16.string().nullable(),
      days_since_issue: z16.number().int().nullable(),
      class: z16.enum(MOVEMENT_CLASSES)
    })
  ),
  counts: z16.object({
    fast: z16.number().int(),
    slow: z16.number().int(),
    non_moving: z16.number().int()
  })
});
var AdjustmentReportQuerySchema = z16.object({
  warehouse_id: Uuid6.optional(),
  reason: z16.enum(ADJUSTMENT_REASONS).optional(),
  ...PeriodSchema
});
var AdjustmentReportSchema = z16.object({
  from: z16.string(),
  to: z16.string(),
  by_reason: z16.array(
    z16.object({
      reason: z16.enum(ADJUSTMENT_REASONS),
      documents: z16.number().int(),
      quantity_added: z16.string(),
      quantity_removed: z16.string(),
      value: z16.string().nullable()
    })
  ),
  rows: z16.array(
    z16.object({
      document_number: z16.string(),
      posted_at: z16.string(),
      reason: z16.enum(ADJUSTMENT_REASONS),
      warehouse: RefSchema5,
      item: RefSchema5,
      quantity: z16.string(),
      value: z16.string().nullable()
    })
  )
});
var InTransitReportSchema = z16.object({
  rows: z16.array(
    z16.object({
      document_number: z16.string(),
      dispatched_at: z16.string(),
      days_in_transit: z16.number().int(),
      from_warehouse: RefSchema5,
      to_warehouse: RefSchema5,
      item: RefSchema5,
      unit: RefSchema5,
      quantity: z16.string(),
      value: z16.string().nullable()
    })
  ),
  total_value: z16.string().nullable()
});
var CountVarianceReportQuerySchema = z16.object({
  warehouse_id: Uuid6.optional(),
  ...PeriodSchema
});
var CountVarianceReportSchema = z16.object({
  from: z16.string(),
  to: z16.string(),
  rows: z16.array(
    z16.object({
      document_number: z16.string(),
      posted_at: z16.string(),
      warehouse: RefSchema5,
      item: RefSchema5,
      unit: RefSchema5,
      expected: z16.string(),
      counted: z16.string(),
      variance: z16.string(),
      value: z16.string().nullable()
    })
  ),
  total_variance_value: z16.string().nullable()
});

// src/pricing.ts
import { z as z17 } from "zod";
var Uuid7 = z17.uuid();
var optionalUuid6 = Uuid7.nullish().transform((v) => v ?? null);
var NameSchema4 = z17.string().trim().min(1, "Enter the name").max(120);
var RefSchema6 = z17.object({ id: z17.string(), code: z17.string(), name: z17.string() });
var PartyRefSchema2 = z17.object({ id: z17.string(), name: z17.string() });
var DECIMAL3 = /^\d{1,15}(\.\d{1,4})?$/;
function optionalText6(max) {
  return z17.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var MoneySchema = z17.union([z17.string().trim(), z17.number()]).transform((v) => String(v)).refine((v) => DECIMAL3.test(v), { message: "Enter a price from 0, with at most four decimals" });
var QuantitySchema2 = z17.union([z17.string().trim(), z17.number()]).transform((v) => String(v)).refine((v) => DECIMAL3.test(v) && Number(v) > 0, {
  message: "Enter a quantity above 0, with at most four decimals"
});
var DaySchema2 = z17.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date such as 2026-12-31").refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), { message: "Not a real date" });
var optionalDay = DaySchema2.nullish().transform((v) => v ?? null);
var PRICE_ROUNDINGS = [
  "none",
  "0.01",
  "0.05",
  "0.1",
  "0.5",
  "1",
  "5",
  "10",
  "50",
  "100"
];
var datesInOrder = (v) => !v.valid_from || !v.valid_to || v.valid_from <= v.valid_to;
var PriceListInputSchema = z17.object({
  code: CodeSchema,
  name: NameSchema4,
  currency: z17.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a three-letter currency code, for example PKR").default("PKR"),
  /** A list derived from another: base price × factor, rounded. */
  base_price_list_id: optionalUuid6,
  factor: z17.union([z17.string().trim(), z17.number()]).transform((v) => String(v)).refine((v) => /^\d{1,5}(\.\d{1,4})?$/.test(v) && Number(v) > 0, {
    message: "Enter a factor above 0, such as 1.1 for 10% more"
  }).default("1"),
  rounding: z17.enum(PRICE_ROUNDINGS).default("none"),
  prices_include_tax: z17.boolean().default(false),
  valid_from: optionalDay,
  valid_to: optionalDay,
  description: optionalText6(500)
}).refine(datesInOrder, { path: ["valid_to"], message: "The end date cannot be before the start" });
var PriceListSchema = z17.object({
  id: z17.string(),
  code: z17.string(),
  name: z17.string(),
  currency: z17.string(),
  base_price_list: RefSchema6.nullable(),
  factor: z17.string(),
  rounding: z17.enum(PRICE_ROUNDINGS),
  prices_include_tax: z17.boolean(),
  /** The company's default list: used when a customer has none. */
  is_default: z17.boolean(),
  valid_from: z17.string().nullable(),
  valid_to: z17.string().nullable(),
  description: z17.string().nullable(),
  /** Prices it gives itself. */
  prices: z17.number().int(),
  archived_at: z17.string().nullable(),
  updated_at: z17.string(),
  version: z17.number().int()
});
var PriceListsSchema = z17.object({ data: z17.array(PriceListSchema) });
var PriceLineInputSchema = z17.object({
  item_id: Uuid7,
  /** The unit the price is for; the item's base unit when left out. */
  unit_id: optionalUuid6,
  /** From this quantity (in that unit) on: volume prices. */
  min_quantity: QuantitySchema2.default("1"),
  price: MoneySchema,
  /** Within these dates (inclusive): period prices. */
  valid_from: optionalDay,
  valid_to: optionalDay
}).refine(datesInOrder, { path: ["valid_to"], message: "The end date cannot be before the start" });
var PriceListItemsInputSchema = z17.object({ prices: z17.array(PriceLineInputSchema).max(5e3) }).superRefine((input, ctx) => {
  const seen = /* @__PURE__ */ new Set();
  input.prices.forEach((p, i) => {
    const key = [p.item_id, p.unit_id ?? "", Number(p.min_quantity), p.valid_from ?? ""].join(
      "|"
    );
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["prices", i, "min_quantity"],
        message: "The same item, unit, quantity and start date are priced twice"
      });
    }
    seen.add(key);
  });
});
var PriceLineSchema = z17.object({
  id: z17.string(),
  item: RefSchema6,
  unit: RefSchema6,
  min_quantity: z17.string(),
  price: z17.string(),
  valid_from: z17.string().nullable(),
  valid_to: z17.string().nullable()
});
var PriceListItemsSchema = z17.object({
  price_list: RefSchema6,
  data: z17.array(PriceLineSchema)
});
var PriceUpdateSchema = z17.object({
  change_pct: z17.union([z17.string().trim(), z17.number()]).transform((v) => String(v)).refine((v) => /^-?\d{1,3}(\.\d{1,4})?$/.test(v) && Number(v) > -100 && Number(v) !== 0, {
    message: "Enter a percentage other than 0 and above \u2212100"
  }),
  category_id: optionalUuid6,
  item_ids: z17.array(Uuid7).max(5e3).default([]),
  rounding: z17.enum(PRICE_ROUNDINGS).nullish().transform((v) => v ?? null)
});
var PriceUpdateResultSchema = z17.object({
  updated: z17.number().int(),
  version: z17.number().int()
});
var SpecialPricesInputSchema = z17.object({
  prices: z17.array(
    z17.object({
      item_id: Uuid7,
      unit_id: optionalUuid6,
      min_quantity: QuantitySchema2.default("1"),
      price: MoneySchema.nullish().transform((v) => v ?? null),
      discount_pct: z17.union([z17.string().trim(), z17.number()]).transform((v) => String(v)).refine((v) => /^\d{1,3}(\.\d{1,4})?$/.test(v) && Number(v) <= 100, {
        message: "Enter a discount from 0 to 100%"
      }).nullish().transform((v) => v ?? null),
      valid_from: optionalDay,
      valid_to: optionalDay
    }).refine((p) => p.price === null !== (p.discount_pct === null), {
      path: ["price"],
      message: "Give either a price or a discount"
    }).refine(datesInOrder, {
      path: ["valid_to"],
      message: "The end date cannot be before the start"
    })
  ).max(5e3)
});
var SpecialPriceSchema = z17.object({
  id: z17.string(),
  customer: PartyRefSchema2,
  item: RefSchema6,
  unit: RefSchema6,
  min_quantity: z17.string(),
  price: z17.string().nullable(),
  discount_pct: z17.string().nullable(),
  valid_from: z17.string().nullable(),
  valid_to: z17.string().nullable()
});
var SpecialPricesSchema = z17.object({ data: z17.array(SpecialPriceSchema) });
var SpecialPriceQuerySchema = z17.object({
  customer_id: Uuid7.optional(),
  item_id: Uuid7.optional()
});
var PriceQuoteQuerySchema = z17.object({
  item_id: Uuid7,
  unit_id: Uuid7.optional(),
  quantity: QuantitySchema2.default("1"),
  customer_id: Uuid7.optional(),
  /** A list to price from instead of the customer's or the default one. */
  price_list_id: Uuid7.optional(),
  /** The day priced; today when left out. */
  date: DaySchema2.optional()
});
var PRICE_SOURCES = ["special_price", "price_list", "base_price_list", "none"];
var PriceQuoteSchema = z17.object({
  item: RefSchema6,
  unit: RefSchema6,
  quantity: z17.string(),
  price_list: RefSchema6.nullable(),
  /** Where the price came from: a customer's special price, the list, its base list, or nowhere. */
  source: z17.enum(PRICE_SOURCES),
  /** Before discounts; null when nothing prices the item. */
  list_price: z17.string().nullable(),
  /** The special price's discount, else the customer's discount. */
  discount_pct: z17.string(),
  unit_price: z17.string().nullable(),
  line_total: z17.string().nullable(),
  prices_include_tax: z17.boolean(),
  currency: z17.string().nullable()
});
export {
  ACCESS_VERSION_HEADER,
  ADDRESS_KINDS,
  ADJUSTMENT_REASONS,
  ANNUAL_STATUSES,
  APPROVAL_ACTIONS,
  AUDIENCES,
  AcceptedSchema,
  AdjustmentInputSchema,
  AdjustmentReportQuerySchema,
  AdjustmentReportSchema,
  AlternativeItemsInputSchema,
  AlternativeItemsSchema,
  AnnualBudgetCreateSchema,
  AnnualBudgetSchema,
  AnnualBudgetSummarySchema,
  AnnualBudgetsSchema,
  ApprovalDecisionSchema,
  ApprovalRejectSchema,
  ApprovalSchema,
  ApprovalsSchema,
  ArchiveRequestSchema,
  AuditEntrySchema,
  AuditPageSchema,
  AuditQuerySchema,
  BUDGET_HEAD_KINDS,
  BarcodeLookupSchema,
  BudgetHeadInputSchema,
  BudgetHeadSchema,
  BudgetHeadsSchema,
  BudgetProposalInputSchema,
  BudgetProposalLineInputSchema,
  BudgetProposalListQuerySchema,
  BudgetProposalSchema,
  BudgetProposalSummarySchema,
  BudgetProposalsSchema,
  BudgetScenarioCopySchema,
  BudgetScenarioInputSchema,
  BudgetScenarioLineInputSchema,
  BudgetScenarioLineSchema,
  BudgetScenarioLinesInputSchema,
  BudgetScenarioListQuerySchema,
  BudgetScenarioSchema,
  BudgetScenarioSummarySchema,
  BudgetScenariosSchema,
  CATALOGUE,
  CONSOLE_MENU,
  COUNT_SCOPES,
  CROCKFORD_ALPHABET,
  CatalogNumberQuerySchema,
  CatalogNumberSchema,
  CatalogNumbersSchema,
  CatalogueFeatureViewSchema,
  CatalogueModuleViewSchema,
  CatalogueModulesSchema,
  ChangePasswordRequestSchema,
  ChangeResultSchema,
  CodeSchema,
  ConsoleSearchSchema,
  CostCentreInputSchema,
  CostCentreSchema,
  CostCentresSchema,
  CountEntriesSchema,
  CountInputSchema,
  CountVarianceReportQuerySchema,
  CountVarianceReportSchema,
  CountryPackDataSchema,
  CountryPackDetailSchema,
  CountryPackDraftCreateSchema,
  CountryPackDraftUpdateSchema,
  CountryPackSummarySchema,
  CountryPacksSchema,
  CustomerProfileInputSchema,
  CustomerProfileSchema,
  DUPLICATE_REASONS,
  DecisionRequestSchema,
  DepartmentInputSchema,
  DepartmentSchema,
  DepartmentsSchema,
  DistributionMethodInputSchema,
  DistributionMethodSchema,
  DistributionMethodsSchema,
  DoneSchema,
  EMAIL_QUEUE,
  EMAIL_TEMPLATES,
  EmailChangeRequestSchema,
  EmailJobSchema,
  EmailSchema,
  FEATURES,
  FEATURE_STATES,
  FISCAL_MONTHS,
  FeatureDisplayPatchSchema,
  FeatureFlagsResponseSchema,
  FieldErrorSchema,
  FiscalYearSchema,
  ForgotPasswordRequestSchema,
  GENERAL_BUSINESS,
  GrantSchema,
  HealthResponseSchema,
  ITEM_STATUSES,
  ITEM_TYPES,
  InTransitReportSchema,
  InviteStaffRequestSchema,
  ItemCategoriesSchema,
  ItemCategoryInputSchema,
  ItemCategorySchema,
  ItemDetailSchema,
  ItemInputSchema,
  ItemListQuerySchema,
  ItemPageSchema,
  ItemSchema,
  JwksSchema,
  LIMIT_KEYS,
  LIMIT_POLICIES,
  LOSS_REASONS,
  LedgerReportQuerySchema,
  LedgerReportSchema,
  LimitUsageSchema,
  LinkTokenRequestSchema,
  LoadAnnualBudgetSchema,
  LoginRequestSchema,
  LoginResponseSchema,
  MAX_PLATFORM_OWNERS,
  MODULES,
  MODULE_CATEGORIES,
  MOVEMENT_CLASSES,
  MasterArchiveSchema,
  MasterListQuerySchema,
  MeAccessSchema,
  MeSchema,
  MemberChoicesSchema,
  MembershipSummarySchema,
  MembershipsSchema,
  MenuEntrySchema,
  MfaEnrolConfirmRequestSchema,
  MfaEnrolmentRequiredSchema,
  MfaRequiredSchema,
  MfaVerifyRequestSchema,
  ModuleDisplayPatchSchema,
  MovementReportQuerySchema,
  MovementReportSchema,
  PAKISTAN_1_0,
  PARTY_KINDS,
  PARTY_ROLES,
  PARTY_STATUSES,
  PASSWORD_POLICY,
  PERMISSION_KEYS,
  PRICE_ROUNDINGS,
  PRICE_SOURCES,
  PROBLEM_CODES,
  PROPOSAL_STATUSES,
  PageQuerySchema,
  PartyActivitySchema,
  PartyAddressInputSchema,
  PartyAddressSchema,
  PartyArchiveRequestSchema,
  PartyContactInputSchema,
  PartyContactSchema,
  PartyDetailSchema,
  PartyDuplicateQuerySchema,
  PartyDuplicatesSchema,
  PartyInputSchema,
  PartyListQuerySchema,
  PartyMembersSchema,
  PartyPageSchema,
  PartySummarySchema,
  PlanPricesRequestSchema,
  PlanSchema,
  PlanUpsertSchema,
  PlansSchema,
  PriceLineSchema,
  PriceListInputSchema,
  PriceListItemsInputSchema,
  PriceListItemsSchema,
  PriceListSchema,
  PriceListsSchema,
  PriceQuoteQuerySchema,
  PriceQuoteSchema,
  PriceUpdateResultSchema,
  PriceUpdateSchema,
  PricesSchema,
  ProblemDetailsSchema,
  PublishRequestSchema,
  READ_ONLY_ACTIONS,
  RELEASES,
  RESERVED_SLUGS,
  RESTAURANT_CAFE,
  ReadinessResponseSchema,
  RecoveryCodesSchema,
  RefreshRequestSchema,
  ReorderQuerySchema,
  ReorderSuggestionSchema,
  ReorderSuggestionsSchema,
  ResetPasswordRequestSchema,
  RoleTemplateSchema,
  SCHOOL_K12,
  SCOPE_TYPES,
  SEMVER,
  SENSITIVE_GROUPS,
  SHIPPED_TEMPLATES,
  SLUG_PATTERN,
  STAFF_MATRIX,
  STAFF_PERMISSIONS,
  STAFF_ROLES,
  STANDARD_ACTIONS,
  STATUSES,
  STOCK_DOCUMENT_KINDS,
  STOCK_DOCUMENT_PREFIX,
  STOCK_DOCUMENT_STATUSES,
  STOCK_MOVE_KINDS,
  SensitiveValueSchema,
  SessionSummarySchema,
  SessionsSchema,
  SignedInSchema,
  SlugSchema,
  SpecialPriceQuerySchema,
  SpecialPriceSchema,
  SpecialPricesInputSchema,
  SpecialPricesSchema,
  StaffAccessSchema,
  StaffDeactivateRequestSchema,
  StaffEnrolledSchema,
  StaffListSchema,
  StaffMeSchema,
  StaffMemberSchema,
  StaffRolesRequestSchema,
  StaffSetupInfoSchema,
  StaffSetupRequestSchema,
  StepUpRequestSchema,
  StockBalanceSchema,
  StockBalancesSchema,
  StockDecisionSchema,
  StockDocumentLineSchema,
  StockDocumentQuerySchema,
  StockDocumentSchema,
  StockDocumentSummarySchema,
  StockDocumentsSchema,
  StockIssueSchema,
  StockMoveSchema,
  StockMovesSchema,
  StockPostedSchema,
  StockQuerySchema,
  StockReceiptSchema,
  SupplierCatalogInputSchema,
  SupplierProfileInputSchema,
  SupplierProfileSchema,
  SwitchRequestSchema,
  TEMPLATE_STATUSES,
  TENANT_CODE_PATTERN,
  TENANT_STATUSES,
  TERM_CONCEPTS,
  TemplateDefinitionSchema,
  TemplateDetailSchema,
  TemplateDiffSchema,
  TemplateDraftCreateSchema,
  TemplateDraftUpdateSchema,
  TemplateSummarySchema,
  TemplatesSchema,
  TenantCodeSchema,
  TotpConfirmRequestSchema,
  TotpEnrolmentSchema,
  TransferInputSchema,
  TransferReceiptSchema,
  UUID_V7_PATTERN,
  UnitInputSchema,
  UnitSchema,
  UnitsSchema,
  UuidSchema,
  VALUATION_GROUPS,
  ValuationReportQuerySchema,
  ValuationReportSchema,
  WAREHOUSE_TYPES,
  WIZARD_STEPS,
  WarehouseInputSchema,
  WarehouseSchema,
  WarehousesSchema,
  actions,
  allowedByFeatureState,
  allowedByTenantStatus,
  buildCatalogue,
  buildTemplate,
  canAccess,
  canEnterTenant,
  checkPassword,
  consoleMenuOf,
  countryPackProblems,
  defineModule,
  effectiveFeatures,
  feature,
  featuresOfPermission,
  fiscalYearLabel,
  generateTenantCode,
  getFeature,
  getModule,
  grantCovers,
  maskSensitive,
  normalizePassword,
  pageSchema,
  passwordLength,
  percentOf,
  randomTenantCode,
  role,
  slugProblem,
  spreadOverMonths,
  staffPermissionsOf,
  sumDecimals,
  templateDiff,
  templateFeatures,
  templateProblems,
  uuidv7
};
