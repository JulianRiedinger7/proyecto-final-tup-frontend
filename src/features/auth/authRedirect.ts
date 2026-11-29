type RedirectLocation = {
  pathname?: unknown;
  search?: unknown;
  hash?: unknown;
};

const AUTH_PATHS = new Set(["/login", "/registro"]);

export function getRedirectPath(state: unknown, fallback = "/"): string {
  if (!state || typeof state !== "object" || !("from" in state)) {
    return fallback;
  }

  const { from } = state as { from?: unknown };
  if (!from || typeof from !== "object") {
    return fallback;
  }

  const { pathname, search, hash } = from as RedirectLocation;
  if (typeof pathname !== "string" || !pathname.startsWith("/") || pathname.startsWith("//")) {
    return fallback;
  }

  if (AUTH_PATHS.has(pathname)) {
    return fallback;
  }

  const safeSearch = typeof search === "string" ? search : "";
  const safeHash = typeof hash === "string" ? hash : "";
  return `${pathname}${safeSearch}${safeHash}`;
}

export function hasProtectedRedirect(state: unknown): boolean {
  return getRedirectPath(state, "") !== "";
}
