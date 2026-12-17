import {
  jest,
  describe,
  it,
  expect,
  afterEach,
  beforeEach,
} from "@jest/globals";
import { ApiError, authFetch } from "./http";
import { getToken, clearToken } from "../auth/tokenStorage";

jest.mock("../auth/tokenStorage", () => ({
  getToken: jest.fn(),
  clearToken: jest.fn(),
}));

const originalFetch = globalThis.fetch;

beforeEach(() => {
  getToken.mockReturnValue(null);
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  jest.clearAllMocks();
});

describe("authFetch", () => {
  it("includes the token and returns the server's data", async () => {
    getToken.mockReturnValue("test-token");

    const data = { user: "Alex" };
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue(data),
    });
    globalThis.fetch = fetchMock;

    const result = await authFetch("/api/profile");

    expect(fetchMock).toHaveBeenCalledWith("/api/profile", {
      headers: {
        "Content-type": "application/json",
        Authorization: "Bearer test-token",
      },
    });
    expect(result).toEqual(data);
  });

  it("makes the request without a token when no token is saved", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({}),
    });
    globalThis.fetch = fetchMock;

    await authFetch("/api/profile");

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
  });

  it("clears an expired token and lets the app know", async () => {
    getToken.mockReturnValue("expired-token");

    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: jest.fn().mockResolvedValue({ error: "Unauthorized" }),
    });
    globalThis.fetch = fetchMock;

    const eventListener = jest.fn();
    window.addEventListener("auth:expired", eventListener);

    try {
      await expect(authFetch("/api/profile")).rejects.toThrow(ApiError);

      expect(clearToken).toHaveBeenCalledTimes(1);
      expect(eventListener).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener("auth:expired", eventListener);
    }
  });

  it("shows the server's message when a request fails", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: jest.fn().mockResolvedValue({ error: "Forbidden" }),
    });
    globalThis.fetch = fetchMock;

    await expect(authFetch("/api/private")).rejects.toMatchObject({
      name: "ApiError",
      message: "Forbidden",
      status: 403,
    });
  });

  it("returns null when the server has no content to send back", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });
    globalThis.fetch = fetchMock;

    await expect(authFetch("/api/logout")).resolves.toBeNull();
  });
});
