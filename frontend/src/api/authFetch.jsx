const TOKEN_KEY = "flexpath_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function authFetch(url, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  let body = options.body;
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (
    body != null &&
    !isFormData &&
    typeof body === "object" &&
    !(body instanceof Blob)
  ) {
    body = JSON.stringify(body);
  }

  if (body != null && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(url, { ...options, body, headers });
  if (response.status === 401) {
    clearToken();
  }
  return response;
}
