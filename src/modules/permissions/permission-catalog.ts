/**
 * Canonical permission catalog.
 *
 * Permissions are platform-defined and identified by `resource.action`
 * (Section 5.3 of the master spec). The seed loads this catalog into the DB;
 * services resolve roles → permissions and embed `key:scope` strings in JWTs.
 *
 * CONVENTION
 *   resource = "<moduleSlug>" or "<moduleSlug>.<entity>" (e.g. "hr.employee")
 *   action   = lowercase verb (view | create | update | delete | manage | <custom>)
 *
 * ADDING A PERMISSION
 *   1. Append to MODULE_PERMISSIONS below.
 *   2. (optional) Reference it from a PermissionSet template in PERMISSION_SETS.
 *   3. Re-run prisma seed.
 *
 * The catalog is intentionally append-only: removing a key would orphan
 * RolePermissions in production tenants. If a permission is truly retired,
 * mark it deprecated in description rather than deleting.
 */

export type PermissionDef = {
  key: string; // e.g. "hr.employee.create"
  resource: string; // e.g. "hr.employee"
  action: string; // e.g. "create"
  moduleSlug: string; // e.g. "hr"
  description: string;
};

const STD = ['view', 'create', 'update', 'delete', 'manage'] as const;

/**
 * Generates the five standard CRUD-ish actions for a given resource.
 * Used as a default for every module so existing routes have a working key.
 */
