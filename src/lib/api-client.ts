
/**
 * Guard: endpoints passed to apiClient must NOT start with '/api/' because
 * API_BASE_URL already includes the '/api' prefix in both production ("/api")
 * and local development (derived from VITE_BACKEND_ORIGIN + "/api").
 * Auth endpoints ('/auth/...') are exempt as they use AUTH_BASE_URL.
 */
function assertNoDoubleApiPrefix(endpoint: string): void {
  if (import.meta.env.DEV && endpoint.startsWith('/api/')) {
    console.error(
      `[apiClient] Double /api prefix detected: endpoint "${endpoint}" should not start with "/api/" – ` +
      `the base URL already includes "/api". Remove the leading "/api" from the endpoint.`,
    );
  }
}

export const apiClient = {
  async get(endpoint: string, options?: RequestInit) {
    assertNoDoubleApiPrefix(endpoint);
    const base = resolveBase(endpoint);
    const response = await fetch(`${base}${endpoint}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
    return response;
  },

  async post(endpoint: string, data?: unknown, options?: RequestInit) {
    assertNoDoubleApiPrefix(endpoint);
    const base = resolveBase(endpoint);
    const response = await fetch(`${base}${endpoint}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
    return response;
  },

  async put(endpoint: string, data?: unknown, options?: RequestInit) {
    assertNoDoubleApiPrefix(endpoint);
    const base = resolveBase(endpoint);
    const response = await fetch(`${base}${endpoint}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
    return response;
  },

  async delete(endpoint: string, data?: unknown, options?: RequestInit) {
    assertNoDoubleApiPrefix(endpoint);
    const base = resolveBase(endpoint);
    const response = await fetch(`${base}${endpoint}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
    return response;
  },

  getLoginUrl() {
    // In production/test the frontend and backend share the same origin
    // (Apache reverse-proxies /auth/* to the backend), so a relative path
    // works and keeps the cookie on the correct domain.
    // In local dev VITE_BACKEND_ORIGIN must point to the backend directly
    // (e.g. http://127.0.0.1:8000) because the Vite dev-server would
    // otherwise treat the path as an SPA route.
    // Use AUTH_BASE_URL to respect local dev vs prod behavior
    return `${AUTH_BASE_URL}/auth/discord/login`;
  },

  getBaseUrl() {
    return API_BASE_URL;
  }
};
