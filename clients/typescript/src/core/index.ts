/**
 * ETIOS Core platform client (identity, tenancy, billing, notifications).
 *
 * Types are generated from spec/core.openapi.json by `npm run generate:core`.
 * Hand-written convenience wrappers live here until generation runs.
 */

import { etiosFetch, type EtiosClientConfig, type EtiosResult } from "../fetch";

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

export function createCoreClient(config: EtiosClientConfig) {
  return {
    login: (email: string, password: string): Promise<EtiosResult<CoreLoginResponse>> =>
      etiosFetch<CoreLoginResponse>(config, "/api/auth/login", {
        method: "POST",
        body: { email, password },
      }),

    me: (): Promise<EtiosResult<CoreMeResponse>> =>
      etiosFetch<CoreMeResponse>(config, "/api/auth/me"),

    logout: (): Promise<EtiosResult<{ detail: string }>> =>
      etiosFetch(config, "/api/auth/logout", { method: "POST" }),

    logoutAll: (): Promise<EtiosResult<{ detail: string }>> =>
      etiosFetch(config, "/api/auth/logout-all", { method: "POST" }),
  };
}

export type * from "./schema.d.ts";
