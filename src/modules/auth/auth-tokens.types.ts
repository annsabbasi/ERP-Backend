import type { UserRoleType } from '@prisma/client';

export type AccessTokenPayload = {
  sub: string;
  email: string;
  companyId: string | null;
  isSuperAdmin: boolean;
  roleType: UserRoleType;
  departmentId: string | null;
  branchId: string | null;
  /** Module slugs this user may reach — consumed by ModuleAccessGuard. */
  enabledModuleSlugs: string[];
  /** users.authzVersion at issue time; a token with an older value is refused. */
  av: number;
  /** Set while the password is expired: only change-password, profile and logout work. */
  passwordExpired?: boolean;
  type: 'access';
};

export type RefreshTokenPayload = {
  sub: string;
  jti: string;
  type: 'refresh';
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
};

/** 401 codes the client acts on. */
export const AUTHZ_STALE = 'AUTHZ_STALE';
export const SESSION_ENDED = 'SESSION_ENDED';
