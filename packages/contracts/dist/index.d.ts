import { z } from 'zod';

/** Body of GET /api/v1/health. */
declare const HealthResponseSchema: z.ZodObject<{
    status: z.ZodLiteral<"ok">;
}, z.core.$strip>;
type HealthResponse = z.infer<typeof HealthResponseSchema>;
/** Body of GET /api/v1/health/ready: 200 when every dependency answers, 503 otherwise. */
declare const ReadinessResponseSchema: z.ZodObject<{
    status: z.ZodEnum<{
        ok: "ok";
        error: "error";
    }>;
    db: z.ZodEnum<{
        ok: "ok";
        error: "error";
    }>;
    redis: z.ZodEnum<{
        ok: "ok";
        error: "error";
    }>;
}, z.core.$strip>;
type ReadinessResponse = z.infer<typeof ReadinessResponseSchema>;

/** A UUID version 7 (RFC 9562): 48-bit Unix time in ms, then 74 random bits. Sorts by time. */
declare function uuidv7(now?: number): string;
declare const UUID_V7_PATTERN: RegExp;
/** Crockford Base32 without I, L, O and U (§2.8). */
declare const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
declare const TENANT_CODE_PATTERN: RegExp;
/** A random tenant code such as T-8K2M9Q. Uniqueness is checked by the caller. */
declare function randomTenantCode(): string;
/**
 * A tenant code that `isTaken` reports as free. Collisions are rare (32^6 ≈ 1.07 billion
 * codes), so a few attempts are plenty; running out means something is wrong.
 */
declare function generateTenantCode(isTaken: (code: string) => Promise<boolean>, attempts?: number): Promise<string>;
/** Slugs that are part of our own addresses (Part 03 §3.6, step 1). */
declare const RESERVED_SLUGS: ReadonlySet<string>;
/** 3–40 characters: a–z, 0–9 and hyphens, starting and ending with a letter or digit. */
declare const SLUG_PATTERN: RegExp;
type SlugProblem = 'format' | 'reserved';
/** Why a slug is not allowed, or undefined when it is. */
declare function slugProblem(slug: string): SlugProblem | undefined;
declare const SlugSchema: z.ZodString;
declare const TenantCodeSchema: z.ZodString;
declare const UuidSchema: z.ZodUUID;

/** Standard actions (Part 11 §11.7.1). Anything else a feature needs is a special action. */
declare const STANDARD_ACTIONS: readonly ["view", "create", "update", "delete", "submit", "approve", "reject", "post", "reverse", "cancel", "export", "import", "print", "send", "assign", "configure", "view_sensitive"];
type StandardAction = (typeof STANDARD_ACTIONS)[number];
/** Which records a grant covers (Part 04 §4.9.3, Part 11 §11.8). Narrowest first. */
declare const SCOPE_TYPES: readonly ["own", "assigned", "team", "department", "branch", "legal_entity", "company"];
type ScopeType = (typeof SCOPE_TYPES)[number];
/** Module categories (Part 02 §2.9.2). Core modules are always on. */
declare const MODULE_CATEGORIES: readonly ["core", "business", "industry", "addon", "localization"];
type ModuleCategory = (typeof MODULE_CATEGORIES)[number];
/** Availability (Part 02 §2.9.3). Nothing is generally available until its stage passes QA. */
declare const STATUSES: readonly ["ga", "beta", "preview", "deprecated"];
type Status = (typeof STATUSES)[number];
/** Release wave from the module tables in Parts 06–08. */
declare const RELEASES: readonly ["R1", "R2", "R3", "later"];
type Release = (typeof RELEASES)[number];
/** Limits the platform sets per tenant (Part 02 §2.11.1, Part 04 §4.15). */
declare const LIMIT_KEYS: readonly ["users.max", "branches.max", "devices.max", "devices.kiosks.max", "pos.terminals.max", "kds.screens.max", "restaurant.waiter_devices.max", "school.students.max", "payroll.employees.max", "storage.gb", "messaging.sms.monthly", "messaging.whatsapp.monthly", "api.calls.daily"];
type LimitKey = (typeof LIMIT_KEYS)[number];
/** A resource and what can be done with it. `special` holds feature-specific actions. */
type ResourceInput = {
    actions: readonly StandardAction[];
    special?: readonly string[];
};
/** A navigation entry, revealed when the feature is entitled and the user holds `requires`. */
type MenuEntry = {
    path: string;
    /** i18n key */
    label: string;
    requires: string;
};
type FeatureInput = {
    name: string;
    release: Release;
    status?: Status;
    /** Feature keys that must be effective too (Part 02 §2.9.6). */
    requires?: readonly string[];
    /** At least one of these feature keys must be effective (for example restaurant.hub). */
    requiresAnyOf?: readonly string[];
    recommends?: readonly string[];
    /** Effective for every tenant, whatever its plan (core services and finance.core, §2.9.2). */
    alwaysOn?: boolean;
    conflicts?: readonly string[];
    limits?: readonly LimitKey[];
    /** Resources this feature unlocks, keyed by resource name inside the module. */
    resources?: Readonly<Record<string, ResourceInput>>;
    /** Scope types a grant on this feature's permissions may use. */
    scopes?: readonly ScopeType[];
    menu?: readonly MenuEntry[];
};
type ModuleInput = {
    key: string;
    name: string;
    category: ModuleCategory;
    /** Navigation heading (Part 02 §2.9.1). */
    group: string;
    status?: Status;
    /** Feature keys every feature of this module requires (for example payroll.* → hr.core). */
    requires?: readonly string[];
    recommends?: readonly string[];
    features: Readonly<Record<string, FeatureInput>>;
};
type FeatureDefinition = {
    key: string;
    module: string;
    name: string;
    release: Release;
    status: Status;
    alwaysOn: boolean;
    requires: readonly string[];
    requiresAnyOf: readonly string[];
    recommends: readonly string[];
    conflicts: readonly string[];
    limits: readonly LimitKey[];
    scopes: readonly ScopeType[];
    /** Permission keys module.resource.action this feature unlocks. */
    permissions: readonly string[];
    menu: readonly MenuEntry[];
};
type ModuleDefinition = {
    key: string;
    name: string;
    category: ModuleCategory;
    group: string;
    status: Status;
    features: readonly FeatureDefinition[];
};
/** Shorthand for a resource: `actions(['view', 'create'], { special: ['post'] })`. */
declare function actions(standard: readonly StandardAction[], options?: {
    special?: readonly string[];
}): ResourceInput;
/** Identity helper so feature literals are type-checked where they are written. */
declare function feature(input: FeatureInput): FeatureInput;
/** Turns a module literal into its definition: feature keys and permission keys filled in. */
declare function defineModule(input: ModuleInput): ModuleDefinition;

type SensitiveGroup = {
    key: string;
    name: string;
    /** Any of these permissions reveals the group, each within its own module's records. */
    permissions: readonly string[];
    withoutPermission: 'hidden' | 'masked';
};
declare const SENSITIVE_GROUPS: readonly SensitiveGroup[];

type Catalogue = {
    modules: readonly ModuleDefinition[];
    features: readonly FeatureDefinition[];
    /** Every permission key module.resource.action, sorted. */
    permissionKeys: readonly string[];
    getFeature(key: string): FeatureDefinition | undefined;
    getModule(key: string): ModuleDefinition | undefined;
    /**
     * The features that unlock a permission. A permission is entitled when any of them is
     * effective (gate 1, Part 02 §2.12): orders, for example, belong to both the waiter app
     * and the cashier.
     */
    featuresOfPermission(permission: string): readonly string[];
    /**
     * Effective features from the features a tenant is given (Part 02 §2.11): the given ones
     * plus every always-on feature, minus any whose hard requirements are not effective,
     * repeated until nothing more drops out.
     */
    effectiveFeatures(given: Iterable<string>): Set<string>;
    /** Everything wrong with the catalogue; empty when it is consistent. */
    problems(): string[];
};
declare function buildCatalogue(modules: readonly ModuleDefinition[], sensitiveGroups?: readonly SensitiveGroup[]): Catalogue;
/** The product catalogue, in navigation order. */
declare const CATALOGUE: Catalogue;
declare const MODULES: readonly ModuleDefinition[];
declare const FEATURES: readonly FeatureDefinition[];
declare const PERMISSION_KEYS: readonly string[];
declare const getFeature: (key: string) => FeatureDefinition | undefined;
declare const getModule: (key: string) => ModuleDefinition | undefined;
declare const featuresOfPermission: (permission: string) => readonly string[];
declare const effectiveFeatures: (given: Iterable<string>) => Set<string>;