function standardSet(
  moduleSlug: string,
  resource: string,
  label: string,
): PermissionDef[] {
  return STD.map((action) => ({
    key: `${resource}.${action}`,
    resource,
    action,
    moduleSlug,
    description: `${capitalize(action)} ${label}`,
  }));
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ─── MODULE-LEVEL PERMISSIONS ─────────────────────────────────────────────────
// Coarse keys that gate the whole module. Every existing controller route
// can be re-pointed at `<slug>.{view,create,update,delete,manage}`.
const MODULE_LEVEL: PermissionDef[] = [
  ...standardSet(
    'administration',
    'administration',
    'platform & company administration',
  ),
  ...standardSet('financials', 'financials', 'financial records & reports'),
  ...standardSet('hr', 'hr', 'HR records'),
  ...standardSet('hr-payroll', 'hr.payroll', 'payroll runs and payslips'),
  ...standardSet(
    'hr-employee-records',
    'hr.employee_records',
    'employee master data',
  ),
  ...standardSet(
    'hr-attendance',
    'hr.attendance',
    'attendance and time tracking',
  ),
  ...standardSet('hr-recruitment', 'hr.recruitment', 'hiring & recruitment'),
  ...standardSet('crm', 'crm', 'CRM contacts, accounts, leads, opportunities'),
  ...standardSet('purchasing', 'purchasing', 'purchase orders and procurement'),
  ...standardSet('inventory', 'inventory', 'stock and warehouses'),
  ...standardSet('banking', 'banking', 'bank accounts and payments'),
  ...standardSet('reports', 'reports', 'reports and dashboards'),
];

// Added by migration 20261209010000_stage1_administration.
const ADMINISTRATION_SETUP_RESOURCES: [string, string][] = [
  [
    'administration.authorization',
    'authorizations and additional authorizations',
  ],
  ['administration.security', 'password policy, password resets and unlocks'],
  ['administration.freight', 'freight charges'],
  ['administration.reference_field_link', 'reference field links'],
  ['administration.print_layout', 'print layouts'],
  ['administration.server_print', 'server print and email configuration'],
  ['administration.dashboard', 'dashboards and dashboard parameters'],
  ['administration.export_format', 'electronic file formats'],
  ['administration.checklist_template', 'process checklist templates'],
  ['administration.ui_template', 'UI configuration templates'],
];

// ─── FINE-GRAINED PERMISSIONS ─────────────────────────────────────────────────
// Spec examples (Section 5.3) of fine-grained, per-resource permissions.
// Domain modules add to this list as they grow.
const FINE_GRAINED: PermissionDef[] = [
  // HR — employees, leaves, contracts
  {
    key: 'hr.employee.view',
    resource: 'hr.employee',
    action: 'view',
    moduleSlug: 'hr',
    description: 'View employee records',
  },
  {
    key: 'hr.employee.create',
    resource: 'hr.employee',
    action: 'create',
    moduleSlug: 'hr',
    description: 'Create employee records',
  },
  {
    key: 'hr.employee.update',
    resource: 'hr.employee',
    action: 'update',
    moduleSlug: 'hr',
    description: 'Update employee records',
  },
  {
    key: 'hr.employee.delete',
    resource: 'hr.employee',
    action: 'delete',
    moduleSlug: 'hr',
    description: 'Delete employee records',
  },
  // Where an employee's pay goes (Phase 2, QA R-d). Deliberately in no
  // permission set: who may see or redirect salary payments is each tenant's
  // decision. Rows added by migration 20260927010000_payroll_phase2a.
  {
    key: 'hr.employee_bank.view',
    resource: 'hr.employee_bank',
    action: 'view',
    moduleSlug: 'hr',
    description:
      'View employee bank account details (account no. and IBAN in full)',
  },
  {
    key: 'hr.employee_bank.update',
    resource: 'hr.employee_bank',
    action: 'update',
    moduleSlug: 'hr',
    description: 'Change employee payment method and bank account details',
  },
  {
    key: 'hr.leave.approve',
    resource: 'hr.leave',
    action: 'approve',
    moduleSlug: 'hr',
    description: 'Approve leave requests',
  },
  {
    key: 'hr.leave.submit',
    resource: 'hr.leave',
    action: 'submit',
    moduleSlug: 'hr',
    description: 'Submit own leave requests',
  },

  // Finance — invoices, journals, period close
  {
    key: 'finance.invoice.view',
    resource: 'finance.invoice',
    action: 'view',
    moduleSlug: 'financials',
    description: 'View invoices',
  },
  {
    key: 'finance.invoice.create',
    resource: 'finance.invoice',
    action: 'create',
    moduleSlug: 'financials',
    description: 'Create invoices',
  },
  {
    key: 'finance.invoice.approve',
    resource: 'finance.invoice',
    action: 'approve',
    moduleSlug: 'financials',
    description: 'Approve invoices above threshold',
  },
  {
    key: 'finance.journal.post',
    resource: 'finance.journal',
    action: 'post',
    moduleSlug: 'financials',
    description: 'Post journal entries',
  },
  {
    key: 'finance.period.close',
    resource: 'finance.period',
    action: 'close',
    moduleSlug: 'financials',
    description: 'Close fiscal periods',
  },
  // Money leaving the company (salary payments, loan/advance disbursement, tax
  // remittance). Separate from journal posting: booking an obligation and
  // paying it out are different duties.
  {
    key: 'finance.payment.create',
    resource: 'finance.payment',
    action: 'create',
    moduleSlug: 'financials',
    description: 'Pay out salaries, disburse loans/advances, remit tax',
  },

  // Inventory — stock movements, adjustments
  {
    key: 'inventory.stock.adjust',
    resource: 'inventory.stock',
    action: 'adjust',
    moduleSlug: 'inventory',
    description: 'Adjust stock with documented reason',
  },
  {
    key: 'inventory.stock.transfer',
    resource: 'inventory.stock',
    action: 'transfer',
    moduleSlug: 'inventory',
    description: 'Transfer stock between warehouses',
  },

  // Purchasing — PO approvals
  {
    key: 'purchasing.po.approve.small',
    resource: 'purchasing.po',
    action: 'approve.small',
    moduleSlug: 'purchasing',
    description: 'Approve small POs (department-level threshold)',
  },
  {
    key: 'purchasing.po.approve.medium',
    resource: 'purchasing.po',
    action: 'approve.medium',
    moduleSlug: 'purchasing',
    description: 'Approve medium POs (finance-level threshold)',
  },
  {
    key: 'purchasing.po.approve.large',
    resource: 'purchasing.po',
    action: 'approve.large',
    moduleSlug: 'purchasing',
    description: 'Approve large POs (executive-level threshold)',
  },

  // System / cross-cutting
  {
    key: 'system.audit.view',
    resource: 'system.audit',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View audit log',
  },
  {
    key: 'system.role.manage',
    resource: 'system.role',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Create, clone, edit, delete roles',
  },
  {
    key: 'system.permission_set.manage',
    resource: 'system.permission_set',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Create and edit permission sets',
  },

  // Tenancy & Subscription (Section 6.2)
  {
    key: 'tenancy.branch.view',
    resource: 'tenancy.branch',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View company branches',
  },
  {
    key: 'tenancy.branch.create',
    resource: 'tenancy.branch',
    action: 'create',
    moduleSlug: 'administration',
    description: 'Create branches',
  },
  {
    key: 'tenancy.branch.update',
    resource: 'tenancy.branch',
    action: 'update',
    moduleSlug: 'administration',
    description: 'Update branches',
  },
  {
    key: 'tenancy.branch.delete',
    resource: 'tenancy.branch',
    action: 'delete',
    moduleSlug: 'administration',
    description: 'Delete branches',
  },
  {
    key: 'tenancy.branding.update',
    resource: 'tenancy.branding',
    action: 'update',
    moduleSlug: 'administration',
    description: 'Update company branding & terminology overrides',
  },
  {
    key: 'tenancy.module.activate',
    resource: 'tenancy.module',
    action: 'activate',
    moduleSlug: 'administration',
    description: 'Activate or deactivate modules subject to subscription',
  },

  // Subscription & Billing
  {
    key: 'billing.subscription.view',
    resource: 'billing.subscription',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View subscription details',
  },
  {
    key: 'billing.subscription.manage',
    resource: 'billing.subscription',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Change plan, billing interval, suspend, reactivate',
  },
  {
    key: 'billing.invoice.view',
    resource: 'billing.invoice',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View billing invoices',
  },
  {
    key: 'billing.invoice.create',
    resource: 'billing.invoice',
    action: 'create',
    moduleSlug: 'administration',
    description: 'Issue billing invoices',
  },
  {
    key: 'billing.invoice.record_payment',
    resource: 'billing.invoice',
    action: 'record_payment',
    moduleSlug: 'administration',
    description: 'Record payments against billing invoices',
  },

  // HR sub-resources (Section 6.3)
  {
    key: 'hr.position.view',
    resource: 'hr.position',
    action: 'view',
    moduleSlug: 'hr',
    description: 'View positions catalog',
  },
  {
    key: 'hr.position.manage',
    resource: 'hr.position',
    action: 'manage',
    moduleSlug: 'hr',
    description: 'Create, edit, deactivate positions',
  },
  {
    key: 'hr.contract.view',
    resource: 'hr.contract',
    action: 'view',
    moduleSlug: 'hr',
    description: 'View employment contracts',
  },
  {
    key: 'hr.contract.manage',
    resource: 'hr.contract',
    action: 'manage',
    moduleSlug: 'hr',
    description: 'Create / update employment contracts',
  },
  {
    key: 'hr.employee.hire',
    resource: 'hr.employee',
    action: 'hire',
    moduleSlug: 'hr',
    description: 'Hire new employees (full workforce flow)',
  },
  {
    key: 'hr.employee.terminate',
    resource: 'hr.employee',
    action: 'terminate',
    moduleSlug: 'hr',
    description: 'Terminate or retire employees',
  },
  {
    key: 'hr.leave_type.manage',
    resource: 'hr.leave_type',
    action: 'manage',
    moduleSlug: 'hr-payroll',
    description: 'Configure leave types & accrual rules',
  },
  {
    key: 'hr.leave.manage_all',
    resource: 'hr.leave',
    action: 'manage_all',
    moduleSlug: 'hr',
    description: 'View & manage leave requests across all employees',
  },
  {
    key: 'hr.attendance.view_all',
    resource: 'hr.attendance',
    action: 'view_all',
    moduleSlug: 'hr-attendance',
    description: 'View attendance for all employees',
  },
  {
    key: 'hr.attendance.edit',
    resource: 'hr.attendance',
    action: 'edit',
    moduleSlug: 'hr-attendance',
    description: 'Edit attendance entries (HR-only)',
  },
  {
    key: 'hr.shift.manage',
    resource: 'hr.shift',
    action: 'manage',
    moduleSlug: 'hr-attendance',
    description: 'Manage shift catalog and assignments',
  },
  {
    key: 'hr.onboarding.manage',
    resource: 'hr.onboarding',
    action: 'manage',
    moduleSlug: 'hr',
    description: 'Manage onboarding templates and instances',
  },

  // Document Management (Section 6.9)
  {
    key: 'documents.view',
    resource: 'documents',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View documents and folders',
  },
  {
    key: 'documents.create',
    resource: 'documents',
    action: 'create',
    moduleSlug: 'administration',
    description: 'Upload new documents and versions',
  },
  {
    key: 'documents.update',
    resource: 'documents',
    action: 'update',
    moduleSlug: 'administration',
    description: 'Rename, move, retag documents',
  },
  {
    key: 'documents.delete',
    resource: 'documents',
    action: 'delete',
    moduleSlug: 'administration',
    description: 'Soft-delete or restore documents',
  },
  {
    key: 'documents.share',
    resource: 'documents',
    action: 'share',
    moduleSlug: 'administration',
    description: 'Create and revoke external share links',
  },
  {
    key: 'folders.manage',
    resource: 'folders',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Create, rename, move, delete folders',
  },

  // Notifications & Webhooks (Section 6.10)
  {
    key: 'notifications.preferences.update',
    resource: 'notifications.preferences',
    action: 'update',
    moduleSlug: 'administration',
    description: 'Update own notification preferences (granted by default)',
  },
  {
    key: 'webhooks.endpoint.view',
    resource: 'webhooks.endpoint',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View webhook endpoints',
  },
  {
    key: 'webhooks.endpoint.manage',
    resource: 'webhooks.endpoint',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Create, edit, delete webhook endpoints',
  },
  {
    key: 'webhooks.delivery.view',
    resource: 'webhooks.delivery',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View webhook delivery history',
  },

  // Workflow Engine (Sections 6.10 + 9)
  {
    key: 'workflow.definition.view',
    resource: 'workflow.definition',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View workflow definitions',
  },
  {
    key: 'workflow.definition.manage',
    resource: 'workflow.definition',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Create, clone, edit, delete workflow definitions',
  },
  {
    key: 'workflow.instance.view',
    resource: 'workflow.instance',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View workflow instances',
  },
  {
    key: 'workflow.instance.start',
    resource: 'workflow.instance',
    action: 'start',
    moduleSlug: 'administration',
    description: 'Start workflow instances',
  },
  {
    key: 'workflow.instance.cancel',
    resource: 'workflow.instance',
    action: 'cancel',
    moduleSlug: 'administration',
    description: 'Cancel running workflow instances',
  },

  // Audit & Compliance (Section 6.12)
  {
    key: 'system.audit.export',
    resource: 'system.audit',
    action: 'export',
    moduleSlug: 'administration',
    description: 'Export audit-trail bundle for external auditors',
  },
  {
    key: 'system.retention.manage',
    resource: 'system.retention',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Configure retention policies and trigger enforcement',
  },
  {
    key: 'system.privacy.export',
    resource: 'system.privacy',
    action: 'export',
    moduleSlug: 'administration',
    description: "Export a data subject's personal data (GDPR-style)",
  },
  {
    key: 'system.privacy.erase',
    resource: 'system.privacy',
    action: 'erase',
    moduleSlug: 'administration',
    description: "Erase / anonymize a data subject's personal data",
  },

  // ── Administration: System Initialization & Setup (Section 6.13) ──
  ...standardSet(
    'administration',
    'administration.numbering',
    'document numbering series',
  ),
  ...standardSet(
    'administration',
    'administration.predefined_text',
    'predefined texts',
  ),
  ...standardSet(
    'administration',
    'administration.country',
    'countries and regions',
  ),
  ...standardSet('administration', 'administration.user_group', 'user groups'),
  ...standardSet(
    'administration',
    'administration.user_defaults',
    'user defaults groups',
  ),
  ...standardSet('administration', 'administration.alert', 'alerts'),
  ...standardSet('administration', 'administration.index', 'economic indexes'),
  ...ADMINISTRATION_SETUP_RESOURCES.flatMap(([resource, label]) =>
    standardSet('administration', resource, label),
  ),

  // License and Utilities split view from the privileged verb rather than
  // taking the standard five: importing a license or running a period-end
  // closing is not "update", and folding them into it would hand every user who
  // may edit a setup catalog the ability to post a closing journal.
  {
    key: 'administration.license.view',
    resource: 'administration.license',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View licenses, seat allocation and the support log',
  },
  {
    key: 'administration.license.manage',
    resource: 'administration.license',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Import licenses, assign seats, generate add-on identifiers',
  },
  {
    key: 'administration.utilities.view',
    resource: 'administration.utilities',
    action: 'view',
    moduleSlug: 'administration',
    description: 'Run Utilities reports and previews',
  },
  {
    key: 'administration.utilities.execute',
    resource: 'administration.utilities',
    action: 'execute',
    moduleSlug: 'administration',
    description:
      'Execute period-end closing, log cleanup and client disconnects',
  },

  // Approvals split submit/decide from manage: raising a document for approval
  // and approving one are different privileges from designing the process.
  {
    key: 'administration.approval.view',
    resource: 'administration.approval',
    action: 'view',
    moduleSlug: 'administration',
    description: 'View approval stages, templates and requests',
  },
  {
    key: 'administration.approval.manage',
    resource: 'administration.approval',
    action: 'manage',
    moduleSlug: 'administration',
    description: 'Create and edit approval stages and templates',
  },
  {
    key: 'administration.approval.submit',
    resource: 'administration.approval',
    action: 'submit',
    moduleSlug: 'administration',
    description: 'Submit documents for approval and withdraw own requests',
  },
  {
    key: 'administration.approval.decide',
    resource: 'administration.approval',
    action: 'decide',
    moduleSlug: 'administration',
    description: 'Approve or reject documents at an assigned stage',
  },
  {
    key: 'administration.approval.create',
    resource: 'administration.approval',
    action: 'create',
    moduleSlug: 'administration',
    description: 'Create substitute-authorizer assignments',
  },
  {
    key: 'administration.approval.update',
    resource: 'administration.approval',
    action: 'update',
    moduleSlug: 'administration',
    description: 'Update substitute-authorizer assignments',
  },
  {
    key: 'administration.approval.delete',
    resource: 'administration.approval',
    action: 'delete',
    moduleSlug: 'administration',
    description: 'Delete substitute-authorizer assignments',
  },

  // ── Financials: General Ledger (Section 6.5) ──
  ...standardSet('financials', 'financials.account', 'chart of accounts'),
  ...standardSet('financials', 'financials.period', 'posting periods'),
  ...standardSet('financials', 'financials.journal', 'journal entries'),
  ...standardSet('financials', 'financials.report', 'financial reports'),
  ...standardSet('financials', 'financials.ar', 'A/R invoices and receipts'),
  ...standardSet('financials', 'financials.ap', 'A/P bills and payments'),

  // ── Financials: setup catalogs (Section 6.15) ──
  ...standardSet('financials', 'financials.currency', 'currencies'),
  ...standardSet('financials', 'financials.exchange_rate', 'exchange rates'),
  ...standardSet('financials', 'financials.payment_terms', 'payment terms'),
  ...standardSet('financials', 'financials.project', 'financial projects'),
  ...standardSet(
    'financials',
    'financials.transaction_code',
    'transaction codes',
  ),
  ...standardSet('financials', 'financials.tax_code', 'tax codes'),
  ...standardSet(
    'financials',
    'financials.cash_flow_item',
    'cash flow line items',
  ),
  ...standardSet(
    'financials',
    'financials.account_determination',
    'G/L account determination',
  ),
  ...standardSet(
    'financials',
    'financials.posting_template',
    'posting templates',
  ),
  ...standardSet(
    'financials',
    'financials.recurring_posting',
    'recurring postings',
  ),
  ...standardSet(
    'financials',
    'financials.dimension',
    'cost accounting dimensions',
  ),
  ...standardSet('financials', 'financials.cost_center', 'cost centers'),
  ...standardSet(
    'financials',
    'financials.distribution_rule',
    'distribution rules',
  ),
  ...standardSet('financials', 'financials.budget', 'budgets and scenarios'),
  ...standardSet('financials', 'financials.fixed_asset', 'fixed assets'),
  ...standardSet('financials', 'financials.asset_class', 'asset classes'),
  ...standardSet(
    'financials',
    'financials.depreciation_area',
    'depreciation areas',
  ),
  // QA FA-D14: posting to the G/L is its own duty, not "update an asset".
  {
    key: 'financials.fixed_asset.depreciate',
    resource: 'financials.fixed_asset',
    action: 'depreciate',
    moduleSlug: 'financials',
    description: 'Run depreciation and post it to the G/L',
  },
  // Capitalization documents: create is posting them to the G/L.
  {
    key: 'financials.fixed_asset_document.view',
    resource: 'financials.fixed_asset_document',
    action: 'view',
    moduleSlug: 'financials',
    description: 'View capitalizations and capitalization credit memos',
  },
  {
    key: 'financials.fixed_asset_document.create',
    resource: 'financials.fixed_asset_document',
    action: 'create',
    moduleSlug: 'financials',
    description:
      'Post capitalizations and capitalization credit memos to the G/L',
  },
  {
    key: 'financials.fixed_asset_document.cancel',
    resource: 'financials.fixed_asset_document',
    action: 'cancel',
    moduleSlug: 'financials',
    description:
      'Cancel a capitalization or credit memo (reverses its journal entry)',
  },
  ...standardSet('banking', 'financials.bank', 'banks'),
  ...standardSet(
    'banking',
    'financials.house_bank_account',
    'house bank accounts',
  ),
  ...standardSet('banking', 'financials.payment_method', 'payment methods'),
  ...standardSet('financials', 'financials.dunning_term', 'dunning terms'),

  // ── CRM (Section 6.14) ──
  ...standardSet('crm', 'crm.business_partner', 'business partner master data'),
  ...standardSet(
    'crm',
    'crm.bp_group',
    'business partner groups and relationships',
  ),
  ...standardSet('crm', 'crm.activity', 'CRM activities'),
  ...standardSet('crm', 'crm.opportunity', 'opportunities and their setup'),
  ...standardSet('crm', 'crm.campaign', 'marketing campaigns'),
  ...standardSet('crm', 'crm.territory', 'sales territories'),
  ...standardSet('crm', 'crm.sales_employee', 'sales employees and buyers'),
  ...standardSet('crm', 'crm.commission_group', 'commission groups'),
];

export const PERMISSION_CATALOG: PermissionDef[] = [
  ...MODULE_LEVEL,
  ...FINE_GRAINED,
];

// ─── SYSTEM PERMISSION SETS ───────────────────────────────────────────────────
// Per-module bundles modeled on the spec's "View-only / Standard / Power user
// / Manager" presets (Section 5.5 step 4). Custom company sets layer on top.

export type SystemSetDef = {
  key: string; // e.g. "hr.viewer"
  name: string;
  description: string;
  permissionKeys: string[];
};

function presetForModule(moduleSlug: string, label: string): SystemSetDef[] {
  // Module-level resource keys — what the four presets bind to.
  const resource = MODULE_LEVEL.find(
    (p) => p.moduleSlug === moduleSlug,
  )?.resource;
  if (!resource) return [];
  return [
    {
      key: `${moduleSlug}.viewer`,
      name: `${label} — View only`,
      description: `Read-only access to ${label}`,
      permissionKeys: [`${resource}.view`],
    },
    {
      key: `${moduleSlug}.standard`,
      name: `${label} — Standard`,
      description: `View, create, and update in ${label}`,
      permissionKeys: [
        `${resource}.view`,
        `${resource}.create`,
        `${resource}.update`,
      ],
    },
    {
      key: `${moduleSlug}.power`,
      name: `${label} — Power user`,
      description: `Full CRUD on ${label}`,
      permissionKeys: [
        `${resource}.view`,
        `${resource}.create`,
        `${resource}.update`,
        `${resource}.delete`,
      ],
    },
    {
      key: `${moduleSlug}.manager`,
      name: `${label} — Manager`,
      description: `Full management of ${label} including settings`,
      permissionKeys: [
        `${resource}.view`,
        `${resource}.create`,
        `${resource}.update`,
        `${resource}.delete`,
        `${resource}.manage`,
      ],
    },
  ];
}

/**
 * Posting is not in any per-module preset — Financials "Manager" can edit the
 * books' setup but was never given `finance.journal.post`, so only platform
 * super admins could post a journal or a payroll run. This set is the posting
 * duty on its own, plus read-only Payroll so an accountant can open Payroll
 * Process to press Post (HR prepares; Finance posts).
 */
const ACCOUNTANT_SET: SystemSetDef = {
  key: 'financials.accountant',
  name: 'Financials — Accountant (posting)',
  description:
    'Post journal entries and payroll runs, and record payments. Read-only access to payroll.',
  permissionKeys: [
    'financials.view',
    'financials.journal.view',
    'finance.journal.post',
    'finance.payment.create',
    'hr.payroll.view',
    // Fixed assets: view the register and its setup; post and cancel
    // capitalization documents; run depreciation (20261009010000).
    'financials.fixed_asset.view',
    'financials.asset_class.view',
    'financials.depreciation_area.view',
    'financials.fixed_asset_document.view',
    'financials.fixed_asset_document.create',
    'financials.fixed_asset_document.cancel',
    'financials.fixed_asset.depreciate',
  ],
};

/**
 * Everything Fixed Assets needs: asset master data, asset classes,
 * depreciation areas and capitalization documents. The financials module
 * presets only bind the module-level `financials.*` keys, so without this set
 * a Company Admin could not open Asset Master Data at all.
 */
const FIXED_ASSETS_SET: SystemSetDef = {
  key: 'financials.fixed_assets',
  name: 'Financials — Fixed Assets',
  description:
    'Asset master data, asset classes, depreciation areas, capitalization and capitalization credit memos, depreciation.',
  permissionKeys: [
    ...['fixed_asset', 'asset_class', 'depreciation_area'].flatMap((r) =>
      STD.map((a) => `financials.${r}.${a}`),
    ),
    'financials.fixed_asset.depreciate',
    'financials.fixed_asset_document.view',
    'financials.fixed_asset_document.create',
    'financials.fixed_asset_document.cancel',
  ],
};

const ADMINISTRATION_SETUP_SET: SystemSetDef = {
  key: 'administration.setup',
  name: 'Administration — Setup and Security',
  description:
    'Authorizations, password policy, setup catalogs, layouts, dashboards and templates.',
  permissionKeys: ADMINISTRATION_SETUP_RESOURCES.flatMap(([resource]) =>
    STD.map((a) => `${resource}.${a}`),
  ),
};

/**
 * Keys that belong to the platform operator. They are never offered in a
 * company's authorization tree and an override can never grant them.
 */
export const PLATFORM_ONLY_PREFIXES = ['tenancy.', 'billing.', 'platform.'];

export function isPlatformOnlyKey(key: string): boolean {
  return PLATFORM_ONLY_PREFIXES.some((p) => key.startsWith(p));
}

export const SYSTEM_PERMISSION_SETS: SystemSetDef[] = [
  ACCOUNTANT_SET,
  FIXED_ASSETS_SET,
  ADMINISTRATION_SETUP_SET,
  ...presetForModule('administration', 'Administration'),
  ...presetForModule('financials', 'Financials'),
  ...presetForModule('hr', 'HR'),
  ...presetForModule('hr-payroll', 'HR Payroll'),
  ...presetForModule('hr-employee-records', 'HR Employee Records'),
  ...presetForModule('hr-attendance', 'HR Attendance'),
  ...presetForModule('hr-recruitment', 'HR Recruitment'),
  ...presetForModule('crm', 'CRM'),
  ...presetForModule('purchasing', 'Purchasing'),
  ...presetForModule('inventory', 'Inventory'),
  ...presetForModule('banking', 'Banking'),
  ...presetForModule('reports', 'Reports'),
];

// Wildcard recognized by the PermissionsGuard for super-admin short-circuit.
export const PERMISSION_WILDCARD = '*';
