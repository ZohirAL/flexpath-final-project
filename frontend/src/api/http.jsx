// Adding authorization header and handling errors and expired tokens.

import { getToken, clearToken } from "../auth/tokenStorage";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function authFetch(url, options = {}) {
  const token = getToken();
  const headers = {
    "Content-type": "application/json",
    ...(options.headers || {}),
  };

  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });

  // if the token is rejected then clear it.
  if (res.status === 401 && token) {
    clearToken();
    window.dispatchEvent(new Event("auth:expired"));
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.error) {
        message = data.error;
      }
      // eslint-disable-next-line no-empty
    } catch {}
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return null;
  }
  return res.json();
}