/** Stable error codes (§11.9). Clients branch on `code`, never on the message. */
declare const PROBLEM_CODES: readonly ["feature_not_entitled", "permission_denied", "not_found", "validation_failed", "conflict", "precondition_required", "precondition_failed", "limit_reached", "period_closed", "tenant_read_only", "approval_required", "rate_limited", "unauthenticated", "invalid_credentials", "mfa_invalid", "step_up_required", "link_invalid", "internal_error"];
type ProblemCode = (typeof PROBLEM_CODES)[number];
declare const FieldErrorSchema: z.ZodObject<{
    field: z.ZodString;
    message: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type FieldError = z.infer<typeof FieldErrorSchema>;
/** RFC 9457 problem details, served as application/problem+json. */
declare const ProblemDetailsSchema: z.ZodObject<{
    type: z.ZodString;
    title: z.ZodString;
    status: z.ZodNumber;
    detail: z.ZodOptional<z.ZodString>;
    instance: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        feature_not_entitled: "feature_not_entitled";
        permission_denied: "permission_denied";
        not_found: "not_found";
        validation_failed: "validation_failed";
        conflict: "conflict";
        precondition_required: "precondition_required";
        precondition_failed: "precondition_failed";
        limit_reached: "limit_reached";
        period_closed: "period_closed";
        tenant_read_only: "tenant_read_only";
        approval_required: "approval_required";
        rate_limited: "rate_limited";
        unauthenticated: "unauthenticated";
        invalid_credentials: "invalid_credentials";
        mfa_invalid: "mfa_invalid";
        step_up_required: "step_up_required";
        link_invalid: "link_invalid";
        internal_error: "internal_error";
    }>;
    correlation_id: z.ZodOptional<z.ZodString>;
    errors: z.ZodOptional<z.ZodArray<z.ZodObject<{
        field: z.ZodString;
        message: z.ZodString;
        code: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    limit: z.ZodOptional<z.ZodObject<{
        key: z.ZodString;
        used: z.ZodNumber;
        limit: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
type ProblemDetails = z.infer<typeof ProblemDetailsSchema>;
/** Cursor pagination query: ?limit=50&cursor=… (§11.9). */
declare const PageQuerySchema: z.ZodObject<{
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    cursor: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PageQuery = z.infer<typeof PageQuerySchema>;
/** A page of results: { data, next_cursor } (§11.9). */
declare function pageSchema<T extends z.ZodType>(item: T): z.ZodObject<{
    data: z.ZodArray<T>;
    next_cursor: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type Page<T> = {
    data: T[];
    next_cursor: string | null;
};
/** GET /api/v1/flags: release flags as the client sees them (Part 03 §3.15). */
declare const FeatureFlagsResponseSchema: z.ZodObject<{
    flags: z.ZodRecord<z.ZodString, z.ZodBoolean>;
}, z.core.$strip>;
type FeatureFlagsResponse = z.infer<typeof FeatureFlagsResponseSchema>;

/** Tenant lifecycle (Part 03 §3.7.2, Part 11 §11.6). */
declare const TENANT_STATUSES: readonly ["provisioning", "trial", "trial_expired", "active", "past_due", "suspended_read_only", "suspended_locked", "pending_termination", "terminated"];
type TenantStatus = (typeof TENANT_STATUSES)[number];
/** Actions a read-only company, or a feature in its read-only window, still allows. */
declare const READ_ONLY_ACTIONS: readonly string[];
/**
 * Whether members can reach the company at all in this status: everyone while it works or is
 * read-only, only the Owner while locked or closing, nobody while provisioning or terminated.
 */
declare function canEnterTenant(status: TenantStatus, isOwner: boolean): boolean;
/** Whether the tenant's status allows a permission (§3.7.2 "Users can" column). */
declare function allowedByTenantStatus(status: TenantStatus, isOwner: boolean, permission: string): boolean;
/** A feature in its read-only window (a trial that ended, a gentle switch-off) keeps viewing. */
declare function allowedByFeatureState(state: FeatureState, permission: string): boolean;
declare const FEATURE_STATES: readonly ["on", "read_only"];
type FeatureState = (typeof FEATURE_STATES)[number];
/**
 * One grant of a permission: its scope type and the ids that scope covers, resolved by the
 * server (branch scope with no branches = the member's primary branch; department scope covers
 * sub-departments; team scope lists the members of the teams the member leads, and the member).
 */
declare const GrantSchema: z.ZodObject<{
    scope: z.ZodEnum<{
        own: "own";
        assigned: "assigned";
        team: "team";
        department: "department";
        branch: "branch";
        legal_entity: "legal_entity";
        company: "company";
    }>;
    values: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>;
    thresholds: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, z.core.$strip>;
type Grant = z.infer<typeof GrantSchema>;
declare const MenuEntrySchema: z.ZodObject<{
    path: z.ZodString;
    label: z.ZodString;
    feature: z.ZodString;
    requires: z.ZodString;
}, z.core.$strip>;
/** GET /me/access (Part 10 §10.7.5, Part 05 §5.5.1). */
declare const MeAccessSchema: z.ZodObject<{
    tenant: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        status: z.ZodEnum<{
            provisioning: "provisioning";
            trial: "trial";
            trial_expired: "trial_expired";
            active: "active";
            past_due: "past_due";
            suspended_read_only: "suspended_read_only";
            suspended_locked: "suspended_locked";
            pending_termination: "pending_termination";
            terminated: "terminated";
        }>;
    }, z.core.$strip>;
    membership_id: z.ZodString;
    is_owner: z.ZodBoolean;
    pv: z.ZodNumber;
    valid_until: z.ZodNullable<z.ZodString>;
    features: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        state: z.ZodEnum<{
            on: "on";
            read_only: "read_only";
        }>;
    }, z.core.$strip>>;
    permissions: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodObject<{
        scope: z.ZodEnum<{
            own: "own";
            assigned: "assigned";
            team: "team";
            department: "department";
            branch: "branch";
            legal_entity: "legal_entity";
            company: "company";
        }>;
        values: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>;
        thresholds: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    }, z.core.$strip>>>;
    menu: z.ZodArray<z.ZodObject<{
        group: z.ZodString;
        entries: z.ZodArray<z.ZodObject<{
            path: z.ZodString;
            label: z.ZodString;
            feature: z.ZodString;
            requires: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    home: z.ZodString;
    quick_create: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        label: z.ZodString;
        feature: z.ZodString;
        requires: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type MeAccess = z.infer<typeof MeAccessSchema>;
/**
 * Sent on every company response: the access version the server holds now. When it differs
 * from the token's pv, the client refreshes its token and asks GET /me/access again.
 */
declare const ACCESS_VERSION_HEADER = "x-access-version";
/**
 * A record as can(key, record) sees it: the fields scopes look at, in API names. `assigned`
 * maps an assignment kind to the record's value, for example { section_ids: "…" }.
 */
type ScopedRecord = {
    created_by?: string | null;
    membership_id?: string | null;
    branch_id?: string | null;
    department_id?: string | null;
    legal_entity_id?: string | null;
    assigned?: Readonly<Record<string, string | null | undefined>>;
};
/** Whether one grant covers a record (Part 11 §11.8 "Resolution for lists"). */
declare function grantCovers(grant: Grant, record: ScopedRecord, membershipId: string): boolean;
/**
 * can(key, record?) on a /me/access answer: the permission is present and, when a record is
 * given, one of its grants covers it. A convenience for screens; the API decides.
 */
declare function canAccess(access: MeAccess, permission: string, record?: ScopedRecord): boolean;
/** Usage behaviour per limit (Part 02 §2.11.1). Unlisted limits block at 100% with no warning. */
declare const LIMIT_POLICIES: Partial<Record<LimitKey, {
    warnAt?: number;
    grace?: number;
}>>;
/** The `limit` member of a limit_reached problem: which limit, how much is used, the limit. */
declare const LimitUsageSchema: z.ZodObject<{
    key: z.ZodString;
    used: z.ZodNumber;
    limit: z.ZodNumber;
}, z.core.$strip>;
type LimitUsage = z.infer<typeof LimitUsageSchema>;

declare const PASSWORD_POLICY: {
    /** A password used as the only factor. */
    readonly minWithoutMfa: 15;
    /** A password used with MFA. A company may require more. */
    readonly minWithMfa: 8;
    /** At least 64 must be accepted; the cap only bounds hashing work. */
    readonly max: 256;
};
/**
 * Passwords are compared in NFKC form, so the same password typed on different keyboards
 * (full-width digits, composed accents) matches. Length is counted in characters, not bytes.
 */
declare function normalizePassword(password: string): string;
declare function passwordLength(password: string): number;
type PasswordRuleKey = 'length' | 'max_length' | 'not_email' | 'not_company' | 'not_common';
type PasswordRule = {
    key: PasswordRuleKey;
    ok: boolean;
    min?: number;
    max?: number;
};
type PasswordContext = {
    /** The account uses MFA, so the shorter minimum applies. */
    mfa: boolean;
    email?: string;
    companyName?: string;
};
/**
 * The live checklist (§5.3.1 step 2). No composition rules. The common-password check needs
 * the server's list, so it is added there (`not_common`); the client shows it after saving.
 */
declare function checkPassword(password: string, context: PasswordContext): PasswordRule[];
declare const EmailSchema: z.ZodPipe<z.ZodString, z.ZodEmail>;
declare const AUDIENCES: readonly ["app", "console"];
type Audience = (typeof AUDIENCES)[number];
/** Claims of an access token (§10.6). `mid`, `tid` and `pv` only once a company is chosen. */
type AccessTokenClaims = {
    sub: string;
    sid: string;
    aud: Audience;
    iss: string;
    iat: number;
    exp: number;
    amr: string[];
    mid?: string;
    tid?: string;
    pv?: number;
};
declare const MembershipSummarySchema: z.ZodObject<{
    membership_id: z.ZodUUID;
    tenant_id: z.ZodUUID;
    tenant_code: z.ZodString;
    tenant_slug: z.ZodString;
    tenant_name: z.ZodString;
    display_name: z.ZodString;
    kind: z.ZodString;
}, z.core.$strip>;
type MembershipSummary = z.infer<typeof MembershipSummarySchema>;
declare const SignedInSchema: z.ZodObject<{
    status: z.ZodLiteral<"signed_in">;
    access_token: z.ZodString;
    token_type: z.ZodLiteral<"Bearer">;
    expires_in: z.ZodNumber;
    refresh_token: z.ZodOptional<z.ZodString>;
    membership: z.ZodNullable<z.ZodObject<{
        membership_id: z.ZodUUID;
        tenant_id: z.ZodUUID;
        tenant_code: z.ZodString;
        tenant_slug: z.ZodString;
        tenant_name: z.ZodString;
        display_name: z.ZodString;
        kind: z.ZodString;
    }, z.core.$strip>>;
    memberships: z.ZodArray<z.ZodObject<{
        membership_id: z.ZodUUID;
        tenant_id: z.ZodUUID;
        tenant_code: z.ZodString;
        tenant_slug: z.ZodString;
        tenant_name: z.ZodString;
        display_name: z.ZodString;
        kind: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type SignedIn = z.infer<typeof SignedInSchema>;
declare const MfaRequiredSchema: z.ZodObject<{
    status: z.ZodLiteral<"mfa_required">;
    challenge: z.ZodString;
    methods: z.ZodArray<z.ZodEnum<{
        totp: "totp";
        recovery_code: "recovery_code";
    }>>;
}, z.core.$strip>;
/** Staff signing in for the first time enrol an authenticator before anything else (D5). */
declare const MfaEnrolmentRequiredSchema: z.ZodObject<{
    status: z.ZodLiteral<"mfa_enrolment_required">;
    challenge: z.ZodString;
    secret: z.ZodString;
    otpauth_uri: z.ZodString;
}, z.core.$strip>;
declare const LoginResponseSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    status: z.ZodLiteral<"signed_in">;
    access_token: z.ZodString;
    token_type: z.ZodLiteral<"Bearer">;
    expires_in: z.ZodNumber;
    refresh_token: z.ZodOptional<z.ZodString>;
    membership: z.ZodNullable<z.ZodObject<{
        membership_id: z.ZodUUID;
        tenant_id: z.ZodUUID;
        tenant_code: z.ZodString;
        tenant_slug: z.ZodString;
        tenant_name: z.ZodString;
        display_name: z.ZodString;
        kind: z.ZodString;
    }, z.core.$strip>>;
    memberships: z.ZodArray<z.ZodObject<{
        membership_id: z.ZodUUID;
        tenant_id: z.ZodUUID;
        tenant_code: z.ZodString;
        tenant_slug: z.ZodString;
        tenant_name: z.ZodString;
        display_name: z.ZodString;
        kind: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>, z.ZodObject<{
    status: z.ZodLiteral<"mfa_required">;
    challenge: z.ZodString;
    methods: z.ZodArray<z.ZodEnum<{
        totp: "totp";
        recovery_code: "recovery_code";
    }>>;
}, z.core.$strip>, z.ZodObject<{
    status: z.ZodLiteral<"mfa_enrolment_required">;
    challenge: z.ZodString;
    secret: z.ZodString;
    otpauth_uri: z.ZodString;
}, z.core.$strip>], "status">;
type LoginResponse = z.infer<typeof LoginResponseSchema>;
declare const LoginRequestSchema: z.ZodObject<{
    email: z.ZodPipe<z.ZodString, z.ZodEmail>;
    password: z.ZodString;
    device_id: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const MfaVerifyRequestSchema: z.ZodObject<{
    challenge: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
    recovery_code: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const MfaEnrolConfirmRequestSchema: z.ZodObject<{
    challenge: z.ZodString;
    code: z.ZodString;
}, z.core.$strip>;
declare const RefreshRequestSchema: z.ZodObject<{
    refresh_token: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const SwitchRequestSchema: z.ZodObject<{
    membership_id: z.ZodUUID;
}, z.core.$strip>;
declare const ForgotPasswordRequestSchema: z.ZodObject<{
    email: z.ZodPipe<z.ZodString, z.ZodEmail>;
}, z.core.$strip>;
declare const ResetPasswordRequestSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
declare const ChangePasswordRequestSchema: z.ZodObject<{
    current_password: z.ZodString;
    new_password: z.ZodString;
}, z.core.$strip>;
declare const StepUpRequestSchema: z.ZodObject<{
    code: z.ZodOptional<z.ZodString>;
    recovery_code: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const TotpConfirmRequestSchema: z.ZodObject<{
    code: z.ZodString;
}, z.core.$strip>;
declare const EmailChangeRequestSchema: z.ZodObject<{
    new_email: z.ZodPipe<z.ZodString, z.ZodEmail>;
    password: z.ZodString;
}, z.core.$strip>;
declare const LinkTokenRequestSchema: z.ZodObject<{
    token: z.ZodString;
}, z.core.$strip>;
declare const StaffSetupRequestSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
/** Same body whether or not the address has an account (§5.3.7). */
declare const AcceptedSchema: z.ZodObject<{
    status: z.ZodLiteral<"accepted">;
}, z.core.$strip>;
declare const DoneSchema: z.ZodObject<{
    status: z.ZodLiteral<"done">;
}, z.core.$strip>;
declare const MeSchema: z.ZodObject<{
    id: z.ZodUUID;
    email: z.ZodString;
    name: z.ZodString;
    locale: z.ZodString;
    mfa: z.ZodObject<{
        enrolled: z.ZodBoolean;
        required: z.ZodBoolean;
    }, z.core.$strip>;
    password_single_factor_ok: z.ZodBoolean;
    membership_id: z.ZodNullable<z.ZodUUID>;
}, z.core.$strip>;
type Me = z.infer<typeof MeSchema>;
declare const MembershipsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        membership_id: z.ZodUUID;
        tenant_id: z.ZodUUID;
        tenant_code: z.ZodString;
        tenant_slug: z.ZodString;
        tenant_name: z.ZodString;
        display_name: z.ZodString;
        kind: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const SessionSummarySchema: z.ZodObject<{
    id: z.ZodUUID;
    client: z.ZodEnum<{
        web: "web";
        desktop: "desktop";
    }>;
    user_agent: z.ZodNullable<z.ZodString>;
    ip: z.ZodNullable<z.ZodString>;
    created_at: z.ZodISODateTime;
    last_seen_at: z.ZodISODateTime;
    current: z.ZodBoolean;
}, z.core.$strip>;
declare const SessionsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodUUID;
        client: z.ZodEnum<{
            web: "web";
            desktop: "desktop";
        }>;
        user_agent: z.ZodNullable<z.ZodString>;
        ip: z.ZodNullable<z.ZodString>;
        created_at: z.ZodISODateTime;
        last_seen_at: z.ZodISODateTime;
        current: z.ZodBoolean;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const TotpEnrolmentSchema: z.ZodObject<{
    secret: z.ZodString;
    otpauth_uri: z.ZodString;
}, z.core.$strip>;
declare const RecoveryCodesSchema: z.ZodObject<{
    recovery_codes: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
/** Staff confirm their first authenticator and get their recovery codes with the tokens. */
declare const StaffEnrolledSchema: z.ZodObject<{
    status: z.ZodLiteral<"signed_in">;
    access_token: z.ZodString;
    token_type: z.ZodLiteral<"Bearer">;
    expires_in: z.ZodNumber;
    refresh_token: z.ZodOptional<z.ZodString>;
    membership: z.ZodNullable<z.ZodObject<{
        membership_id: z.ZodUUID;
        tenant_id: z.ZodUUID;
        tenant_code: z.ZodString;
        tenant_slug: z.ZodString;
        tenant_name: z.ZodString;
        display_name: z.ZodString;
        kind: z.ZodString;
    }, z.core.$strip>>;
    memberships: z.ZodArray<z.ZodObject<{
        membership_id: z.ZodUUID;
        tenant_id: z.ZodUUID;
        tenant_code: z.ZodString;
        tenant_slug: z.ZodString;
        tenant_name: z.ZodString;
        display_name: z.ZodString;
        kind: z.ZodString;
    }, z.core.$strip>>;
    recovery_codes: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
declare const StaffMeSchema: z.ZodObject<{
    id: z.ZodUUID;
    email: z.ZodString;
    name: z.ZodString;
    roles: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
declare const StaffSetupInfoSchema: z.ZodObject<{
    email: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
/** The public signing keys, so other services can verify access tokens. */
declare const JwksSchema: z.ZodObject<{
    keys: z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;

declare const EMAIL_QUEUE = "email";
/** Every template and the values it needs. Links are full URLs built by the API. */
declare const EMAIL_TEMPLATES: {
    readonly password_reset: readonly ["name", "link", "expires_minutes"];
    readonly password_changed: readonly ["name"];
    readonly new_sign_in: readonly ["name", "when", "device"];
    readonly mfa_changed: readonly ["name", "change"];
    readonly account_locked: readonly ["name", "link", "minutes"];
    readonly email_change_confirm: readonly ["name", "link", "new_email"];
    readonly email_change_notice: readonly ["name", "new_email"];
    readonly account_setup: readonly ["name", "link", "expires_hours"];
    readonly staff_setup: readonly ["name", "link", "expires_hours"];
};
type EmailTemplate = keyof typeof EMAIL_TEMPLATES;
declare const EmailJobSchema: z.ZodObject<{
    template: z.ZodEnum<{
        password_reset: "password_reset";
        password_changed: "password_changed";
        new_sign_in: "new_sign_in";
        mfa_changed: "mfa_changed";
        account_locked: "account_locked";
        email_change_confirm: "email_change_confirm";
        email_change_notice: "email_change_notice";
        account_setup: "account_setup";
        staff_setup: "staff_setup";
    }>;
    to: z.ZodEmail;
    data: z.ZodRecord<z.ZodString, z.ZodString>;
}, z.core.$strip>;
type EmailJob = z.input<typeof EmailJobSchema>;

/** Staff roles (Part 03 §3.2), as seeded in platform.staff_roles. */
declare const STAFF_ROLES: readonly ["platform_owner", "platform_admin", "onboarding_specialist", "billing_manager", "support_agent", "operations", "auditor"];
type StaffRoleKey = (typeof STAFF_ROLES)[number];
/** At most two Platform Owners (§3.2). */
declare const MAX_PLATFORM_OWNERS = 2;
/** Staff permissions: the rows of the §3.2.1 matrix, named like Part 11 §11.10.3. */
declare const STAFF_PERMISSIONS: readonly ["dashboard.view", "tenants.view", "requests.view", "requests.manage", "requests.decide", "tenants.provision", "tenants.provision_enterprise", "tenants.update", "entitlements.manage", "entitlements.plan_change", "tenants.lifecycle", "tenants.terminate", "billing.view", "billing.manage", "billing.refund", "catalogue.view", "catalogue.edit", "catalogue.draft", "catalogue.publish", "catalogue.prices", "country_packs.view", "country_packs.edit", "country_packs.publish", "support.sessions", "break_glass", "communications.view", "communications.manage", "ops.view", "ops.manage", "staff.view", "staff.manage", "approvals.view", "audit.view", "audit.view_own", "audit.view_billing", "audit.view_ops", "audit.export"];
type StaffPermission = (typeof STAFF_PERMISSIONS)[number];
/** ● allowed outright · ◐ allowed only after a second eligible staff member approves. */
type StaffGrantMode = 'allow' | 'four_eyes';
type Row = Partial<Record<StaffRoleKey, StaffGrantMode>>;
/**
 * Part 03 §3.2.1, row by row. Two choices go beyond the table: publishing a template or a
 * country pack always needs a second approver, the Owner's included (§3.11 "Publishing requires
 * a second approver"; AC-P10); and audit visibility is split into all / own / billing / ops.
 */
declare const STAFF_MATRIX: Readonly<Record<StaffPermission, Row>>;
/** A staff member's permissions: the strongest mode any of their roles gives. */
declare function staffPermissionsOf(roles: readonly string[]): Partial<Record<StaffPermission, StaffGrantMode>>;
/**
 * The console's sidebar (Part 03 §3.3.2): an entry shows when the member holds any of its
 * permissions. Only screens that exist are listed; the rest arrive with their stages.
 */
declare const CONSOLE_MENU: readonly {
    group: string;
    entries: readonly {
        path: string;
        label: string;
        anyOf: readonly StaffPermission[];
    }[];
}[];
declare const StaffAccessSchema: z.ZodObject<{
    staff_id: z.ZodString;
    roles: z.ZodArray<z.ZodEnum<{
        platform_owner: "platform_owner";
        platform_admin: "platform_admin";
        onboarding_specialist: "onboarding_specialist";
        billing_manager: "billing_manager";
        support_agent: "support_agent";
        operations: "operations";
        auditor: "auditor";
    }>>;
    permissions: z.ZodRecord<z.ZodEnum<{
        "dashboard.view": "dashboard.view";
        "tenants.view": "tenants.view";
        "requests.view": "requests.view";
        "requests.manage": "requests.manage";
        "requests.decide": "requests.decide";
        "tenants.provision": "tenants.provision";
        "tenants.provision_enterprise": "tenants.provision_enterprise";
        "tenants.update": "tenants.update";
        "entitlements.manage": "entitlements.manage";
        "entitlements.plan_change": "entitlements.plan_change";
        "tenants.lifecycle": "tenants.lifecycle";
        "tenants.terminate": "tenants.terminate";
        "billing.view": "billing.view";
        "billing.manage": "billing.manage";
        "billing.refund": "billing.refund";
        "catalogue.view": "catalogue.view";
        "catalogue.edit": "catalogue.edit";
        "catalogue.draft": "catalogue.draft";
        "catalogue.publish": "catalogue.publish";
        "catalogue.prices": "catalogue.prices";
        "country_packs.view": "country_packs.view";
        "country_packs.edit": "country_packs.edit";
        "country_packs.publish": "country_packs.publish";
        "support.sessions": "support.sessions";
        break_glass: "break_glass";
        "communications.view": "communications.view";
        "communications.manage": "communications.manage";
        "ops.view": "ops.view";
        "ops.manage": "ops.manage";
        "staff.view": "staff.view";
        "staff.manage": "staff.manage";
        "approvals.view": "approvals.view";
        "audit.view": "audit.view";
        "audit.view_own": "audit.view_own";
        "audit.view_billing": "audit.view_billing";
        "audit.view_ops": "audit.view_ops";
        "audit.export": "audit.export";
    }> & z.core.$partial, z.ZodEnum<{
        allow: "allow";
        four_eyes: "four_eyes";
    }>>;
    menu: z.ZodArray<z.ZodObject<{
        group: z.ZodString;
        entries: z.ZodArray<z.ZodObject<{
            path: z.ZodString;
            label: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    badges: z.ZodRecord<z.ZodString, z.ZodNumber>;
    mfa_verified_at: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type StaffAccess = z.infer<typeof StaffAccessSchema>;
/** The console menu a staff member sees. */
declare function consoleMenuOf(permissions: Partial<Record<StaffPermission, StaffGrantMode>>): StaffAccess['menu'];

declare const GENERAL_BUSINESS: {
    key: string;
    version: string;
    name: string;
    industry: string;
    description: string;
    entitlements: string[];
    limits: Partial<Record<"users.max" | "branches.max" | "devices.max" | "devices.kiosks.max" | "pos.terminals.max" | "kds.screens.max" | "restaurant.waiter_devices.max" | "school.students.max" | "payroll.employees.max" | "storage.gb" | "messaging.sms.monthly" | "messaging.whatsapp.monthly" | "api.calls.daily", number>>;
    terminology: Partial<Record<"department" | "branch" | "customer" | "sales_invoice" | "item" | "employee" | "appointment", string>>;
    roles: {
        key: string;
        name: string;
        description: string;
        grants: {
            permission: string;
            scope: "own" | "assigned" | "team" | "department" | "branch" | "legal_entity" | "company";
            thresholds?: Record<string, number> | undefined;
        }[];
        owner?: boolean | undefined;
    }[];
    settings: Record<string, unknown>;
    wizard: ("menu" | "team" | "welcome" | "company_profile" | "localization" | "organization" | "finance_basics" | "industry_setup" | "review" | "service_modes" | "floors_tables" | "kitchen_stations" | "devices_printers" | "taxes_fiscal" | "payment_methods" | "service_charge_tips" | "academic_year" | "grade_levels" | "subjects" | "fee_structure" | "challan_settings" | "admission_settings" | "attendance_mode" | "grading_scale" | "parent_portal")[];
};

declare const RESTAURANT_CAFE: {
    key: string;
    version: string;
    name: string;
    industry: string;
    description: string;
    entitlements: string[];
    limits: Partial<Record<"users.max" | "branches.max" | "devices.max" | "devices.kiosks.max" | "pos.terminals.max" | "kds.screens.max" | "restaurant.waiter_devices.max" | "school.students.max" | "payroll.employees.max" | "storage.gb" | "messaging.sms.monthly" | "messaging.whatsapp.monthly" | "api.calls.daily", number>>;
    terminology: Partial<Record<"department" | "branch" | "customer" | "sales_invoice" | "item" | "employee" | "appointment", string>>;
    roles: {
        key: string;
        name: string;
        description: string;
        grants: {
            permission: string;
            scope: "own" | "assigned" | "team" | "department" | "branch" | "legal_entity" | "company";
            thresholds?: Record<string, number> | undefined;
        }[];
        owner?: boolean | undefined;
    }[];
    settings: Record<string, unknown>;
    wizard: ("menu" | "team" | "welcome" | "company_profile" | "localization" | "organization" | "finance_basics" | "industry_setup" | "review" | "service_modes" | "floors_tables" | "kitchen_stations" | "devices_printers" | "taxes_fiscal" | "payment_methods" | "service_charge_tips" | "academic_year" | "grade_levels" | "subjects" | "fee_structure" | "challan_settings" | "admission_settings" | "attendance_mode" | "grading_scale" | "parent_portal")[];
};

declare const SCHOOL_K12: {
    key: string;
    version: string;
    name: string;
    industry: string;
    description: string;
    entitlements: string[];
    limits: Partial<Record<"users.max" | "branches.max" | "devices.max" | "devices.kiosks.max" | "pos.terminals.max" | "kds.screens.max" | "restaurant.waiter_devices.max" | "school.students.max" | "payroll.employees.max" | "storage.gb" | "messaging.sms.monthly" | "messaging.whatsapp.monthly" | "api.calls.daily", number>>;
    terminology: Partial<Record<"department" | "branch" | "customer" | "sales_invoice" | "item" | "employee" | "appointment", string>>;
    roles: {
        key: string;
        name: string;
        description: string;
        grants: {
            permission: string;
            scope: "own" | "assigned" | "team" | "department" | "branch" | "legal_entity" | "company";
            thresholds?: Record<string, number> | undefined;
        }[];
        owner?: boolean | undefined;
    }[];
    settings: Record<string, unknown>;
    wizard: ("menu" | "team" | "welcome" | "company_profile" | "localization" | "organization" | "finance_basics" | "industry_setup" | "review" | "service_modes" | "floors_tables" | "kitchen_stations" | "devices_printers" | "taxes_fiscal" | "payment_methods" | "service_charge_tips" | "academic_year" | "grade_levels" | "subjects" | "fee_structure" | "challan_settings" | "admission_settings" | "attendance_mode" | "grading_scale" | "parent_portal")[];
};

/** Concepts whose labels a terminology pack renames (Part 02 §2.14). */
declare const TERM_CONCEPTS: readonly ["branch", "customer", "sales_invoice", "item", "employee", "department", "appointment"];
/** Set-up wizard steps (Part 04 §4.3.1 common, §4.3.2 per industry). */
declare const WIZARD_STEPS: readonly ["welcome", "company_profile", "localization", "organization", "finance_basics", "industry_setup", "team", "review", "service_modes", "floors_tables", "menu", "kitchen_stations", "devices_printers", "taxes_fiscal", "payment_methods", "service_charge_tips", "academic_year", "grade_levels", "subjects", "fee_structure", "challan_settings", "admission_settings", "attendance_mode", "grading_scale", "parent_portal"];
declare const TEMPLATE_STATUSES: readonly ["draft", "in_review", "published", "deprecated"];
type TemplateStatus = (typeof TEMPLATE_STATUSES)[number];
declare const SEMVER: RegExp;
declare const RoleTemplateSchema: z.ZodObject<{
    key: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    owner: z.ZodOptional<z.ZodBoolean>;
    grants: z.ZodArray<z.ZodObject<{
        permission: z.ZodString;
        scope: z.ZodEnum<{
            own: "own";
            assigned: "assigned";
            team: "team";
            department: "department";
            branch: "branch";
            legal_entity: "legal_entity";
            company: "company";
        }>;
        thresholds: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type RoleTemplate = z.infer<typeof RoleTemplateSchema>;
declare const TemplateDefinitionSchema: z.ZodObject<{
    key: z.ZodString;
    version: z.ZodString;
    name: z.ZodString;
    industry: z.ZodString;
    description: z.ZodString;
    entitlements: z.ZodArray<z.ZodString>;
    limits: z.ZodRecord<z.ZodEnum<{
        "users.max": "users.max";
        "branches.max": "branches.max";
        "devices.max": "devices.max";
        "devices.kiosks.max": "devices.kiosks.max";
        "pos.terminals.max": "pos.terminals.max";
        "kds.screens.max": "kds.screens.max";
        "restaurant.waiter_devices.max": "restaurant.waiter_devices.max";
        "school.students.max": "school.students.max";
        "payroll.employees.max": "payroll.employees.max";
        "storage.gb": "storage.gb";
        "messaging.sms.monthly": "messaging.sms.monthly";
        "messaging.whatsapp.monthly": "messaging.whatsapp.monthly";
        "api.calls.daily": "api.calls.daily";
    }> & z.core.$partial, z.ZodNumber>;
    terminology: z.ZodRecord<z.ZodEnum<{
        department: "department";
        branch: "branch";
        customer: "customer";
        sales_invoice: "sales_invoice";
        item: "item";
        employee: "employee";
        appointment: "appointment";
    }> & z.core.$partial, z.ZodString>;
    roles: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        name: z.ZodString;
        description: z.ZodString;
        owner: z.ZodOptional<z.ZodBoolean>;
        grants: z.ZodArray<z.ZodObject<{
            permission: z.ZodString;
            scope: z.ZodEnum<{
                own: "own";
                assigned: "assigned";
                team: "team";
                department: "department";
                branch: "branch";
                legal_entity: "legal_entity";
                company: "company";
            }>;
            thresholds: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    settings: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    wizard: z.ZodArray<z.ZodEnum<{
        menu: "menu";
        team: "team";
        welcome: "welcome";
        company_profile: "company_profile";
        localization: "localization";
        organization: "organization";
        finance_basics: "finance_basics";
        industry_setup: "industry_setup";
        review: "review";
        service_modes: "service_modes";
        floors_tables: "floors_tables";
        kitchen_stations: "kitchen_stations";
        devices_printers: "devices_printers";
        taxes_fiscal: "taxes_fiscal";
        payment_methods: "payment_methods";
        service_charge_tips: "service_charge_tips";
        academic_year: "academic_year";
        grade_levels: "grade_levels";
        subjects: "subjects";
        fee_structure: "fee_structure";
        challan_settings: "challan_settings";
        admission_settings: "admission_settings";
        attendance_mode: "attendance_mode";
        grading_scale: "grading_scale";
        parent_portal: "parent_portal";
    }>>;
}, z.core.$strip>;
type TemplateDefinition = z.infer<typeof TemplateDefinitionSchema>;
/** The features a template's company ends up with: its entitlements plus the always-on core. */
declare function templateFeatures(definition: Pick<TemplateDefinition, 'entitlements'>, catalogue?: Catalogue): Set<string>;
/**
 * Everything wrong with a template; empty when it can be published. Checks keys against the
 * registry, that every entitlement's hard requirements are entitled too, and that every role
 * grant is unlocked by an entitled feature and uses a scope that feature allows.
 */
declare function templateProblems(definition: TemplateDefinition, catalogue?: Catalogue): string[];
/** [resource, actions or '*', scope, thresholds?]; resource is "module.resource" or "module.*". */
type GrantSpec = [string, readonly string[] | '*', ScopeType, Record<string, number>?];
type RoleSpec = Omit<RoleTemplate, 'grants'> & {
    specs: readonly GrantSpec[];
};
declare function role(key: string, name: string, description: string, specs: readonly GrantSpec[]): RoleSpec;
/**
 * A template from role specs: each spec becomes the permission keys it names, kept only where
 * an entitled feature unlocks the permission and allows the scope. Writing roles this way keeps
 * them right when the registry grows; the stored definition lists every grant explicitly.
 */
declare function buildTemplate(input: Omit<TemplateDefinition, 'roles'> & {
    roles: readonly RoleSpec[];
}, catalogue?: Catalogue): TemplateDefinition;
/** What changed between two versions of a template, for the console's diff (§3.11). */
declare function templateDiff(before: TemplateDefinition, after: TemplateDefinition): {
    entitlements: {
        added: string[];
        removed: string[];
    };
    limits: {
        key: string;
        before: number | null;
        after: number | null;
    }[];
    roles: {
        added: string[];
        removed: string[];
        changed: {
            key: string;
            added: string[];
            removed: string[];
        }[];
    };
    terminology: string[];
    settings: string[];
    wizard: boolean;
};

/** The templates shipped with the product (Phase 0 exit criteria, Part 12 §12.9). */
declare const SHIPPED_TEMPLATES: readonly [{
    key: string;
    version: string;
    name: string;
    industry: string;
    description: string;
    entitlements: string[];
    limits: Partial<Record<"users.max" | "branches.max" | "devices.max" | "devices.kiosks.max" | "pos.terminals.max" | "kds.screens.max" | "restaurant.waiter_devices.max" | "school.students.max" | "payroll.employees.max" | "storage.gb" | "messaging.sms.monthly" | "messaging.whatsapp.monthly" | "api.calls.daily", number>>;
    terminology: Partial<Record<"department" | "branch" | "customer" | "sales_invoice" | "item" | "employee" | "appointment", string>>;
    roles: {
        key: string;
        name: string;
        description: string;
        grants: {
            permission: string;
            scope: "own" | "assigned" | "team" | "department" | "branch" | "legal_entity" | "company";
            thresholds?: Record<string, number> | undefined;
        }[];
        owner?: boolean | undefined;
    }[];
    settings: Record<string, unknown>;
    wizard: ("menu" | "team" | "welcome" | "company_profile" | "localization" | "organization" | "finance_basics" | "industry_setup" | "review" | "service_modes" | "floors_tables" | "kitchen_stations" | "devices_printers" | "taxes_fiscal" | "payment_methods" | "service_charge_tips" | "academic_year" | "grade_levels" | "subjects" | "fee_structure" | "challan_settings" | "admission_settings" | "attendance_mode" | "grading_scale" | "parent_portal")[];
}, {
    key: string;
    version: string;
    name: string;
    industry: string;
    description: string;
    entitlements: string[];
    limits: Partial<Record<"users.max" | "branches.max" | "devices.max" | "devices.kiosks.max" | "pos.terminals.max" | "kds.screens.max" | "restaurant.waiter_devices.max" | "school.students.max" | "payroll.employees.max" | "storage.gb" | "messaging.sms.monthly" | "messaging.whatsapp.monthly" | "api.calls.daily", number>>;
    terminology: Partial<Record<"department" | "branch" | "customer" | "sales_invoice" | "item" | "employee" | "appointment", string>>;
    roles: {
        key: string;
        name: string;
        description: string;
        grants: {
            permission: string;
            scope: "own" | "assigned" | "team" | "department" | "branch" | "legal_entity" | "company";
            thresholds?: Record<string, number> | undefined;
        }[];
        owner?: boolean | undefined;
    }[];
    settings: Record<string, unknown>;
    wizard: ("menu" | "team" | "welcome" | "company_profile" | "localization" | "organization" | "finance_basics" | "industry_setup" | "review" | "service_modes" | "floors_tables" | "kitchen_stations" | "devices_printers" | "taxes_fiscal" | "payment_methods" | "service_charge_tips" | "academic_year" | "grade_levels" | "subjects" | "fee_structure" | "challan_settings" | "admission_settings" | "attendance_mode" | "grading_scale" | "parent_portal")[];
}, {
    key: string;
    version: string;
    name: string;
    industry: string;
    description: string;
    entitlements: string[];
    limits: Partial<Record<"users.max" | "branches.max" | "devices.max" | "devices.kiosks.max" | "pos.terminals.max" | "kds.screens.max" | "restaurant.waiter_devices.max" | "school.students.max" | "payroll.employees.max" | "storage.gb" | "messaging.sms.monthly" | "messaging.whatsapp.monthly" | "api.calls.daily", number>>;
    terminology: Partial<Record<"department" | "branch" | "customer" | "sales_invoice" | "item" | "employee" | "appointment", string>>;
    roles: {
        key: string;
        name: string;
        description: string;
        grants: {
            permission: string;
            scope: "own" | "assigned" | "team" | "department" | "branch" | "legal_entity" | "company";
            thresholds?: Record<string, number> | undefined;
        }[];
        owner?: boolean | undefined;
    }[];
    settings: Record<string, unknown>;
    wizard: ("menu" | "team" | "welcome" | "company_profile" | "localization" | "organization" | "finance_basics" | "industry_setup" | "review" | "service_modes" | "floors_tables" | "kitchen_stations" | "devices_printers" | "taxes_fiscal" | "payment_methods" | "service_charge_tips" | "academic_year" | "grade_levels" | "subjects" | "fee_structure" | "challan_settings" | "admission_settings" | "attendance_mode" | "grading_scale" | "parent_portal")[];
}];

declare const CountryPackDataSchema: z.ZodObject<{
    name: z.ZodString;
    currency: z.ZodString;
    timezone: z.ZodString;
    fiscal_year_start_month: z.ZodNumber;
    languages: z.ZodArray<z.ZodString>;
    id_formats: z.ZodRecord<z.ZodString, z.ZodObject<{
        label: z.ZodString;
        pattern: z.ZodString;
        example: z.ZodString;
    }, z.core.$strip>>;
    holidays: z.ZodArray<z.ZodObject<{
        date: z.ZodString;
        name: z.ZodString;
        tentative: z.ZodBoolean;
    }, z.core.$strip>>;
    tax: z.ZodNull;
}, z.core.$strip>;
type CountryPackData = z.infer<typeof CountryPackDataSchema>;
/** Every id format pattern compiles and accepts its own example. */
declare function countryPackProblems(data: CountryPackData): string[];
/**
 * Pakistan 1.0 (fiscal year 2026–27). Fixed-date public holidays are certain; Islamic holidays
 * follow the moon and the federal notification, so their dates here are estimates marked
 * tentative until the government announces them.
 */
declare const PAKISTAN_1_0: {
    country: 'PK';
    version: '1.0';
    effective_from: string;
    data: CountryPackData;
};

declare const StaffMemberSchema: z.ZodObject<{
    id: z.ZodString;
    email: z.ZodString;
    name: z.ZodString;
    status: z.ZodEnum<{
        active: "active";
        invited: "invited";
        suspended: "suspended";
        removed: "removed";
    }>;
    roles: z.ZodArray<z.ZodEnum<{
        platform_owner: "platform_owner";
        platform_admin: "platform_admin";
        onboarding_specialist: "onboarding_specialist";
        billing_manager: "billing_manager";
        support_agent: "support_agent";
        operations: "operations";
        auditor: "auditor";
    }>>;
    last_sign_in_at: z.ZodNullable<z.ZodString>;
    created_at: z.ZodString;
}, z.core.$strip>;
type StaffMember = z.infer<typeof StaffMemberSchema>;
declare const StaffListSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        email: z.ZodString;
        name: z.ZodString;
        status: z.ZodEnum<{
            active: "active";
            invited: "invited";
            suspended: "suspended";
            removed: "removed";
        }>;
        roles: z.ZodArray<z.ZodEnum<{
            platform_owner: "platform_owner";
            platform_admin: "platform_admin";
            onboarding_specialist: "onboarding_specialist";
            billing_manager: "billing_manager";
            support_agent: "support_agent";
            operations: "operations";
            auditor: "auditor";
        }>>;
        last_sign_in_at: z.ZodNullable<z.ZodString>;
        created_at: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const InviteStaffRequestSchema: z.ZodObject<{
    email: z.ZodString;
    name: z.ZodString;
    roles: z.ZodArray<z.ZodEnum<{
        platform_owner: "platform_owner";
        platform_admin: "platform_admin";
        onboarding_specialist: "onboarding_specialist";
        billing_manager: "billing_manager";
        support_agent: "support_agent";
        operations: "operations";
        auditor: "auditor";
    }>>;
    reason: z.ZodString;
}, z.core.$strip>;
declare const StaffRolesRequestSchema: z.ZodObject<{
    roles: z.ZodArray<z.ZodEnum<{
        platform_owner: "platform_owner";
        platform_admin: "platform_admin";
        onboarding_specialist: "onboarding_specialist";
        billing_manager: "billing_manager";
        support_agent: "support_agent";
        operations: "operations";
        auditor: "auditor";
    }>>;
    reason: z.ZodString;
}, z.core.$strip>;
declare const StaffDeactivateRequestSchema: z.ZodObject<{
    reason: z.ZodString;
}, z.core.$strip>;
declare const CatalogueFeatureViewSchema: z.ZodObject<{
    key: z.ZodString;
    name: z.ZodString;
    display_name: z.ZodNullable<z.ZodString>;
    description: z.ZodNullable<z.ZodString>;
    icon: z.ZodNullable<z.ZodString>;
    display_order: z.ZodNullable<z.ZodNumber>;
    countries: z.ZodArray<z.ZodString>;
    status: z.ZodEnum<{
        ga: "ga";
        beta: "beta";
        preview: "preview";
        deprecated: "deprecated";
    }>;
    status_override: z.ZodNullable<z.ZodEnum<{
        ga: "ga";
        beta: "beta";
        preview: "preview";
        deprecated: "deprecated";
    }>>;
    release: z.ZodString;
    always_on: z.ZodBoolean;
    requires: z.ZodArray<z.ZodString>;
    permissions: z.ZodNumber;
}, z.core.$strip>;
declare const CatalogueModuleViewSchema: z.ZodObject<{
    key: z.ZodString;
    name: z.ZodString;
    display_name: z.ZodNullable<z.ZodString>;
    description: z.ZodNullable<z.ZodString>;
    icon: z.ZodNullable<z.ZodString>;
    display_order: z.ZodNullable<z.ZodNumber>;
    category: z.ZodString;
    group: z.ZodString;
    status: z.ZodEnum<{
        ga: "ga";
        beta: "beta";
        preview: "preview";
        deprecated: "deprecated";
    }>;
    features: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        name: z.ZodString;
        display_name: z.ZodNullable<z.ZodString>;
        description: z.ZodNullable<z.ZodString>;
        icon: z.ZodNullable<z.ZodString>;
        display_order: z.ZodNullable<z.ZodNumber>;
        countries: z.ZodArray<z.ZodString>;
        status: z.ZodEnum<{
            ga: "ga";
            beta: "beta";
            preview: "preview";
            deprecated: "deprecated";
        }>;
        status_override: z.ZodNullable<z.ZodEnum<{
            ga: "ga";
            beta: "beta";
            preview: "preview";
            deprecated: "deprecated";
        }>>;
        release: z.ZodString;
        always_on: z.ZodBoolean;
        requires: z.ZodArray<z.ZodString>;
        permissions: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const CatalogueModulesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        name: z.ZodString;
        display_name: z.ZodNullable<z.ZodString>;
        description: z.ZodNullable<z.ZodString>;
        icon: z.ZodNullable<z.ZodString>;
        display_order: z.ZodNullable<z.ZodNumber>;
        category: z.ZodString;
        group: z.ZodString;
        status: z.ZodEnum<{
            ga: "ga";
            beta: "beta";
            preview: "preview";
            deprecated: "deprecated";
        }>;
        features: z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            name: z.ZodString;
            display_name: z.ZodNullable<z.ZodString>;
            description: z.ZodNullable<z.ZodString>;
            icon: z.ZodNullable<z.ZodString>;
            display_order: z.ZodNullable<z.ZodNumber>;
            countries: z.ZodArray<z.ZodString>;
            status: z.ZodEnum<{
                ga: "ga";
                beta: "beta";
                preview: "preview";
                deprecated: "deprecated";
            }>;
            status_override: z.ZodNullable<z.ZodEnum<{
                ga: "ga";
                beta: "beta";
                preview: "preview";
                deprecated: "deprecated";
            }>>;
            release: z.ZodString;
            always_on: z.ZodBoolean;
            requires: z.ZodArray<z.ZodString>;
            permissions: z.ZodNumber;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const ModuleDisplayPatchSchema: z.ZodObject<{
    reason: z.ZodString;
    display_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    icon: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    display_order: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, z.core.$strip>;
declare const FeatureDisplayPatchSchema: z.ZodObject<{
    countries: z.ZodOptional<z.ZodArray<z.ZodString>>;
    status_override: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
        ga: "ga";
        beta: "beta";
        preview: "preview";
        deprecated: "deprecated";
    }>>>;
    reason: z.ZodString;
    display_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    icon: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    display_order: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, z.core.$strip>;
/** Prices per currency and billing period, in the currency's major unit: { PKR: { monthly: 4900 } }. */
declare const PricesSchema: z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodEnum<{
    monthly: "monthly";
    quarterly: "quarterly";
    yearly: "yearly";
}> & z.core.$partial, z.ZodNumber>>;
declare const PlanSchema: z.ZodObject<{
    key: z.ZodString;
    kind: z.ZodEnum<{
        plan: "plan";
        addon: "addon";
    }>;
    name: z.ZodString;
    tier: z.ZodNullable<z.ZodNumber>;
    limits: z.ZodRecord<z.ZodString, z.ZodNumber>;
    feature_keys: z.ZodArray<z.ZodString>;
    prices: z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodEnum<{
        monthly: "monthly";
        quarterly: "quarterly";
        yearly: "yearly";
    }> & z.core.$partial, z.ZodNumber>>;
    visibility: z.ZodEnum<{
        public: "public";
        private: "private";
    }>;
    effective_from: z.ZodString;
    archived_at: z.ZodNullable<z.ZodString>;
    version: z.ZodNumber;
}, z.core.$strip>;
type PlanView = z.infer<typeof PlanSchema>;
declare const PlansSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        kind: z.ZodEnum<{
            plan: "plan";
            addon: "addon";
        }>;
        name: z.ZodString;
        tier: z.ZodNullable<z.ZodNumber>;
        limits: z.ZodRecord<z.ZodString, z.ZodNumber>;
        feature_keys: z.ZodArray<z.ZodString>;
        prices: z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodEnum<{
            monthly: "monthly";
            quarterly: "quarterly";
            yearly: "yearly";
        }> & z.core.$partial, z.ZodNumber>>;
        visibility: z.ZodEnum<{
            public: "public";
            private: "private";
        }>;
        effective_from: z.ZodString;
        archived_at: z.ZodNullable<z.ZodString>;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const PlanUpsertSchema: z.ZodObject<{
    key: z.ZodString;
    kind: z.ZodEnum<{
        plan: "plan";
        addon: "addon";
    }>;
    name: z.ZodString;
    tier: z.ZodNullable<z.ZodNumber>;
    limits: z.ZodRecord<z.ZodString, z.ZodNumber>;
    feature_keys: z.ZodArray<z.ZodString>;
    prices: z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodEnum<{
        monthly: "monthly";
        quarterly: "quarterly";
        yearly: "yearly";
    }> & z.core.$partial, z.ZodNumber>>;
    visibility: z.ZodEnum<{
        public: "public";
        private: "private";
    }>;
    effective_from: z.ZodOptional<z.ZodString>;
    reason: z.ZodString;
}, z.core.$strip>;
declare const PlanPricesRequestSchema: z.ZodObject<{
    prices: z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodEnum<{
        monthly: "monthly";
        quarterly: "quarterly";
        yearly: "yearly";
    }> & z.core.$partial, z.ZodNumber>>;
    reason: z.ZodString;
}, z.core.$strip>;
declare const ArchiveRequestSchema: z.ZodObject<{
    reason: z.ZodString;
}, z.core.$strip>;
declare const TemplateSummarySchema: z.ZodObject<{
    key: z.ZodString;
    version: z.ZodString;
    status: z.ZodEnum<{
        deprecated: "deprecated";
        draft: "draft";
        in_review: "in_review";
        published: "published";
    }>;
    name: z.ZodString;
    industry: z.ZodString;
    roles: z.ZodNumber;
    entitlements: z.ZodNumber;
    published_at: z.ZodNullable<z.ZodString>;
    published_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    updated_at: z.ZodString;
    revision: z.ZodNumber;
}, z.core.$strip>;
declare const TemplatesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        version: z.ZodString;
        status: z.ZodEnum<{
            deprecated: "deprecated";
            draft: "draft";
            in_review: "in_review";
            published: "published";
        }>;
        name: z.ZodString;
        industry: z.ZodString;
        roles: z.ZodNumber;
        entitlements: z.ZodNumber;
        published_at: z.ZodNullable<z.ZodString>;
        published_by: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        updated_at: z.ZodString;
        revision: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const TemplateDetailSchema: z.ZodObject<{
    key: z.ZodString;
    version: z.ZodString;
    status: z.ZodEnum<{
        deprecated: "deprecated";
        draft: "draft";
        in_review: "in_review";
        published: "published";
    }>;
    name: z.ZodString;
    industry: z.ZodString;
    roles: z.ZodNumber;
    entitlements: z.ZodNumber;
    published_at: z.ZodNullable<z.ZodString>;
    published_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    updated_at: z.ZodString;
    revision: z.ZodNumber;
    definition: z.ZodObject<{
        key: z.ZodString;
        version: z.ZodString;
        name: z.ZodString;
        industry: z.ZodString;
        description: z.ZodString;
        entitlements: z.ZodArray<z.ZodString>;
        limits: z.ZodRecord<z.ZodEnum<{
            "users.max": "users.max";
            "branches.max": "branches.max";
            "devices.max": "devices.max";
            "devices.kiosks.max": "devices.kiosks.max";
            "pos.terminals.max": "pos.terminals.max";
            "kds.screens.max": "kds.screens.max";
            "restaurant.waiter_devices.max": "restaurant.waiter_devices.max";
            "school.students.max": "school.students.max";
            "payroll.employees.max": "payroll.employees.max";
            "storage.gb": "storage.gb";
            "messaging.sms.monthly": "messaging.sms.monthly";
            "messaging.whatsapp.monthly": "messaging.whatsapp.monthly";
            "api.calls.daily": "api.calls.daily";
        }> & z.core.$partial, z.ZodNumber>;
        terminology: z.ZodRecord<z.ZodEnum<{
            department: "department";
            branch: "branch";
            customer: "customer";
            sales_invoice: "sales_invoice";
            item: "item";
            employee: "employee";
            appointment: "appointment";
        }> & z.core.$partial, z.ZodString>;
        roles: z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            name: z.ZodString;
            description: z.ZodString;
            owner: z.ZodOptional<z.ZodBoolean>;
            grants: z.ZodArray<z.ZodObject<{
                permission: z.ZodString;
                scope: z.ZodEnum<{
                    own: "own";
                    assigned: "assigned";
                    team: "team";
                    department: "department";
                    branch: "branch";
                    legal_entity: "legal_entity";
                    company: "company";
                }>;
                thresholds: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        settings: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        wizard: z.ZodArray<z.ZodEnum<{
            menu: "menu";
            team: "team";
            welcome: "welcome";
            company_profile: "company_profile";
            localization: "localization";
            organization: "organization";
            finance_basics: "finance_basics";
            industry_setup: "industry_setup";
            review: "review";
            service_modes: "service_modes";
            floors_tables: "floors_tables";
            kitchen_stations: "kitchen_stations";
            devices_printers: "devices_printers";
            taxes_fiscal: "taxes_fiscal";
            payment_methods: "payment_methods";
            service_charge_tips: "service_charge_tips";
            academic_year: "academic_year";
            grade_levels: "grade_levels";
            subjects: "subjects";
            fee_structure: "fee_structure";
            challan_settings: "challan_settings";
            admission_settings: "admission_settings";
            attendance_mode: "attendance_mode";
            grading_scale: "grading_scale";
            parent_portal: "parent_portal";
        }>>;
    }, z.core.$strip>;
    problems: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
type TemplateDetail = z.infer<typeof TemplateDetailSchema>;
declare const TemplateDraftCreateSchema: z.ZodObject<{
    version: z.ZodString;
    from_version: z.ZodString;
    reason: z.ZodString;
}, z.core.$strip>;
declare const TemplateDraftUpdateSchema: z.ZodObject<{
    definition: z.ZodObject<{
        key: z.ZodString;
        version: z.ZodString;
        name: z.ZodString;
        industry: z.ZodString;
        description: z.ZodString;
        entitlements: z.ZodArray<z.ZodString>;
        limits: z.ZodRecord<z.ZodEnum<{
            "users.max": "users.max";
            "branches.max": "branches.max";
            "devices.max": "devices.max";
            "devices.kiosks.max": "devices.kiosks.max";
            "pos.terminals.max": "pos.terminals.max";
            "kds.screens.max": "kds.screens.max";
            "restaurant.waiter_devices.max": "restaurant.waiter_devices.max";
            "school.students.max": "school.students.max";
            "payroll.employees.max": "payroll.employees.max";
            "storage.gb": "storage.gb";
            "messaging.sms.monthly": "messaging.sms.monthly";
            "messaging.whatsapp.monthly": "messaging.whatsapp.monthly";
            "api.calls.daily": "api.calls.daily";
        }> & z.core.$partial, z.ZodNumber>;
        terminology: z.ZodRecord<z.ZodEnum<{
            department: "department";
            branch: "branch";
            customer: "customer";
            sales_invoice: "sales_invoice";
            item: "item";
            employee: "employee";
            appointment: "appointment";
        }> & z.core.$partial, z.ZodString>;
        roles: z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            name: z.ZodString;
            description: z.ZodString;
            owner: z.ZodOptional<z.ZodBoolean>;
            grants: z.ZodArray<z.ZodObject<{
                permission: z.ZodString;
                scope: z.ZodEnum<{
                    own: "own";
                    assigned: "assigned";
                    team: "team";
                    department: "department";
                    branch: "branch";
                    legal_entity: "legal_entity";
                    company: "company";
                }>;
                thresholds: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        settings: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        wizard: z.ZodArray<z.ZodEnum<{
            menu: "menu";
            team: "team";
            welcome: "welcome";
            company_profile: "company_profile";
            localization: "localization";
            organization: "organization";
            finance_basics: "finance_basics";
            industry_setup: "industry_setup";
            review: "review";
            service_modes: "service_modes";
            floors_tables: "floors_tables";
            kitchen_stations: "kitchen_stations";
            devices_printers: "devices_printers";
            taxes_fiscal: "taxes_fiscal";
            payment_methods: "payment_methods";
            service_charge_tips: "service_charge_tips";
            academic_year: "academic_year";
            grade_levels: "grade_levels";
            subjects: "subjects";
            fee_structure: "fee_structure";
            challan_settings: "challan_settings";
            admission_settings: "admission_settings";
            attendance_mode: "attendance_mode";
            grading_scale: "grading_scale";
            parent_portal: "parent_portal";
        }>>;
    }, z.core.$strip>;
    reason: z.ZodString;
}, z.core.$strip>;
declare const TemplateDiffSchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    entitlements: z.ZodObject<{
        added: z.ZodArray<z.ZodString>;
        removed: z.ZodArray<z.ZodString>;
    }, z.core.$strip>;
    limits: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        before: z.ZodNullable<z.ZodNumber>;
        after: z.ZodNullable<z.ZodNumber>;
    }, z.core.$strip>>;
    roles: z.ZodObject<{
        added: z.ZodArray<z.ZodString>;
        removed: z.ZodArray<z.ZodString>;
        changed: z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            added: z.ZodArray<z.ZodString>;
            removed: z.ZodArray<z.ZodString>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    terminology: z.ZodArray<z.ZodString>;
    settings: z.ZodArray<z.ZodString>;
    wizard: z.ZodBoolean;
}, z.core.$strip>;
declare const CountryPackSummarySchema: z.ZodObject<{
    country: z.ZodString;
    version: z.ZodString;
    status: z.ZodEnum<{
        deprecated: "deprecated";
        draft: "draft";
        in_review: "in_review";
        published: "published";
    }>;
    name: z.ZodString;
    effective_from: z.ZodString;
    published_at: z.ZodNullable<z.ZodString>;
    published_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    updated_at: z.ZodString;
    revision: z.ZodNumber;
}, z.core.$strip>;
declare const CountryPacksSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        country: z.ZodString;
        version: z.ZodString;
        status: z.ZodEnum<{
            deprecated: "deprecated";
            draft: "draft";
            in_review: "in_review";
            published: "published";
        }>;
        name: z.ZodString;
        effective_from: z.ZodString;
        published_at: z.ZodNullable<z.ZodString>;
        published_by: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        updated_at: z.ZodString;
        revision: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const CountryPackDetailSchema: z.ZodObject<{
    country: z.ZodString;
    version: z.ZodString;
    status: z.ZodEnum<{
        deprecated: "deprecated";
        draft: "draft";
        in_review: "in_review";
        published: "published";
    }>;
    name: z.ZodString;
    effective_from: z.ZodString;
    published_at: z.ZodNullable<z.ZodString>;
    published_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    updated_at: z.ZodString;
    revision: z.ZodNumber;
    data: z.ZodObject<{
        name: z.ZodString;
        currency: z.ZodString;
        timezone: z.ZodString;
        fiscal_year_start_month: z.ZodNumber;
        languages: z.ZodArray<z.ZodString>;
        id_formats: z.ZodRecord<z.ZodString, z.ZodObject<{
            label: z.ZodString;
            pattern: z.ZodString;
            example: z.ZodString;
        }, z.core.$strip>>;
        holidays: z.ZodArray<z.ZodObject<{
            date: z.ZodString;
            name: z.ZodString;
            tentative: z.ZodBoolean;
        }, z.core.$strip>>;
        tax: z.ZodNull;
    }, z.core.$strip>;
    problems: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
declare const CountryPackDraftCreateSchema: z.ZodObject<{
    version: z.ZodString;
    from_version: z.ZodString;
    reason: z.ZodString;
}, z.core.$strip>;
declare const CountryPackDraftUpdateSchema: z.ZodObject<{
    effective_from: z.ZodString;
    data: z.ZodObject<{
        name: z.ZodString;
        currency: z.ZodString;
        timezone: z.ZodString;
        fiscal_year_start_month: z.ZodNumber;
        languages: z.ZodArray<z.ZodString>;
        id_formats: z.ZodRecord<z.ZodString, z.ZodObject<{
            label: z.ZodString;
            pattern: z.ZodString;
            example: z.ZodString;
        }, z.core.$strip>>;
        holidays: z.ZodArray<z.ZodObject<{
            date: z.ZodString;
            name: z.ZodString;
            tentative: z.ZodBoolean;
        }, z.core.$strip>>;
        tax: z.ZodNull;
    }, z.core.$strip>;
    reason: z.ZodString;
}, z.core.$strip>;
declare const APPROVAL_ACTIONS: readonly ["template.publish", "country_pack.publish", "plan.prices"];
type ApprovalAction = (typeof APPROVAL_ACTIONS)[number];
declare const ApprovalSchema: z.ZodObject<{
    id: z.ZodString;
    action: z.ZodEnum<{
        "template.publish": "template.publish";
        "country_pack.publish": "country_pack.publish";
        "plan.prices": "plan.prices";
    }>;
    target_type: z.ZodString;
    target_id: z.ZodString;
    payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    reason: z.ZodString;
    status: z.ZodEnum<{
        pending: "pending";
        approved: "approved";
        rejected: "rejected";
        cancelled: "cancelled";
        expired: "expired";
    }>;
    requested_by: z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    requested_at: z.ZodString;
    expires_at: z.ZodString;
    decided_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    decided_at: z.ZodNullable<z.ZodString>;
    decision_note: z.ZodNullable<z.ZodString>;
    can_decide: z.ZodBoolean;
}, z.core.$strip>;
type Approval = z.infer<typeof ApprovalSchema>;
declare const ApprovalsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        action: z.ZodEnum<{
            "template.publish": "template.publish";
            "country_pack.publish": "country_pack.publish";
            "plan.prices": "plan.prices";
        }>;
        target_type: z.ZodString;
        target_id: z.ZodString;
        payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        reason: z.ZodString;
        status: z.ZodEnum<{
            pending: "pending";
            approved: "approved";
            rejected: "rejected";
            cancelled: "cancelled";
            expired: "expired";
        }>;
        requested_by: z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        requested_at: z.ZodString;
        expires_at: z.ZodString;
        decided_by: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        decided_at: z.ZodNullable<z.ZodString>;
        decision_note: z.ZodNullable<z.ZodString>;
        can_decide: z.ZodBoolean;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const PublishRequestSchema: z.ZodObject<{
    reason: z.ZodString;
}, z.core.$strip>;
declare const ApprovalDecisionSchema: z.ZodObject<{
    note: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const ApprovalRejectSchema: z.ZodObject<{
    note: z.ZodString;
}, z.core.$strip>;
declare const AuditEntrySchema: z.ZodObject<{
    seq: z.ZodString;
    id: z.ZodString;
    at: z.ZodString;
    actor: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    action: z.ZodString;
    target_tenant_id: z.ZodNullable<z.ZodString>;
    target_type: z.ZodNullable<z.ZodString>;
    target_id: z.ZodNullable<z.ZodString>;
    before: z.ZodNullable<z.ZodUnknown>;
    after: z.ZodNullable<z.ZodUnknown>;
    reason: z.ZodNullable<z.ZodString>;
    correlation_id: z.ZodNullable<z.ZodString>;
    result: z.ZodEnum<{
        success: "success";
        failure: "failure";
    }>;
}, z.core.$strip>;
type AuditEntry = z.infer<typeof AuditEntrySchema>;
declare const AuditPageSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        seq: z.ZodString;
        id: z.ZodString;
        at: z.ZodString;
        actor: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        action: z.ZodString;
        target_tenant_id: z.ZodNullable<z.ZodString>;
        target_type: z.ZodNullable<z.ZodString>;
        target_id: z.ZodNullable<z.ZodString>;
        before: z.ZodNullable<z.ZodUnknown>;
        after: z.ZodNullable<z.ZodUnknown>;
        reason: z.ZodNullable<z.ZodString>;
        correlation_id: z.ZodNullable<z.ZodString>;
        result: z.ZodEnum<{
            success: "success";
            failure: "failure";
        }>;
    }, z.core.$strip>>;
    next_cursor: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
declare const AuditQuerySchema: z.ZodObject<{
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    cursor: z.ZodOptional<z.ZodString>;
    actor: z.ZodOptional<z.ZodString>;
    action: z.ZodOptional<z.ZodString>;
    target_type: z.ZodOptional<z.ZodString>;
    target_id: z.ZodOptional<z.ZodString>;
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const ConsoleSearchSchema: z.ZodObject<{
    tenants: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        slug: z.ZodString;
        display_name: z.ZodString;
        status: z.ZodString;
    }, z.core.$strip>>;
    pages: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        label: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** A console change either ran, or waits for a second approver (◐). */
declare const ChangeResultSchema: z.ZodUnion<readonly [z.ZodObject<{
    status: z.ZodLiteral<"done">;
}, z.core.$strip>, z.ZodObject<{
    status: z.ZodLiteral<"pending">;
    approval_id: z.ZodString;
}, z.core.$strip>]>;
type ChangeResult = z.infer<typeof ChangeResultSchema>;

declare const PARTY_KINDS: readonly ["person", "organization"];
type PartyKind = (typeof PARTY_KINDS)[number];
declare const PARTY_STATUSES: readonly ["active", "inactive"];
type PartyStatus = (typeof PARTY_STATUSES)[number];
declare const PARTY_ROLES: readonly ["customer", "supplier"];
type PartyRole = (typeof PARTY_ROLES)[number];
declare const ADDRESS_KINDS: readonly ["billing", "shipping", "office", "home", "other"];
type AddressKind = (typeof ADDRESS_KINDS)[number];
/** Fields compared to find a possible duplicate (§6.2.1: phone, e-mail, CNIC and name). */
declare const DUPLICATE_REASONS: readonly ["name", "email", "phone", "national_id"];
type DuplicateReason = (typeof DUPLICATE_REASONS)[number];
declare const PartyContactInputSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodUUID>;
    name: z.ZodString;
    position: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    email: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodNullable<z.ZodEmail>>;
    phone: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    mobile: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    is_primary: z.ZodDefault<z.ZodBoolean>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type PartyContactInput = z.input<typeof PartyContactInputSchema>;
declare const PartyAddressInputSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodUUID>;
    kind: z.ZodEnum<{
        home: "home";
        billing: "billing";
        shipping: "shipping";
        office: "office";
        other: "other";
    }>;
    label: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    line1: z.ZodString;
    line2: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    city: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    region: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    postal_code: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    country: z.ZodString;
    is_default: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type PartyAddressInput = z.input<typeof PartyAddressInputSchema>;
/** The customer role (§6.2.1 "Customer role"); accounts and dunning come with Finance. */
declare const CustomerProfileInputSchema: z.ZodObject<{
    customer_group: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    currency: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodNullable<z.ZodString>>;
    payment_terms_days: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
    credit_limit: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>, z.ZodTransform<string | null, string | number | null | undefined>>;
    credit_hold: z.ZodDefault<z.ZodBoolean>;
    discount_pct: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>, z.ZodTransform<string | null, string | number | null | undefined>>;
    sales_rep_membership_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    price_list_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type CustomerProfileInput = z.input<typeof CustomerProfileInputSchema>;
/** The supplier role (§6.2.1 "Supplier role"); payable accounts come with Finance. */
declare const SupplierProfileInputSchema: z.ZodObject<{
    supplier_group: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    currency: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodNullable<z.ZodString>>;
    payment_terms_days: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
    lead_time_days: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
    rating: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
    withholding_profile: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    bank_name: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    bank_account_title: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    bank_account_number: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null | undefined, string | null | undefined>>;
}, z.core.$strip>;
type SupplierProfileInput = z.input<typeof SupplierProfileInputSchema>;
/** POST /parties and PUT /parties/{id}: the whole record (PUT needs If-Match). */
declare const PartyInputSchema: z.ZodObject<{
    kind: z.ZodEnum<{
        organization: "organization";
        person: "person";
    }>;
    name: z.ZodString;
    other_name: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    code: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodTransform<string | null, string | null>>;
    status: z.ZodDefault<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>>;
    national_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null | undefined, string | null | undefined>>;
    ntn: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    strn: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    email: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodNullable<z.ZodEmail>>;
    phone: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    mobile: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    whatsapp: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    website: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    tags: z.ZodPipe<z.ZodDefault<z.ZodArray<z.ZodString>>, z.ZodTransform<string[], string[]>>;
    owner_membership_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    contacts: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodUUID>;
        name: z.ZodString;
        position: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        email: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodNullable<z.ZodEmail>>;
        phone: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        mobile: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        is_primary: z.ZodDefault<z.ZodBoolean>;
        notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>>;
    addresses: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodUUID>;
        kind: z.ZodEnum<{
            home: "home";
            billing: "billing";
            shipping: "shipping";
            office: "office";
            other: "other";
        }>;
        label: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        line1: z.ZodString;
        line2: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        city: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        region: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        postal_code: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        country: z.ZodString;
        is_default: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>>;
    customer: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodObject<{
        customer_group: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        currency: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodNullable<z.ZodString>>;
        payment_terms_days: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
        credit_limit: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>, z.ZodTransform<string | null, string | number | null | undefined>>;
        credit_hold: z.ZodDefault<z.ZodBoolean>;
        discount_pct: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>, z.ZodTransform<string | null, string | number | null | undefined>>;
        sales_rep_membership_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        price_list_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>>, z.ZodTransform<{
        customer_group: string | null;
        currency: string | null;
        payment_terms_days: number | null;
        credit_limit: string | null;
        credit_hold: boolean;
        discount_pct: string | null;
        sales_rep_membership_id: string | null;
        price_list_id: string | null;
    } | null, {
        customer_group: string | null;
        currency: string | null;
        payment_terms_days: number | null;
        credit_limit: string | null;
        credit_hold: boolean;
        discount_pct: string | null;
        sales_rep_membership_id: string | null;
        price_list_id: string | null;
    } | null | undefined>>;
    supplier: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodObject<{
        supplier_group: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        currency: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodNullable<z.ZodString>>;
        payment_terms_days: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
        lead_time_days: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
        rating: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodNumber>>, z.ZodTransform<number | null, number | null | undefined>>;
        withholding_profile: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        bank_name: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        bank_account_title: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        bank_account_number: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null | undefined, string | null | undefined>>;
    }, z.core.$strip>>>, z.ZodTransform<{
        supplier_group: string | null;
        currency: string | null;
        payment_terms_days: number | null;
        lead_time_days: number | null;
        rating: number | null;
        withholding_profile: string | null;
        bank_name: string | null;
        bank_account_title: string | null;
        bank_account_number: string | null | undefined;
    } | null, {
        supplier_group: string | null;
        currency: string | null;
        payment_terms_days: number | null;
        lead_time_days: number | null;
        rating: number | null;
        withholding_profile: string | null;
        bank_name: string | null;
        bank_account_title: string | null;
        bank_account_number: string | null | undefined;
    } | null | undefined>>;
}, z.core.$strip>;
type PartyInput = z.input<typeof PartyInputSchema>;
type PartyInputParsed = z.output<typeof PartyInputSchema>;
/** GET /parties: search and filters (§11.9), cursor pagination. */
declare const PartyListQuerySchema: z.ZodObject<{
    q: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodEnum<{
        customer: "customer";
        supplier: "supplier";
    }>>;
    kind: z.ZodOptional<z.ZodEnum<{
        organization: "organization";
        person: "person";
    }>>;
    status: z.ZodOptional<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>>;
    archived: z.ZodPipe<z.ZodOptional<z.ZodEnum<{
        true: "true";
        false: "false";
    }>>, z.ZodTransform<boolean, "true" | "false" | undefined>>;
    tag: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    cursor: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PartyListQuery = z.input<typeof PartyListQuerySchema>;
/** POST /parties/duplicates: what a new or changed record would look like. */
declare const PartyDuplicateQuerySchema: z.ZodObject<{
    name: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    email: z.ZodPipe<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>, z.ZodTransform<string | null, string | null>>;
    phones: z.ZodDefault<z.ZodArray<z.ZodString>>;
    national_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    exclude_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type PartyDuplicateQuery = z.input<typeof PartyDuplicateQuerySchema>;
/** POST /parties/{id}/archive and /restore. */
declare const PartyArchiveRequestSchema: z.ZodObject<{
    reason: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
declare const MemberRefSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
type MemberRef = z.infer<typeof MemberRefSchema>;
/** A sensitive value: the value itself, or a mask when the caller may not see it. */
declare const SensitiveValueSchema: z.ZodObject<{
    value: z.ZodString;
    masked: z.ZodBoolean;
}, z.core.$strip>;
type SensitiveValue = z.infer<typeof SensitiveValueSchema>;
declare const PartyContactSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    position: z.ZodNullable<z.ZodString>;
    email: z.ZodNullable<z.ZodString>;
    phone: z.ZodNullable<z.ZodString>;
    mobile: z.ZodNullable<z.ZodString>;
    is_primary: z.ZodBoolean;
    notes: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type PartyContact = z.infer<typeof PartyContactSchema>;
declare const PartyAddressSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<{
        home: "home";
        billing: "billing";
        shipping: "shipping";
        office: "office";
        other: "other";
    }>;
    label: z.ZodNullable<z.ZodString>;
    line1: z.ZodString;
    line2: z.ZodNullable<z.ZodString>;
    city: z.ZodNullable<z.ZodString>;
    region: z.ZodNullable<z.ZodString>;
    postal_code: z.ZodNullable<z.ZodString>;
    country: z.ZodString;
    is_default: z.ZodBoolean;
}, z.core.$strip>;
type PartyAddress = z.infer<typeof PartyAddressSchema>;
declare const CustomerProfileSchema: z.ZodObject<{
    customer_group: z.ZodNullable<z.ZodString>;
    currency: z.ZodNullable<z.ZodString>;
    payment_terms_days: z.ZodNullable<z.ZodNumber>;
    credit_limit: z.ZodNullable<z.ZodString>;
    credit_hold: z.ZodBoolean;
    discount_pct: z.ZodNullable<z.ZodString>;
    sales_rep: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    price_list: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type CustomerProfile = z.infer<typeof CustomerProfileSchema>;
declare const SupplierProfileSchema: z.ZodObject<{
    supplier_group: z.ZodNullable<z.ZodString>;
    currency: z.ZodNullable<z.ZodString>;
    payment_terms_days: z.ZodNullable<z.ZodNumber>;
    lead_time_days: z.ZodNullable<z.ZodNumber>;
    rating: z.ZodNullable<z.ZodNumber>;
    withholding_profile: z.ZodNullable<z.ZodString>;
    bank_name: z.ZodNullable<z.ZodString>;
    bank_account_title: z.ZodNullable<z.ZodString>;
    bank_account_number: z.ZodNullable<z.ZodObject<{
        value: z.ZodString;
        masked: z.ZodBoolean;
    }, z.core.$strip>>;
}, z.core.$strip>;
type SupplierProfile = z.infer<typeof SupplierProfileSchema>;
/** A row of the parties list. */
declare const PartySummarySchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodNullable<z.ZodString>;
    kind: z.ZodEnum<{
        organization: "organization";
        person: "person";
    }>;
    name: z.ZodString;
    other_name: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>;
    archived: z.ZodBoolean;
    roles: z.ZodArray<z.ZodEnum<{
        customer: "customer";
        supplier: "supplier";
    }>>;
    email: z.ZodNullable<z.ZodString>;
    phone: z.ZodNullable<z.ZodString>;
    city: z.ZodNullable<z.ZodString>;
    tags: z.ZodArray<z.ZodString>;
    owner: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    updated_at: z.ZodString;
}, z.core.$strip>;
type PartySummary = z.infer<typeof PartySummarySchema>;
declare const PartyPageSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodNullable<z.ZodString>;
        kind: z.ZodEnum<{
            organization: "organization";
            person: "person";
        }>;
        name: z.ZodString;
        other_name: z.ZodNullable<z.ZodString>;
        status: z.ZodEnum<{
            active: "active";
            inactive: "inactive";
        }>;
        archived: z.ZodBoolean;
        roles: z.ZodArray<z.ZodEnum<{
            customer: "customer";
            supplier: "supplier";
        }>>;
        email: z.ZodNullable<z.ZodString>;
        phone: z.ZodNullable<z.ZodString>;
        city: z.ZodNullable<z.ZodString>;
        tags: z.ZodArray<z.ZodString>;
        owner: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        updated_at: z.ZodString;
    }, z.core.$strip>>;
    next_cursor: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type PartyPage = z.infer<typeof PartyPageSchema>;
/** GET /parties/{id}: the whole record. The ETag header carries `version`. */
declare const PartyDetailSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodNullable<z.ZodString>;
    kind: z.ZodEnum<{
        organization: "organization";
        person: "person";
    }>;
    name: z.ZodString;
    other_name: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>;
    archived_at: z.ZodNullable<z.ZodString>;
    national_id: z.ZodNullable<z.ZodObject<{
        value: z.ZodString;
        masked: z.ZodBoolean;
    }, z.core.$strip>>;
    ntn: z.ZodNullable<z.ZodString>;
    strn: z.ZodNullable<z.ZodString>;
    email: z.ZodNullable<z.ZodString>;
    phone: z.ZodNullable<z.ZodString>;
    mobile: z.ZodNullable<z.ZodString>;
    whatsapp: z.ZodNullable<z.ZodString>;
    website: z.ZodNullable<z.ZodString>;
    tags: z.ZodArray<z.ZodString>;
    owner: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    notes: z.ZodNullable<z.ZodString>;
    roles: z.ZodArray<z.ZodEnum<{
        customer: "customer";
        supplier: "supplier";
    }>>;
    contacts: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        position: z.ZodNullable<z.ZodString>;
        email: z.ZodNullable<z.ZodString>;
        phone: z.ZodNullable<z.ZodString>;
        mobile: z.ZodNullable<z.ZodString>;
        is_primary: z.ZodBoolean;
        notes: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    addresses: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<{
            home: "home";
            billing: "billing";
            shipping: "shipping";
            office: "office";
            other: "other";
        }>;
        label: z.ZodNullable<z.ZodString>;
        line1: z.ZodString;
        line2: z.ZodNullable<z.ZodString>;
        city: z.ZodNullable<z.ZodString>;
        region: z.ZodNullable<z.ZodString>;
        postal_code: z.ZodNullable<z.ZodString>;
        country: z.ZodString;
        is_default: z.ZodBoolean;
    }, z.core.$strip>>;
    customer: z.ZodNullable<z.ZodObject<{
        customer_group: z.ZodNullable<z.ZodString>;
        currency: z.ZodNullable<z.ZodString>;
        payment_terms_days: z.ZodNullable<z.ZodNumber>;
        credit_limit: z.ZodNullable<z.ZodString>;
        credit_hold: z.ZodBoolean;
        discount_pct: z.ZodNullable<z.ZodString>;
        sales_rep: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        price_list: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    supplier: z.ZodNullable<z.ZodObject<{
        supplier_group: z.ZodNullable<z.ZodString>;
        currency: z.ZodNullable<z.ZodString>;
        payment_terms_days: z.ZodNullable<z.ZodNumber>;
        lead_time_days: z.ZodNullable<z.ZodNumber>;
        rating: z.ZodNullable<z.ZodNumber>;
        withholding_profile: z.ZodNullable<z.ZodString>;
        bank_name: z.ZodNullable<z.ZodString>;
        bank_account_title: z.ZodNullable<z.ZodString>;
        bank_account_number: z.ZodNullable<z.ZodObject<{
            value: z.ZodString;
            masked: z.ZodBoolean;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    created_at: z.ZodString;
    created_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    updated_at: z.ZodString;
    updated_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    version: z.ZodNumber;
}, z.core.$strip>;
type PartyDetail = z.infer<typeof PartyDetailSchema>;
declare const PartyDuplicatesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodNullable<z.ZodString>;
        kind: z.ZodEnum<{
            organization: "organization";
            person: "person";
        }>;
        name: z.ZodString;
        other_name: z.ZodNullable<z.ZodString>;
        status: z.ZodEnum<{
            active: "active";
            inactive: "inactive";
        }>;
        archived: z.ZodBoolean;
        roles: z.ZodArray<z.ZodEnum<{
            customer: "customer";
            supplier: "supplier";
        }>>;
        email: z.ZodNullable<z.ZodString>;
        phone: z.ZodNullable<z.ZodString>;
        city: z.ZodNullable<z.ZodString>;
        tags: z.ZodArray<z.ZodString>;
        owner: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        updated_at: z.ZodString;
        reasons: z.ZodArray<z.ZodEnum<{
            email: "email";
            name: "name";
            phone: "phone";
            national_id: "national_id";
        }>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PartyDuplicates = z.infer<typeof PartyDuplicatesSchema>;
/** GET /parties/{id}/activity: the record's history, newest first (Part 06 §6.2 core.activity). */
declare const PartyActivitySchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        at: z.ZodString;
        action: z.ZodEnum<{
            archived: "archived";
            created: "created";
            updated: "updated";
            restored: "restored";
        }>;
        actor: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        fields: z.ZodArray<z.ZodString>;
        reason: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PartyActivity = z.infer<typeof PartyActivitySchema>;
/** GET /parties/account-managers: members who can be named account manager or sales rep. */
declare const PartyMembersSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PartyMembers = z.infer<typeof PartyMembersSchema>;
/** The masked form of a sensitive value: every letter and digit but the last four hidden. */
declare function maskSensitive(value: string, keep?: number): string;

/** A short code in capitals, unique in the company: HR, CC-100, SAL. */
declare const CodeSchema: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
/** A fiscal year by the calendar year it starts in: 2026 is July 2026 – June 2027 ("2026-27"). */
declare const FiscalYearSchema: z.ZodCoercedNumber<unknown>;
/** "2026-27" for 2026. */
declare function fiscalYearLabel(year: number): string;
declare const RefSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
type Ref = z.infer<typeof RefSchema>;
/** Lists of master data: ?q= and ?archived=true (only archived) or not (only active). */
declare const MasterListQuerySchema: z.ZodObject<{
    q: z.ZodOptional<z.ZodString>;
    archived: z.ZodPipe<z.ZodOptional<z.ZodEnum<{
        true: "true";
        false: "false";
    }>>, z.ZodTransform<boolean, "true" | "false" | undefined>>;
}, z.core.$strip>;
type MasterListQuery = z.input<typeof MasterListQuerySchema>;
/** POST …/archive and …/restore of master data carry no body; this is the restore flag form. */
declare const MasterArchiveSchema: z.ZodObject<{
    archived: z.ZodBoolean;
}, z.core.$strip>;
declare const DepartmentInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    parent_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    head_membership_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type DepartmentInput = z.input<typeof DepartmentInputSchema>;
declare const DepartmentSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    parent: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    head: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
}, z.core.$strip>;
type Department = z.infer<typeof DepartmentSchema>;
declare const DepartmentsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        parent: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        head: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** Active members, for choosing a department's head. */
declare const MemberChoicesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type MemberChoices = z.infer<typeof MemberChoicesSchema>;
declare const CostCentreInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    department_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type CostCentreInput = z.input<typeof CostCentreInputSchema>;
declare const CostCentreSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    department: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
}, z.core.$strip>;
type CostCentre = z.infer<typeof CostCentreSchema>;
declare const CostCentresSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        department: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const BUDGET_HEAD_KINDS: readonly ["expense", "income", "capital"];
type BudgetHeadKind = (typeof BUDGET_HEAD_KINDS)[number];
declare const BudgetHeadInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    kind: z.ZodEnum<{
        expense: "expense";
        income: "income";
        capital: "capital";
    }>;
    description: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type BudgetHeadInput = z.input<typeof BudgetHeadInputSchema>;
declare const BudgetHeadSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    kind: z.ZodEnum<{
        expense: "expense";
        income: "income";
        capital: "capital";
    }>;
    description: z.ZodNullable<z.ZodString>;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
}, z.core.$strip>;
type BudgetHead = z.infer<typeof BudgetHeadSchema>;
declare const BudgetHeadsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        kind: z.ZodEnum<{
            expense: "expense";
            income: "income";
            capital: "capital";
        }>;
        description: z.ZodNullable<z.ZodString>;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const PROPOSAL_STATUSES: readonly ["draft", "submitted", "approved", "returned"];
type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];
declare const BudgetProposalLineInputSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodUUID>;
    budget_head_id: z.ZodUUID;
    cost_centre_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    amount: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
    justification: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
declare const BudgetProposalInputSchema: z.ZodObject<{
    fiscal_year: z.ZodCoercedNumber<unknown>;
    department_id: z.ZodUUID;
    title: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    lines: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodUUID>;
        budget_head_id: z.ZodUUID;
        cost_centre_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        amount: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
        justification: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
type BudgetProposalInput = z.input<typeof BudgetProposalInputSchema>;
/** Approve (remark optional) or return for revision (remark required). */
declare const DecisionRequestSchema: z.ZodObject<{
    remark: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
declare const BudgetProposalListQuerySchema: z.ZodObject<{
    fiscal_year: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    department_id: z.ZodOptional<z.ZodUUID>;
    status: z.ZodOptional<z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        submitted: "submitted";
        returned: "returned";
    }>>;
}, z.core.$strip>;
type BudgetProposalListQuery = z.input<typeof BudgetProposalListQuerySchema>;
declare const BudgetProposalSummarySchema: z.ZodObject<{
    id: z.ZodString;
    fiscal_year: z.ZodNumber;
    fiscal_year_label: z.ZodString;
    department: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    title: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        submitted: "submitted";
        returned: "returned";
    }>;
    total: z.ZodString;
    lines: z.ZodNumber;
    submitted_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
}, z.core.$strip>;
type BudgetProposalSummary = z.infer<typeof BudgetProposalSummarySchema>;
declare const BudgetProposalsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fiscal_year: z.ZodNumber;
        fiscal_year_label: z.ZodString;
        department: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        title: z.ZodNullable<z.ZodString>;
        status: z.ZodEnum<{
            draft: "draft";
            approved: "approved";
            submitted: "submitted";
            returned: "returned";
        }>;
        total: z.ZodString;
        lines: z.ZodNumber;
        submitted_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const BudgetProposalSchema: z.ZodObject<{
    id: z.ZodString;
    fiscal_year: z.ZodNumber;
    fiscal_year_label: z.ZodString;
    department: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    title: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        submitted: "submitted";
        returned: "returned";
    }>;
    total: z.ZodString;
    lines: z.ZodNumber;
    submitted_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    notes: z.ZodNullable<z.ZodString>;
    lines_detail: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        budget_head: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
            kind: z.ZodEnum<{
                expense: "expense";
                income: "income";
                capital: "capital";
            }>;
        }, z.core.$strip>;
        cost_centre: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        amount: z.ZodString;
        justification: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    department_head: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    submitted_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    decided_at: z.ZodNullable<z.ZodString>;
    decided_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    decision_remark: z.ZodNullable<z.ZodString>;
    locked: z.ZodBoolean;
    created_at: z.ZodString;
    created_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    version: z.ZodNumber;
}, z.core.$strip>;
type BudgetProposal = z.infer<typeof BudgetProposalSchema>;
declare const ANNUAL_STATUSES: readonly ["draft", "submitted", "approved"];
type AnnualStatus = (typeof ANNUAL_STATUSES)[number];
declare const AnnualBudgetCreateSchema: z.ZodObject<{
    fiscal_year: z.ZodCoercedNumber<unknown>;
    title: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type AnnualBudgetCreate = z.input<typeof AnnualBudgetCreateSchema>;
declare const AnnualBudgetSummarySchema: z.ZodObject<{
    id: z.ZodString;
    fiscal_year: z.ZodNumber;
    fiscal_year_label: z.ZodString;
    title: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        submitted: "submitted";
    }>;
    total: z.ZodString;
    approved_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
}, z.core.$strip>;
type AnnualBudgetSummary = z.infer<typeof AnnualBudgetSummarySchema>;
declare const AnnualBudgetsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fiscal_year: z.ZodNumber;
        fiscal_year_label: z.ZodString;
        title: z.ZodNullable<z.ZodString>;
        status: z.ZodEnum<{
            draft: "draft";
            approved: "approved";
            submitted: "submitted";
        }>;
        total: z.ZodString;
        approved_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const AnnualBudgetSchema: z.ZodObject<{
    id: z.ZodString;
    fiscal_year: z.ZodNumber;
    fiscal_year_label: z.ZodString;
    title: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        submitted: "submitted";
    }>;
    total: z.ZodString;
    approved_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    notes: z.ZodNullable<z.ZodString>;
    departments: z.ZodArray<z.ZodObject<{
        department: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        proposal_id: z.ZodString;
        total: z.ZodString;
    }, z.core.$strip>>;
    heads: z.ZodArray<z.ZodObject<{
        budget_head: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
            kind: z.ZodEnum<{
                expense: "expense";
                income: "income";
                capital: "capital";
            }>;
        }, z.core.$strip>;
        total: z.ZodString;
    }, z.core.$strip>>;
    not_included: z.ZodArray<z.ZodObject<{
        department: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        proposal_id: z.ZodString;
        status: z.ZodEnum<{
            draft: "draft";
            approved: "approved";
            submitted: "submitted";
            returned: "returned";
        }>;
        total: z.ZodString;
    }, z.core.$strip>>;
    submitted_at: z.ZodNullable<z.ZodString>;
    submitted_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    approved_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    remark: z.ZodNullable<z.ZodString>;
    version: z.ZodNumber;
}, z.core.$strip>;
type AnnualBudget = z.infer<typeof AnnualBudgetSchema>;

/** The months of a fiscal year in order: it starts in July (Part 06 §6.3.8). */
declare const FISCAL_MONTHS: readonly ["jul", "aug", "sep", "oct", "nov", "dec", "jan", "feb", "mar", "apr", "may", "jun"];
type FiscalMonth = (typeof FISCAL_MONTHS)[number];
/** The exact sum of decimal strings. */
declare function sumDecimals(values: readonly string[]): string;
/** value × percent / 100, exactly to four decimals (rounded half up). */
declare function percentOf(value: string, percent: string): string;
/**
 * Spreads a yearly amount over the twelve fiscal months by the method's percentages (equal
 * when there is none). Each month is a whole number of paisa except the last, which takes what
 * is left, so the months always add up to the amount exactly and none is negative.
 */
declare function spreadOverMonths(amount: string, ratios: readonly string[] | null): string[];
declare const DistributionMethodInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    description: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    ratios: z.ZodArray<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>;
}, z.core.$strip>;
type DistributionMethodInput = z.input<typeof DistributionMethodInputSchema>;
declare const DistributionMethodSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    description: z.ZodNullable<z.ZodString>;
    ratios: z.ZodArray<z.ZodString>;
    used_by: z.ZodNumber;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
}, z.core.$strip>;
type DistributionMethod = z.infer<typeof DistributionMethodSchema>;
declare const DistributionMethodsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        description: z.ZodNullable<z.ZodString>;
        ratios: z.ZodArray<z.ZodString>;
        used_by: z.ZodNumber;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const BudgetScenarioInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    fiscal_year: z.ZodCoercedNumber<unknown>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type BudgetScenarioInput = z.input<typeof BudgetScenarioInputSchema>;
/** A new scenario from an existing one, every amount scaled by `ratio` percent (110 = +10%). */
declare const BudgetScenarioCopySchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    fiscal_year: z.ZodCoercedNumber<unknown>;
    ratio: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>;
}, z.core.$strip>;
type BudgetScenarioCopy = z.input<typeof BudgetScenarioCopySchema>;
/** Fill a scenario from the year's approved annual budget, spread by one method (or equally). */
declare const LoadAnnualBudgetSchema: z.ZodObject<{
    distribution_method_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
declare const BudgetScenarioListQuerySchema: z.ZodObject<{
    fiscal_year: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    archived: z.ZodPipe<z.ZodOptional<z.ZodEnum<{
        true: "true";
        false: "false";
    }>>, z.ZodTransform<boolean, "true" | "false" | undefined>>;
}, z.core.$strip>;
type BudgetScenarioListQuery = z.input<typeof BudgetScenarioListQuerySchema>;
declare const BudgetScenarioLineInputSchema: z.ZodObject<{
    budget_head_id: z.ZodUUID;
    department_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    cost_centre_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    distribution_method_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    amount: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
/** The whole budget of a scenario, saved at once (If-Match the scenario's version). */
declare const BudgetScenarioLinesInputSchema: z.ZodObject<{
    lines: z.ZodArray<z.ZodObject<{
        budget_head_id: z.ZodUUID;
        department_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        cost_centre_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        distribution_method_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        amount: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
        notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type BudgetScenarioLinesInput = z.input<typeof BudgetScenarioLinesInputSchema>;
declare const BudgetScenarioSummarySchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    fiscal_year: z.ZodNumber;
    fiscal_year_label: z.ZodString;
    is_main: z.ZodBoolean;
    based_on: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    ratio: z.ZodString;
    total: z.ZodString;
    lines: z.ZodNumber;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
}, z.core.$strip>;
type BudgetScenarioSummary = z.infer<typeof BudgetScenarioSummarySchema>;
declare const BudgetScenariosSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        fiscal_year: z.ZodNumber;
        fiscal_year_label: z.ZodString;
        is_main: z.ZodBoolean;
        based_on: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        ratio: z.ZodString;
        total: z.ZodString;
        lines: z.ZodNumber;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const BudgetScenarioLineSchema: z.ZodObject<{
    id: z.ZodString;
    budget_head: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        kind: z.ZodEnum<{
            expense: "expense";
            income: "income";
            capital: "capital";
        }>;
    }, z.core.$strip>;
    department: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    cost_centre: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    distribution_method: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    amount: z.ZodString;
    months: z.ZodArray<z.ZodString>;
    notes: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type BudgetScenarioLine = z.infer<typeof BudgetScenarioLineSchema>;
declare const BudgetScenarioSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    fiscal_year: z.ZodNumber;
    fiscal_year_label: z.ZodString;
    is_main: z.ZodBoolean;
    based_on: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    ratio: z.ZodString;
    total: z.ZodString;
    lines: z.ZodNumber;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
    notes: z.ZodNullable<z.ZodString>;
    months: z.ZodArray<z.ZodString>;
    budget_lines: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        budget_head: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
            kind: z.ZodEnum<{
                expense: "expense";
                income: "income";
                capital: "capital";
            }>;
        }, z.core.$strip>;
        department: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        cost_centre: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        distribution_method: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        amount: z.ZodString;
        months: z.ZodArray<z.ZodString>;
        notes: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    annual_budget: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        status: z.ZodString;
        total: z.ZodString;
    }, z.core.$strip>>;
    created_at: z.ZodString;
    created_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type BudgetScenario = z.infer<typeof BudgetScenarioSchema>;

/** §6.6.2: what an item is. Services and non-stock items are never received or issued. */
declare const ITEM_TYPES: readonly ["stock", "ingredient", "finished", "consumable", "service"];
type ItemType = (typeof ITEM_TYPES)[number];
/** Inactive items are kept with their history but are not received or issued. */
declare const ITEM_STATUSES: readonly ["active", "inactive"];
type ItemStatus = (typeof ITEM_STATUSES)[number];
declare const WAREHOUSE_TYPES: readonly ["warehouse", "store", "kitchen", "shop"];
/** Ledger lines: in (receipt, transfer_in), out (issue, transfer_out), either way (adjustment, count). */
declare const STOCK_MOVE_KINDS: readonly ["receipt", "issue", "transfer_out", "transfer_in", "adjustment", "count"];
type StockMoveKind = (typeof STOCK_MOVE_KINDS)[number];
declare const UnitInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    decimals: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
type UnitInput = z.input<typeof UnitInputSchema>;
declare const UnitSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    decimals: z.ZodNumber;
    archived_at: z.ZodNullable<z.ZodString>;
    version: z.ZodNumber;
}, z.core.$strip>;
declare const UnitsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        decimals: z.ZodNumber;
        archived_at: z.ZodNullable<z.ZodString>;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const ItemCategoryInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    parent_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type ItemCategoryInput = z.input<typeof ItemCategoryInputSchema>;
declare const ItemCategorySchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    parent: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    archived_at: z.ZodNullable<z.ZodString>;
    version: z.ZodNumber;
}, z.core.$strip>;
declare const ItemCategoriesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        parent: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        archived_at: z.ZodNullable<z.ZodString>;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const ItemInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    other_name: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    type: z.ZodEnum<{
        stock: "stock";
        ingredient: "ingredient";
        finished: "finished";
        consumable: "consumable";
        service: "service";
    }>;
    status: z.ZodDefault<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>>;
    category_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    unit_id: z.ZodUUID;
    manufacturer: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    description: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    purchase_unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    preferred_supplier_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    purchase_price: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
    sales_unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    sales_price: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
    weight_kg: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
    reorder_level: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
    units: z.ZodDefault<z.ZodArray<z.ZodObject<{
        unit_id: z.ZodUUID;
        factor: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
    }, z.core.$strip>>>;
    barcodes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        barcode: z.ZodString;
        unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>>;
    warehouses: z.ZodDefault<z.ZodArray<z.ZodObject<{
        warehouse_id: z.ZodUUID;
        min_qty: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
        max_qty: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
        reorder_point: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
type ItemInput = z.input<typeof ItemInputSchema>;
declare const ItemSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    other_name: z.ZodNullable<z.ZodString>;
    type: z.ZodEnum<{
        stock: "stock";
        ingredient: "ingredient";
        finished: "finished";
        consumable: "consumable";
        service: "service";
    }>;
    status: z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>;
    category: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    manufacturer: z.ZodNullable<z.ZodString>;
    barcodes: z.ZodArray<z.ZodObject<{
        barcode: z.ZodString;
        unit: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    description: z.ZodNullable<z.ZodString>;
    purchase_price: z.ZodNullable<z.ZodString>;
    sales_price: z.ZodNullable<z.ZodString>;
    reorder_level: z.ZodNullable<z.ZodString>;
    on_hand: z.ZodString;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
}, z.core.$strip>;
type Item = z.infer<typeof ItemSchema>;
/** The item master record: everything the item list shows, with its purchasing and sales data,
 * unit conversions and stock per warehouse. */
declare const ItemDetailSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    other_name: z.ZodNullable<z.ZodString>;
    type: z.ZodEnum<{
        stock: "stock";
        ingredient: "ingredient";
        finished: "finished";
        consumable: "consumable";
        service: "service";
    }>;
    status: z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>;
    category: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    manufacturer: z.ZodNullable<z.ZodString>;
    barcodes: z.ZodArray<z.ZodObject<{
        barcode: z.ZodString;
        unit: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    description: z.ZodNullable<z.ZodString>;
    purchase_price: z.ZodNullable<z.ZodString>;
    sales_price: z.ZodNullable<z.ZodString>;
    reorder_level: z.ZodNullable<z.ZodString>;
    on_hand: z.ZodString;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
    purchase_unit: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    sales_unit: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    preferred_supplier: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    weight_kg: z.ZodNullable<z.ZodString>;
    units: z.ZodArray<z.ZodObject<{
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        factor: z.ZodString;
    }, z.core.$strip>>;
    warehouses: z.ZodArray<z.ZodObject<{
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        on_hand: z.ZodString;
        average_cost: z.ZodNullable<z.ZodString>;
        min_qty: z.ZodNullable<z.ZodString>;
        max_qty: z.ZodNullable<z.ZodString>;
        reorder_point: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    alternatives: z.ZodNumber;
    created_at: z.ZodString;
}, z.core.$strip>;
type ItemDetail = z.infer<typeof ItemDetailSchema>;
declare const ItemPageSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        other_name: z.ZodNullable<z.ZodString>;
        type: z.ZodEnum<{
            stock: "stock";
            ingredient: "ingredient";
            finished: "finished";
            consumable: "consumable";
            service: "service";
        }>;
        status: z.ZodEnum<{
            active: "active";
            inactive: "inactive";
        }>;
        category: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        manufacturer: z.ZodNullable<z.ZodString>;
        barcodes: z.ZodArray<z.ZodObject<{
            barcode: z.ZodString;
            unit: z.ZodNullable<z.ZodObject<{
                id: z.ZodString;
                code: z.ZodString;
                name: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        description: z.ZodNullable<z.ZodString>;
        purchase_price: z.ZodNullable<z.ZodString>;
        sales_price: z.ZodNullable<z.ZodString>;
        reorder_level: z.ZodNullable<z.ZodString>;
        on_hand: z.ZodString;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>>;
    next_cursor: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
declare const ItemListQuerySchema: z.ZodObject<{
    q: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<{
        stock: "stock";
        ingredient: "ingredient";
        finished: "finished";
        consumable: "consumable";
        service: "service";
    }>>;
    status: z.ZodOptional<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>>;
    category_id: z.ZodOptional<z.ZodUUID>;
    archived: z.ZodPipe<z.ZodOptional<z.ZodEnum<{
        true: "true";
        false: "false";
    }>>, z.ZodTransform<boolean, "true" | "false" | undefined>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    cursor: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type ItemListQuery = z.input<typeof ItemListQuerySchema>;
declare const WarehouseInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    type: z.ZodDefault<z.ZodEnum<{
        warehouse: "warehouse";
        store: "store";
        kitchen: "kitchen";
        shop: "shop";
    }>>;
    branch_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type WarehouseInput = z.input<typeof WarehouseInputSchema>;
declare const WarehouseSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    type: z.ZodEnum<{
        warehouse: "warehouse";
        store: "store";
        kitchen: "kitchen";
        shop: "shop";
    }>;
    branch: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    archived_at: z.ZodNullable<z.ZodString>;
    version: z.ZodNumber;
}, z.core.$strip>;
declare const WarehousesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        type: z.ZodEnum<{
            warehouse: "warehouse";
            store: "store";
            kitchen: "kitchen";
            shop: "shop";
        }>;
        branch: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        archived_at: z.ZodNullable<z.ZodString>;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const StockReceiptSchema: z.ZodObject<{
    warehouse_id: z.ZodUUID;
    reference: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    lines: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        quantity: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
        unit_cost: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type StockReceipt = z.input<typeof StockReceiptSchema>;
declare const StockIssueSchema: z.ZodObject<{
    warehouse_id: z.ZodUUID;
    reference: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    lines: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        quantity: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type StockIssue = z.input<typeof StockIssueSchema>;
declare const StockMoveSchema: z.ZodObject<{
    id: z.ZodString;
    document_id: z.ZodString;
    document_number: z.ZodString;
    moved_at: z.ZodString;
    kind: z.ZodEnum<{
        receipt: "receipt";
        issue: "issue";
        transfer_out: "transfer_out";
        transfer_in: "transfer_in";
        adjustment: "adjustment";
        count: "count";
    }>;
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    warehouse: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    quantity: z.ZodString;
    unit_cost: z.ZodNullable<z.ZodString>;
    reference: z.ZodNullable<z.ZodString>;
    note: z.ZodNullable<z.ZodString>;
    by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type StockMove = z.infer<typeof StockMoveSchema>;
declare const StockMovesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        document_id: z.ZodString;
        document_number: z.ZodString;
        moved_at: z.ZodString;
        kind: z.ZodEnum<{
            receipt: "receipt";
            issue: "issue";
            transfer_out: "transfer_out";
            transfer_in: "transfer_in";
            adjustment: "adjustment";
            count: "count";
        }>;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity: z.ZodString;
        unit_cost: z.ZodNullable<z.ZodString>;
        reference: z.ZodNullable<z.ZodString>;
        note: z.ZodNullable<z.ZodString>;
        by: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const StockPostedSchema: z.ZodObject<{
    document_id: z.ZodString;
    number: z.ZodString;
    moves: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        document_id: z.ZodString;
        document_number: z.ZodString;
        moved_at: z.ZodString;
        kind: z.ZodEnum<{
            receipt: "receipt";
            issue: "issue";
            transfer_out: "transfer_out";
            transfer_in: "transfer_in";
            adjustment: "adjustment";
            count: "count";
        }>;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity: z.ZodString;
        unit_cost: z.ZodNullable<z.ZodString>;
        reference: z.ZodNullable<z.ZodString>;
        note: z.ZodNullable<z.ZodString>;
        by: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const StockQuerySchema: z.ZodObject<{
    warehouse_id: z.ZodOptional<z.ZodUUID>;
    item_id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
type StockQuery = z.input<typeof StockQuerySchema>;
declare const StockBalanceSchema: z.ZodObject<{
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    warehouse: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    quantity: z.ZodString;
    average_cost: z.ZodNullable<z.ZodString>;
    value: z.ZodNullable<z.ZodString>;
    below_reorder_level: z.ZodBoolean;
}, z.core.$strip>;
type StockBalance = z.infer<typeof StockBalanceSchema>;
declare const StockBalancesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity: z.ZodString;
        average_cost: z.ZodNullable<z.ZodString>;
        value: z.ZodNullable<z.ZodString>;
        below_reorder_level: z.ZodBoolean;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** GET /inventory/items/barcode/{barcode}: the item a scanned barcode belongs to. */
declare const BarcodeLookupSchema: z.ZodObject<{
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        other_name: z.ZodNullable<z.ZodString>;
        type: z.ZodEnum<{
            stock: "stock";
            ingredient: "ingredient";
            finished: "finished";
            consumable: "consumable";
            service: "service";
        }>;
        status: z.ZodEnum<{
            active: "active";
            inactive: "inactive";
        }>;
        category: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        manufacturer: z.ZodNullable<z.ZodString>;
        barcodes: z.ZodArray<z.ZodObject<{
            barcode: z.ZodString;
            unit: z.ZodNullable<z.ZodObject<{
                id: z.ZodString;
                code: z.ZodString;
                name: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        description: z.ZodNullable<z.ZodString>;
        purchase_price: z.ZodNullable<z.ZodString>;
        sales_price: z.ZodNullable<z.ZodString>;
        reorder_level: z.ZodNullable<z.ZodString>;
        on_hand: z.ZodString;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    factor: z.ZodString;
}, z.core.$strip>;
declare const AlternativeItemsInputSchema: z.ZodObject<{
    alternatives: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        match_pct: z.ZodDefault<z.ZodNumber>;
        remarks: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type AlternativeItemsInput = z.input<typeof AlternativeItemsInputSchema>;
declare const AlternativeItemsSchema: z.ZodObject<{
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    alternatives: z.ZodArray<z.ZodObject<{
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        status: z.ZodEnum<{
            active: "active";
            inactive: "inactive";
        }>;
        on_hand: z.ZodString;
        match_pct: z.ZodNumber;
        remarks: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type AlternativeItems = z.infer<typeof AlternativeItemsSchema>;
declare const CatalogNumberQuerySchema: z.ZodObject<{
    supplier_id: z.ZodOptional<z.ZodUUID>;
    item_id: z.ZodOptional<z.ZodUUID>;
    q: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type CatalogNumberQuery = z.input<typeof CatalogNumberQuerySchema>;
/** A supplier's whole list of catalog numbers, saved at once. */
declare const SupplierCatalogInputSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        catalog_number: z.ZodString;
        description: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type SupplierCatalogInput = z.input<typeof SupplierCatalogInputSchema>;
declare const CatalogNumberSchema: z.ZodObject<{
    id: z.ZodString;
    supplier: z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    catalog_number: z.ZodString;
    description: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type CatalogNumber = z.infer<typeof CatalogNumberSchema>;
declare const CatalogNumbersSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        supplier: z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        catalog_number: z.ZodString;
        description: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const ReorderQuerySchema: z.ZodObject<{
    warehouse_id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
type ReorderQuery = z.input<typeof ReorderQuerySchema>;
/** inventory.reorder: what is at or below its reorder point, and how much brings it to its maximum. */
declare const ReorderSuggestionSchema: z.ZodObject<{
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    warehouse: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    on_hand: z.ZodString;
    reorder_point: z.ZodString;
    min_qty: z.ZodNullable<z.ZodString>;
    max_qty: z.ZodNullable<z.ZodString>;
    suggested_quantity: z.ZodString;
    preferred_supplier: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type ReorderSuggestion = z.infer<typeof ReorderSuggestionSchema>;
declare const ReorderSuggestionsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        on_hand: z.ZodString;
        reorder_point: z.ZodString;
        min_qty: z.ZodNullable<z.ZodString>;
        max_qty: z.ZodNullable<z.ZodString>;
        suggested_quantity: z.ZodString;
        preferred_supplier: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
}, z.core.$strip>;

declare const STOCK_DOCUMENT_KINDS: readonly ["receipt", "issue", "transfer", "adjustment", "count"];
type StockDocumentKind = (typeof STOCK_DOCUMENT_KINDS)[number];
/** Number prefixes: GR-000001, GI-…, TR-…, ADJ-…, CNT-…. */
declare const STOCK_DOCUMENT_PREFIX: Readonly<Record<StockDocumentKind, string>>;
declare const STOCK_DOCUMENT_STATUSES: readonly ["draft", "submitted", "approved", "dispatched", "received", "counting", "counted", "posted", "cancelled"];
type StockDocumentStatus = (typeof STOCK_DOCUMENT_STATUSES)[number];
/** Why stock was adjusted (§6.6.1 "reason codes"). Losses take stock away; found adds it. */
declare const ADJUSTMENT_REASONS: readonly ["wastage", "damage", "expiry", "theft", "found", "correction", "other"];
type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];
declare const LOSS_REASONS: readonly AdjustmentReason[];
declare const TransferInputSchema: z.ZodObject<{
    from_warehouse_id: z.ZodUUID;
    to_warehouse_id: z.ZodUUID;
    reference: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    lines: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        quantity: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
        note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type TransferInput = z.input<typeof TransferInputSchema>;
/** What arrived, line by line, in each line's unit; lines left out arrived in full. */
declare const TransferReceiptSchema: z.ZodObject<{
    lines: z.ZodDefault<z.ZodArray<z.ZodObject<{
        line_id: z.ZodUUID;
        received_quantity: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
    }, z.core.$strip>>>;
    note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type TransferReceipt = z.input<typeof TransferReceiptSchema>;
declare const AdjustmentInputSchema: z.ZodObject<{
    warehouse_id: z.ZodUUID;
    reason: z.ZodEnum<{
        other: "other";
        wastage: "wastage";
        damage: "damage";
        expiry: "expiry";
        theft: "theft";
        found: "found";
        correction: "correction";
    }>;
    reference: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    lines: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        quantity: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
        unit_cost: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
        note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type AdjustmentInput = z.input<typeof AdjustmentInputSchema>;
/** Approve or return with a remark (required to return). */
declare const StockDecisionSchema: z.ZodObject<{
    remark: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
declare const COUNT_SCOPES: readonly ["full", "partial"];
declare const CountInputSchema: z.ZodObject<{
    warehouse_id: z.ZodUUID;
    scope: z.ZodEnum<{
        full: "full";
        partial: "partial";
    }>;
    item_ids: z.ZodDefault<z.ZodArray<z.ZodUUID>>;
    category_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    blind: z.ZodDefault<z.ZodBoolean>;
    reference: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type CountInput = z.input<typeof CountInputSchema>;
/** Counted quantities in base units; an item not on the count adds a line (stock found). */
declare const CountEntriesSchema: z.ZodObject<{
    lines: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        counted_quantity: z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type CountEntries = z.input<typeof CountEntriesSchema>;
declare const StockDocumentQuerySchema: z.ZodObject<{
    kind: z.ZodOptional<z.ZodEnum<{
        receipt: "receipt";
        issue: "issue";
        adjustment: "adjustment";
        count: "count";
        transfer: "transfer";
    }>>;
    status: z.ZodOptional<z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        cancelled: "cancelled";
        submitted: "submitted";
        dispatched: "dispatched";
        received: "received";
        counting: "counting";
        counted: "counted";
        posted: "posted";
    }>>;
    warehouse_id: z.ZodOptional<z.ZodUUID>;
    q: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type StockDocumentQuery = z.input<typeof StockDocumentQuerySchema>;
declare const StockDocumentSummarySchema: z.ZodObject<{
    id: z.ZodString;
    number: z.ZodString;
    kind: z.ZodEnum<{
        receipt: "receipt";
        issue: "issue";
        adjustment: "adjustment";
        count: "count";
        transfer: "transfer";
    }>;
    status: z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        cancelled: "cancelled";
        submitted: "submitted";
        dispatched: "dispatched";
        received: "received";
        counting: "counting";
        counted: "counted";
        posted: "posted";
    }>;
    warehouse: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    to_warehouse: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    reason: z.ZodNullable<z.ZodEnum<{
        other: "other";
        wastage: "wastage";
        damage: "damage";
        expiry: "expiry";
        theft: "theft";
        found: "found";
        correction: "correction";
    }>>;
    reference: z.ZodNullable<z.ZodString>;
    lines: z.ZodNumber;
    value: z.ZodNullable<z.ZodString>;
    created_at: z.ZodString;
    posted_at: z.ZodNullable<z.ZodString>;
    version: z.ZodNumber;
}, z.core.$strip>;
type StockDocumentSummary = z.infer<typeof StockDocumentSummarySchema>;
declare const StockDocumentsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        number: z.ZodString;
        kind: z.ZodEnum<{
            receipt: "receipt";
            issue: "issue";
            adjustment: "adjustment";
            count: "count";
            transfer: "transfer";
        }>;
        status: z.ZodEnum<{
            draft: "draft";
            approved: "approved";
            cancelled: "cancelled";
            submitted: "submitted";
            dispatched: "dispatched";
            received: "received";
            counting: "counting";
            counted: "counted";
            posted: "posted";
        }>;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        to_warehouse: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        reason: z.ZodNullable<z.ZodEnum<{
            other: "other";
            wastage: "wastage";
            damage: "damage";
            expiry: "expiry";
            theft: "theft";
            found: "found";
            correction: "correction";
        }>>;
        reference: z.ZodNullable<z.ZodString>;
        lines: z.ZodNumber;
        value: z.ZodNullable<z.ZodString>;
        created_at: z.ZodString;
        posted_at: z.ZodNullable<z.ZodString>;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const StockDocumentLineSchema: z.ZodObject<{
    id: z.ZodString;
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    factor: z.ZodString;
    base_unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    quantity: z.ZodString;
    base_quantity: z.ZodString;
    unit_cost: z.ZodNullable<z.ZodString>;
    received_quantity: z.ZodNullable<z.ZodString>;
    short_quantity: z.ZodNullable<z.ZodString>;
    expected_quantity: z.ZodNullable<z.ZodString>;
    counted_quantity: z.ZodNullable<z.ZodString>;
    variance: z.ZodNullable<z.ZodString>;
    note: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type StockDocumentLine = z.infer<typeof StockDocumentLineSchema>;
declare const StockDocumentSchema: z.ZodObject<{
    id: z.ZodString;
    number: z.ZodString;
    kind: z.ZodEnum<{
        receipt: "receipt";
        issue: "issue";
        adjustment: "adjustment";
        count: "count";
        transfer: "transfer";
    }>;
    status: z.ZodEnum<{
        draft: "draft";
        approved: "approved";
        cancelled: "cancelled";
        submitted: "submitted";
        dispatched: "dispatched";
        received: "received";
        counting: "counting";
        counted: "counted";
        posted: "posted";
    }>;
    warehouse: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    to_warehouse: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    reason: z.ZodNullable<z.ZodEnum<{
        other: "other";
        wastage: "wastage";
        damage: "damage";
        expiry: "expiry";
        theft: "theft";
        found: "found";
        correction: "correction";
    }>>;
    reference: z.ZodNullable<z.ZodString>;
    lines: z.ZodNumber;
    value: z.ZodNullable<z.ZodString>;
    created_at: z.ZodString;
    posted_at: z.ZodNullable<z.ZodString>;
    version: z.ZodNumber;
    note: z.ZodNullable<z.ZodString>;
    blind: z.ZodBoolean;
    count_scope: z.ZodNullable<z.ZodEnum<{
        full: "full";
        partial: "partial";
    }>>;
    document_lines: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        factor: z.ZodString;
        base_unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity: z.ZodString;
        base_quantity: z.ZodString;
        unit_cost: z.ZodNullable<z.ZodString>;
        received_quantity: z.ZodNullable<z.ZodString>;
        short_quantity: z.ZodNullable<z.ZodString>;
        expected_quantity: z.ZodNullable<z.ZodString>;
        counted_quantity: z.ZodNullable<z.ZodString>;
        variance: z.ZodNullable<z.ZodString>;
        note: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    approval_threshold: z.ZodNullable<z.ZodString>;
    decision_remark: z.ZodNullable<z.ZodString>;
    created_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    submitted_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    approved_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    dispatched_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    dispatched_at: z.ZodNullable<z.ZodString>;
    received_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    received_at: z.ZodNullable<z.ZodString>;
    posted_by: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type StockDocument = z.infer<typeof StockDocumentSchema>;

declare const LedgerReportQuerySchema: z.ZodObject<{
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    item_id: z.ZodUUID;
    warehouse_id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
type LedgerReportQuery = z.input<typeof LedgerReportQuerySchema>;
declare const LedgerReportSchema: z.ZodObject<{
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    warehouse: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    from: z.ZodString;
    to: z.ZodString;
    opening: z.ZodString;
    closing: z.ZodString;
    rows: z.ZodArray<z.ZodObject<{
        moved_at: z.ZodString;
        document_number: z.ZodString;
        kind: z.ZodEnum<{
            receipt: "receipt";
            issue: "issue";
            transfer_out: "transfer_out";
            transfer_in: "transfer_in";
            adjustment: "adjustment";
            count: "count";
        }>;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity: z.ZodString;
        balance: z.ZodString;
        unit_cost: z.ZodNullable<z.ZodString>;
        reference: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type LedgerReport = z.infer<typeof LedgerReportSchema>;
declare const VALUATION_GROUPS: readonly ["item", "warehouse", "category"];
declare const ValuationReportQuerySchema: z.ZodObject<{
    warehouse_id: z.ZodOptional<z.ZodUUID>;
    category_id: z.ZodOptional<z.ZodUUID>;
    group_by: z.ZodDefault<z.ZodEnum<{
        item: "item";
        category: "category";
        warehouse: "warehouse";
    }>>;
}, z.core.$strip>;
type ValuationReportQuery = z.input<typeof ValuationReportQuerySchema>;
declare const ValuationReportSchema: z.ZodObject<{
    group_by: z.ZodEnum<{
        item: "item";
        category: "category";
        warehouse: "warehouse";
    }>;
    rows: z.ZodArray<z.ZodObject<{
        key: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        unit: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        quantity: z.ZodNullable<z.ZodString>;
        average_cost: z.ZodNullable<z.ZodString>;
        value: z.ZodString;
        share_pct: z.ZodString;
    }, z.core.$strip>>;
    total_value: z.ZodString;
}, z.core.$strip>;
type ValuationReport = z.infer<typeof ValuationReportSchema>;
declare const MOVEMENT_CLASSES: readonly ["fast", "slow", "non_moving"];
declare const MovementReportQuerySchema: z.ZodObject<{
    fast_days: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    slow_days: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    warehouse_id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
type MovementReportQuery = z.input<typeof MovementReportQuerySchema>;
declare const MovementReportSchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    rows: z.ZodArray<z.ZodObject<{
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity_in: z.ZodString;
        quantity_out: z.ZodString;
        on_hand: z.ZodString;
        last_issue: z.ZodNullable<z.ZodString>;
        days_since_issue: z.ZodNullable<z.ZodNumber>;
        class: z.ZodEnum<{
            fast: "fast";
            slow: "slow";
            non_moving: "non_moving";
        }>;
    }, z.core.$strip>>;
    counts: z.ZodObject<{
        fast: z.ZodNumber;
        slow: z.ZodNumber;
        non_moving: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$strip>;
type MovementReport = z.infer<typeof MovementReportSchema>;
declare const AdjustmentReportQuerySchema: z.ZodObject<{
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    warehouse_id: z.ZodOptional<z.ZodUUID>;
    reason: z.ZodOptional<z.ZodEnum<{
        other: "other";
        wastage: "wastage";
        damage: "damage";
        expiry: "expiry";
        theft: "theft";
        found: "found";
        correction: "correction";
    }>>;
}, z.core.$strip>;
type AdjustmentReportQuery = z.input<typeof AdjustmentReportQuerySchema>;
declare const AdjustmentReportSchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    by_reason: z.ZodArray<z.ZodObject<{
        reason: z.ZodEnum<{
            other: "other";
            wastage: "wastage";
            damage: "damage";
            expiry: "expiry";
            theft: "theft";
            found: "found";
            correction: "correction";
        }>;
        documents: z.ZodNumber;
        quantity_added: z.ZodString;
        quantity_removed: z.ZodString;
        value: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    rows: z.ZodArray<z.ZodObject<{
        document_number: z.ZodString;
        posted_at: z.ZodString;
        reason: z.ZodEnum<{
            other: "other";
            wastage: "wastage";
            damage: "damage";
            expiry: "expiry";
            theft: "theft";
            found: "found";
            correction: "correction";
        }>;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity: z.ZodString;
        value: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type AdjustmentReport = z.infer<typeof AdjustmentReportSchema>;
declare const InTransitReportSchema: z.ZodObject<{
    rows: z.ZodArray<z.ZodObject<{
        document_number: z.ZodString;
        dispatched_at: z.ZodString;
        days_in_transit: z.ZodNumber;
        from_warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        to_warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        quantity: z.ZodString;
        value: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    total_value: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type InTransitReport = z.infer<typeof InTransitReportSchema>;
declare const CountVarianceReportQuerySchema: z.ZodObject<{
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    warehouse_id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
type CountVarianceReportQuery = z.input<typeof CountVarianceReportQuerySchema>;
declare const CountVarianceReportSchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    rows: z.ZodArray<z.ZodObject<{
        document_number: z.ZodString;
        posted_at: z.ZodString;
        warehouse: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        expected: z.ZodString;
        counted: z.ZodString;
        variance: z.ZodString;
        value: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    total_variance_value: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type CountVarianceReport = z.infer<typeof CountVarianceReportSchema>;

/** Prices of a derived list are rounded to a multiple of this: none, 0.05, 1, 5, 10 … */
declare const PRICE_ROUNDINGS: readonly ["none", "0.01", "0.05", "0.1", "0.5", "1", "5", "10", "50", "100"];
type PriceRounding = (typeof PRICE_ROUNDINGS)[number];
declare const PriceListInputSchema: z.ZodObject<{
    code: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    name: z.ZodString;
    currency: z.ZodDefault<z.ZodString>;
    base_price_list_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    factor: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>;
    rounding: z.ZodDefault<z.ZodEnum<{
        1: "1";
        100: "100";
        none: "none";
        0.01: "0.01";
        0.05: "0.05";
        0.1: "0.1";
        0.5: "0.5";
        5: "5";
        10: "10";
        50: "50";
    }>>;
    prices_include_tax: z.ZodDefault<z.ZodBoolean>;
    valid_from: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    valid_to: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    description: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
type PriceListInput = z.input<typeof PriceListInputSchema>;
declare const PriceListSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    currency: z.ZodString;
    base_price_list: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    factor: z.ZodString;
    rounding: z.ZodEnum<{
        1: "1";
        100: "100";
        none: "none";
        0.01: "0.01";
        0.05: "0.05";
        0.1: "0.1";
        0.5: "0.5";
        5: "5";
        10: "10";
        50: "50";
    }>;
    prices_include_tax: z.ZodBoolean;
    is_default: z.ZodBoolean;
    valid_from: z.ZodNullable<z.ZodString>;
    valid_to: z.ZodNullable<z.ZodString>;
    description: z.ZodNullable<z.ZodString>;
    prices: z.ZodNumber;
    archived_at: z.ZodNullable<z.ZodString>;
    updated_at: z.ZodString;
    version: z.ZodNumber;
}, z.core.$strip>;
type PriceList = z.infer<typeof PriceListSchema>;
declare const PriceListsSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        currency: z.ZodString;
        base_price_list: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>;
        factor: z.ZodString;
        rounding: z.ZodEnum<{
            1: "1";
            100: "100";
            none: "none";
            0.01: "0.01";
            0.05: "0.05";
            0.1: "0.1";
            0.5: "0.5";
            5: "5";
            10: "10";
            50: "50";
        }>;
        prices_include_tax: z.ZodBoolean;
        is_default: z.ZodBoolean;
        valid_from: z.ZodNullable<z.ZodString>;
        valid_to: z.ZodNullable<z.ZodString>;
        description: z.ZodNullable<z.ZodString>;
        prices: z.ZodNumber;
        archived_at: z.ZodNullable<z.ZodString>;
        updated_at: z.ZodString;
        version: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** A list's own prices, saved whole (If-Match the list's version). */
declare const PriceListItemsInputSchema: z.ZodObject<{
    prices: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        min_quantity: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>;
        price: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
        valid_from: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        valid_to: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PriceListItemsInput = z.input<typeof PriceListItemsInputSchema>;
declare const PriceLineSchema: z.ZodObject<{
    id: z.ZodString;
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    min_quantity: z.ZodString;
    price: z.ZodString;
    valid_from: z.ZodNullable<z.ZodString>;
    valid_to: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type PriceLine = z.infer<typeof PriceLineSchema>;
declare const PriceListItemsSchema: z.ZodObject<{
    price_list: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        min_quantity: z.ZodString;
        price: z.ZodString;
        valid_from: z.ZodNullable<z.ZodString>;
        valid_to: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** Raise or lower a list's own prices by a percentage (−10 lowers by 10%). */
declare const PriceUpdateSchema: z.ZodObject<{
    change_pct: z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>;
    category_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
    item_ids: z.ZodDefault<z.ZodArray<z.ZodUUID>>;
    rounding: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodEnum<{
        1: "1";
        100: "100";
        none: "none";
        0.01: "0.01";
        0.05: "0.05";
        0.1: "0.1";
        0.5: "0.5";
        5: "5";
        10: "10";
        50: "50";
    }>>>, z.ZodTransform<"1" | "100" | "none" | "0.01" | "0.05" | "0.1" | "0.5" | "5" | "10" | "50" | null, "1" | "100" | "none" | "0.01" | "0.05" | "0.1" | "0.5" | "5" | "10" | "50" | null | undefined>>;
}, z.core.$strip>;
type PriceUpdate = z.input<typeof PriceUpdateSchema>;
declare const PriceUpdateResultSchema: z.ZodObject<{
    updated: z.ZodNumber;
    version: z.ZodNumber;
}, z.core.$strip>;
/** A customer's own price for an item: a fixed price, or a discount on its list price. */
declare const SpecialPricesInputSchema: z.ZodObject<{
    prices: z.ZodArray<z.ZodObject<{
        item_id: z.ZodUUID;
        unit_id: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodUUID>>, z.ZodTransform<string | null, string | null | undefined>>;
        min_quantity: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>;
        price: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
        discount_pct: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>>, z.ZodTransform<string | null, string | null | undefined>>;
        valid_from: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        valid_to: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type SpecialPricesInput = z.input<typeof SpecialPricesInputSchema>;
declare const SpecialPriceSchema: z.ZodObject<{
    id: z.ZodString;
    customer: z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    min_quantity: z.ZodString;
    price: z.ZodNullable<z.ZodString>;
    discount_pct: z.ZodNullable<z.ZodString>;
    valid_from: z.ZodNullable<z.ZodString>;
    valid_to: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type SpecialPrice = z.infer<typeof SpecialPriceSchema>;
declare const SpecialPricesSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        customer: z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        item: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        unit: z.ZodObject<{
            id: z.ZodString;
            code: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>;
        min_quantity: z.ZodString;
        price: z.ZodNullable<z.ZodString>;
        discount_pct: z.ZodNullable<z.ZodString>;
        valid_from: z.ZodNullable<z.ZodString>;
        valid_to: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const SpecialPriceQuerySchema: z.ZodObject<{
    customer_id: z.ZodOptional<z.ZodUUID>;
    item_id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
declare const PriceQuoteQuerySchema: z.ZodObject<{
    item_id: z.ZodUUID;
    unit_id: z.ZodOptional<z.ZodUUID>;
    quantity: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>, z.ZodTransform<string, string | number>>>;
    customer_id: z.ZodOptional<z.ZodUUID>;
    price_list_id: z.ZodOptional<z.ZodUUID>;
    date: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PriceQuoteQuery = z.input<typeof PriceQuoteQuerySchema>;
declare const PRICE_SOURCES: readonly ["special_price", "price_list", "base_price_list", "none"];
declare const PriceQuoteSchema: z.ZodObject<{
    item: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    unit: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    quantity: z.ZodString;
    price_list: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    source: z.ZodEnum<{
        price_list: "price_list";
        none: "none";
        base_price_list: "base_price_list";
        special_price: "special_price";
    }>;
    list_price: z.ZodNullable<z.ZodString>;
    discount_pct: z.ZodString;
    unit_price: z.ZodNullable<z.ZodString>;
    line_total: z.ZodNullable<z.ZodString>;
    prices_include_tax: z.ZodBoolean;
    currency: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type PriceQuote = z.infer<typeof PriceQuoteSchema>;

export { ACCESS_VERSION_HEADER, ADDRESS_KINDS, ADJUSTMENT_REASONS, ANNUAL_STATUSES, APPROVAL_ACTIONS, AUDIENCES, AcceptedSchema, AdjustmentInputSchema, AdjustmentReportQuerySchema, AdjustmentReportSchema, AlternativeItemsInputSchema, AlternativeItemsSchema, AnnualBudgetCreateSchema, AnnualBudgetSchema, AnnualBudgetSummarySchema, AnnualBudgetsSchema, ApprovalDecisionSchema, ApprovalRejectSchema, ApprovalSchema, ApprovalsSchema, ArchiveRequestSchema, AuditEntrySchema, AuditPageSchema, AuditQuerySchema, BUDGET_HEAD_KINDS, BarcodeLookupSchema, BudgetHeadInputSchema, BudgetHeadSchema, BudgetHeadsSchema, BudgetProposalInputSchema, BudgetProposalLineInputSchema, BudgetProposalListQuerySchema, BudgetProposalSchema, BudgetProposalSummarySchema, BudgetProposalsSchema, BudgetScenarioCopySchema, BudgetScenarioInputSchema, BudgetScenarioLineInputSchema, BudgetScenarioLineSchema, BudgetScenarioLinesInputSchema, BudgetScenarioListQuerySchema, BudgetScenarioSchema, BudgetScenarioSummarySchema, BudgetScenariosSchema, CATALOGUE, CONSOLE_MENU, COUNT_SCOPES, CROCKFORD_ALPHABET, CatalogNumberQuerySchema, CatalogNumberSchema, CatalogNumbersSchema, CatalogueFeatureViewSchema, CatalogueModuleViewSchema, CatalogueModulesSchema, ChangePasswordRequestSchema, ChangeResultSchema, CodeSchema, ConsoleSearchSchema, CostCentreInputSchema, CostCentreSchema, CostCentresSchema, CountEntriesSchema, CountInputSchema, CountVarianceReportQuerySchema, CountVarianceReportSchema, CountryPackDataSchema, CountryPackDetailSchema, CountryPackDraftCreateSchema, CountryPackDraftUpdateSchema, CountryPackSummarySchema, CountryPacksSchema, CustomerProfileInputSchema, CustomerProfileSchema, DUPLICATE_REASONS, DecisionRequestSchema, DepartmentInputSchema, DepartmentSchema, DepartmentsSchema, DistributionMethodInputSchema, DistributionMethodSchema, DistributionMethodsSchema, DoneSchema, EMAIL_QUEUE, EMAIL_TEMPLATES, EmailChangeRequestSchema, EmailJobSchema, EmailSchema, FEATURES, FEATURE_STATES, FISCAL_MONTHS, FeatureDisplayPatchSchema, FeatureFlagsResponseSchema, FieldErrorSchema, FiscalYearSchema, ForgotPasswordRequestSchema, GENERAL_BUSINESS, GrantSchema, HealthResponseSchema, ITEM_STATUSES, ITEM_TYPES, InTransitReportSchema, InviteStaffRequestSchema, ItemCategoriesSchema, ItemCategoryInputSchema, ItemCategorySchema, ItemDetailSchema, ItemInputSchema, ItemListQuerySchema, ItemPageSchema, ItemSchema, JwksSchema, LIMIT_KEYS, LIMIT_POLICIES, LOSS_REASONS, LedgerReportQuerySchema, LedgerReportSchema, LimitUsageSchema, LinkTokenRequestSchema, LoadAnnualBudgetSchema, LoginRequestSchema, LoginResponseSchema, MAX_PLATFORM_OWNERS, MODULES, MODULE_CATEGORIES, MOVEMENT_CLASSES, MasterArchiveSchema, MasterListQuerySchema, MeAccessSchema, MeSchema, MemberChoicesSchema, MembershipSummarySchema, MembershipsSchema, MenuEntrySchema, MfaEnrolConfirmRequestSchema, MfaEnrolmentRequiredSchema, MfaRequiredSchema, MfaVerifyRequestSchema, ModuleDisplayPatchSchema, MovementReportQuerySchema, MovementReportSchema, PAKISTAN_1_0, PARTY_KINDS, PARTY_ROLES, PARTY_STATUSES, PASSWORD_POLICY, PERMISSION_KEYS, PRICE_ROUNDINGS, PRICE_SOURCES, PROBLEM_CODES, PROPOSAL_STATUSES, PageQuerySchema, PartyActivitySchema, PartyAddressInputSchema, PartyAddressSchema, PartyArchiveRequestSchema, PartyContactInputSchema, PartyContactSchema, PartyDetailSchema, PartyDuplicateQuerySchema, PartyDuplicatesSchema, PartyInputSchema, PartyListQuerySchema, PartyMembersSchema, PartyPageSchema, PartySummarySchema, PlanPricesRequestSchema, PlanSchema, PlanUpsertSchema, PlansSchema, PriceLineSchema, PriceListInputSchema, PriceListItemsInputSchema, PriceListItemsSchema, PriceListSchema, PriceListsSchema, PriceQuoteQuerySchema, PriceQuoteSchema, PriceUpdateResultSchema, PriceUpdateSchema, PricesSchema, ProblemDetailsSchema, PublishRequestSchema, READ_ONLY_ACTIONS, RELEASES, RESERVED_SLUGS, RESTAURANT_CAFE, ReadinessResponseSchema, RecoveryCodesSchema, RefreshRequestSchema, ReorderQuerySchema, ReorderSuggestionSchema, ReorderSuggestionsSchema, ResetPasswordRequestSchema, RoleTemplateSchema, SCHOOL_K12, SCOPE_TYPES, SEMVER, SENSITIVE_GROUPS, SHIPPED_TEMPLATES, SLUG_PATTERN, STAFF_MATRIX, STAFF_PERMISSIONS, STAFF_ROLES, STANDARD_ACTIONS, STATUSES, STOCK_DOCUMENT_KINDS, STOCK_DOCUMENT_PREFIX, STOCK_DOCUMENT_STATUSES, STOCK_MOVE_KINDS, SensitiveValueSchema, SessionSummarySchema, SessionsSchema, SignedInSchema, SlugSchema, SpecialPriceQuerySchema, SpecialPriceSchema, SpecialPricesInputSchema, SpecialPricesSchema, StaffAccessSchema, StaffDeactivateRequestSchema, StaffEnrolledSchema, StaffListSchema, StaffMeSchema, StaffMemberSchema, StaffRolesRequestSchema, StaffSetupInfoSchema, StaffSetupRequestSchema, StepUpRequestSchema, StockBalanceSchema, StockBalancesSchema, StockDecisionSchema, StockDocumentLineSchema, StockDocumentQuerySchema, StockDocumentSchema, StockDocumentSummarySchema, StockDocumentsSchema, StockIssueSchema, StockMoveSchema, StockMovesSchema, StockPostedSchema, StockQuerySchema, StockReceiptSchema, SupplierCatalogInputSchema, SupplierProfileInputSchema, SupplierProfileSchema, SwitchRequestSchema, TEMPLATE_STATUSES, TENANT_CODE_PATTERN, TENANT_STATUSES, TERM_CONCEPTS, TemplateDefinitionSchema, TemplateDetailSchema, TemplateDiffSchema, TemplateDraftCreateSchema, TemplateDraftUpdateSchema, TemplateSummarySchema, TemplatesSchema, TenantCodeSchema, TotpConfirmRequestSchema, TotpEnrolmentSchema, TransferInputSchema, TransferReceiptSchema, UUID_V7_PATTERN, UnitInputSchema, UnitSchema, UnitsSchema, UuidSchema, VALUATION_GROUPS, ValuationReportQuerySchema, ValuationReportSchema, WAREHOUSE_TYPES, WIZARD_STEPS, WarehouseInputSchema, WarehouseSchema, WarehousesSchema, actions, allowedByFeatureState, allowedByTenantStatus, buildCatalogue, buildTemplate, canAccess, canEnterTenant, checkPassword, consoleMenuOf, countryPackProblems, defineModule, effectiveFeatures, feature, featuresOfPermission, fiscalYearLabel, generateTenantCode, getFeature, getModule, grantCovers, maskSensitive, normalizePassword, pageSchema, passwordLength, percentOf, randomTenantCode, role, slugProblem, spreadOverMonths, staffPermissionsOf, sumDecimals, templateDiff, templateFeatures, templateProblems, uuidv7 };
export type { AccessTokenClaims, AddressKind, AdjustmentInput, AdjustmentReason, AdjustmentReport, AdjustmentReportQuery, AlternativeItems, AlternativeItemsInput, AnnualBudget, AnnualBudgetCreate, AnnualBudgetSummary, AnnualStatus, Approval, ApprovalAction, Audience, AuditEntry, BudgetHead, BudgetHeadInput, BudgetHeadKind, BudgetProposal, BudgetProposalInput, BudgetProposalListQuery, BudgetProposalSummary, BudgetScenario, BudgetScenarioCopy, BudgetScenarioInput, BudgetScenarioLine, BudgetScenarioLinesInput, BudgetScenarioListQuery, BudgetScenarioSummary, CatalogNumber, CatalogNumberQuery, Catalogue, ChangeResult, CostCentre, CostCentreInput, CountEntries, CountInput, CountVarianceReport, CountVarianceReportQuery, CountryPackData, CustomerProfile, CustomerProfileInput, Department, DepartmentInput, DistributionMethod, DistributionMethodInput, DuplicateReason, EmailJob, EmailTemplate, FeatureDefinition, FeatureFlagsResponse, FeatureInput, FeatureState, FieldError, FiscalMonth, Grant, GrantSpec, HealthResponse, InTransitReport, Item, ItemCategoryInput, ItemDetail, ItemInput, ItemListQuery, ItemStatus, ItemType, LedgerReport, LedgerReportQuery, LimitKey, LimitUsage, LoginResponse, MasterListQuery, Me, MeAccess, MemberChoices, MemberRef, MembershipSummary, MenuEntry, ModuleCategory, ModuleDefinition, ModuleInput, MovementReport, MovementReportQuery, Page, PageQuery, PartyActivity, PartyAddress, PartyAddressInput, PartyContact, PartyContactInput, PartyDetail, PartyDuplicateQuery, PartyDuplicates, PartyInput, PartyInputParsed, PartyKind, PartyListQuery, PartyMembers, PartyPage, PartyRole, PartyStatus, PartySummary, PasswordContext, PasswordRule, PasswordRuleKey, PlanView, PriceLine, PriceList, PriceListInput, PriceListItemsInput, PriceQuote, PriceQuoteQuery, PriceRounding, PriceUpdate, ProblemCode, ProblemDetails, ProposalStatus, ReadinessResponse, Ref, Release, ReorderQuery, ReorderSuggestion, ResourceInput, RoleSpec, RoleTemplate, ScopeType, ScopedRecord, SensitiveGroup, SensitiveValue, SignedIn, SlugProblem, SpecialPrice, SpecialPricesInput, StaffAccess, StaffGrantMode, StaffMember, StaffPermission, StaffRoleKey, StandardAction, Status, StockBalance, StockDocument, StockDocumentKind, StockDocumentLine, StockDocumentQuery, StockDocumentStatus, StockDocumentSummary, StockIssue, StockMove, StockMoveKind, StockQuery, StockReceipt, SupplierCatalogInput, SupplierProfile, SupplierProfileInput, TemplateDefinition, TemplateDetail, TemplateStatus, TenantStatus, TransferInput, TransferReceipt, UnitInput, ValuationReport, ValuationReportQuery, WarehouseInput };
