/**
 * ETIOS Core platform client (identity, tenancy, billing, notifications).
 *
 * Types are generated from Core's published OpenAPI document.
 * Hand-written convenience wrappers live here until generation runs.
 */

import { etiosFetch, type EtiosClientConfig, type EtiosResult } from "../fetch.js";

export interface CoreLoginResponse {
  token: string;
  service_token?: string | null;
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    is_staff: boolean;
    is_superuser: boolean;
    must_change_password: boolean;
  };
}

export interface CoreMembership {
  client_id: string;
  client_name: string;
  client_slug: string;
  role: string;
  is_active: boolean;
  permissions: string[];
}

export interface CoreMeResponse {
  user: CoreLoginResponse["user"];
  memberships: CoreMembership[];
  preferences: Record<string, unknown>;
}

export interface CoreServiceTokenResponse {
  service_token: string;
}

export interface CoreActionChallenge {
  id: string;
  action_type: string;
  action_digest: string;
  required_permission: string;
  risk: string;
  requires_approval: boolean;
  status: string;
  expires_at: string;
  delivery_hint: string;
  grant_token?: string | null;
}

export interface CorePermission {
  id: string;
  codename: string;
  description: string;
  module: string;
}

export interface CoreTenantRole {
  id: string;
  code: string;
  name: string;
  description: string;
  is_system: boolean;
  permissions: string[];
}

export interface CoreTenantRoleCreate {
  code: string;
  name: string;
  description?: string | null;
  permissions?: string[];
}

export interface CoreTenantUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  is_active: boolean;
  created_at: string;
  role_id?: string | null;
  role_name?: string | null;
  permissions: string[];
}

export interface CoreTenantUserCreate {
  email: string;
  password: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  role?: string;
  is_active?: boolean;
  role_id?: string | null;
}

export function createCoreClient(config: EtiosClientConfig) {
  return {
    login: (email: string, password: string): Promise<EtiosResult<CoreLoginResponse>> =>
      etiosFetch<CoreLoginResponse>(config, "/api/auth/login", {
        method: "POST",
        body: { email, password },
      }),

    me: (): Promise<EtiosResult<CoreMeResponse>> =>
      etiosFetch<CoreMeResponse>(config, "/api/auth/me"),

    refreshServiceToken: (): Promise<EtiosResult<CoreServiceTokenResponse>> =>
      etiosFetch<CoreServiceTokenResponse>(config, "/api/auth/service-token", {
        method: "POST",
      }),

    requestActionChallenge: (
      actionType: string,
      actionDigest: string,
    ): Promise<EtiosResult<CoreActionChallenge>> =>
      etiosFetch(config, "/api/approvals/challenges", {
        method: "POST",
        body: {
          action_type: actionType,
          action_digest: actionDigest,
        },
      }),

    approveActionChallengeWithPassword: (
      challengeId: string,
      managerEmail: string,
      managerPassword: string,
    ): Promise<EtiosResult<CoreActionChallenge>> =>
      etiosFetch(
        config,
        `/api/approvals/challenges/${encodeURIComponent(challengeId)}/approve-with-password`,
        {
          method: "POST",
          body: {
            manager_email: managerEmail,
            manager_password: managerPassword,
          },
        },
      ),

    logout: (): Promise<EtiosResult<{ detail: string }>> =>
      etiosFetch(config, "/api/auth/logout", { method: "POST" }),

    logoutAll: (): Promise<EtiosResult<{ detail: string }>> =>
      etiosFetch(config, "/api/auth/logout-all", { method: "POST" }),

    changePassword: (
      currentPassword: string,
      newPassword: string,
    ): Promise<EtiosResult<{ detail: string }>> =>
      etiosFetch(config, "/api/auth/change-password", {
        method: "POST",
        body: { current_password: currentPassword, new_password: newPassword },
      }),

    listPermissions: (): Promise<EtiosResult<CorePermission[]>> =>
      etiosFetch(config, "/api/auth/permissions"),

    listRoles: (): Promise<EtiosResult<CoreTenantRole[]>> =>
      etiosFetch(config, "/api/auth/roles"),

    createRole: (role: CoreTenantRoleCreate): Promise<EtiosResult<CoreTenantRole>> =>
      etiosFetch(config, "/api/auth/roles", { method: "POST", body: role }),

    updateRole: (
      roleId: string,
      role: Partial<Pick<CoreTenantRole, "name" | "description" | "permissions">>,
    ): Promise<EtiosResult<CoreTenantRole>> =>
      etiosFetch(config, `/api/auth/roles/${encodeURIComponent(roleId)}`, {
        method: "PATCH",
        body: role,
      }),

    deleteRole: (roleId: string): Promise<EtiosResult<{ success: boolean }>> =>
      etiosFetch(config, `/api/auth/roles/${encodeURIComponent(roleId)}`, {
        method: "DELETE",
      }),

    listUsers: (): Promise<EtiosResult<CoreTenantUser[]>> =>
      etiosFetch(config, "/api/auth/users"),

    createUser: (user: CoreTenantUserCreate): Promise<EtiosResult<CoreTenantUser>> =>
      etiosFetch(config, "/api/auth/users", { method: "POST", body: user }),

    updateUser: (
      userId: string,
      user: Partial<Omit<CoreTenantUserCreate, "password">>,
    ): Promise<EtiosResult<CoreTenantUser>> =>
      etiosFetch(config, `/api/auth/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        body: user,
      }),

    deleteUser: (userId: string): Promise<EtiosResult<{ success: boolean }>> =>
      etiosFetch(config, `/api/auth/users/${encodeURIComponent(userId)}`, {
        method: "DELETE",
      }),

    resetUserPassword: (
      userId: string,
      password: string,
    ): Promise<EtiosResult<{ detail: string }>> =>
      etiosFetch(config, `/api/auth/users/${encodeURIComponent(userId)}/reset-password`, {
        method: "POST",
        body: { password },
      }),
  };
}

export type * from "./schema.d.ts";
