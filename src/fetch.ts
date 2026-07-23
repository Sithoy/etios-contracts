/**
 * Shared fetch layer for the ETIOS typed clients.
 *
 * Carries the ETIOS request conventions (tenant hint, bearer token, bounded
 * timeout, shared error shape) so generated-path wrappers stay thin.
 */

export interface EtiosClientConfig {
  baseUrl: string;
  tenantDomain?: string;
  token?: string | null;
  timeoutMs?: number;
}

export interface EtiosResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
}

const DEFAULT_TIMEOUT_MS = 10_000;

export async function etiosFetch<T>(
  config: EtiosClientConfig,
  path: string,
  init?: {
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    body?: unknown;
    timeoutMs?: number;
  }
): Promise<EtiosResult<T>> {
  const url = new URL(path.startsWith("/") ? path : `/${path}`, config.baseUrl.replace(/\/?$/, "/"));
  if (config.tenantDomain) {
    url.searchParams.set("tenant_domain", config.tenantDomain);
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    init?.timeoutMs ?? config.timeoutMs ?? DEFAULT_TIMEOUT_MS
  );

  try {
    const response = await fetch(url, {
      method: init?.method ?? "GET",
      headers: {
        "content-type": "application/json",
        ...(config.token ? { authorization: `Bearer ${config.token}` } : {}),
      },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      signal: controller.signal,
    });

    const text = await response.text();
    const json = text ? safeJson(text) : null;

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data: null,
        error: extractError(json, response.status),
      };
    }
    return { ok: true, status: response.status, data: json as T, error: null };
  } catch (error) {
    return {
      ok: false,
      status: 502,
      data: null,
      error: error instanceof Error && error.name === "AbortError"
        ? "ETIOS request timed out."
        : "ETIOS is temporarily unavailable.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function extractError(json: unknown, status: number): string {
  if (json && typeof json === "object" && "detail" in json) {
    const detail = (json as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail[0] && typeof detail[0].msg === "string") {
      return detail[0].msg;
    }
  }
  return `ETIOS API returned ${status}`;
}
