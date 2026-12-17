import { jest, describe, it, expect, afterEach } from "@jest/globals";
import { authApi } from "./authApi";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  jest.clearAllMocks();
});

describe("authApi.login", () => {
  it("sends the login request and returns the response data", async () => {
    const userData = { token: "test-token", username: "alex" };
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(userData),
    });
    globalThis.fetch = fetchMock;

    const result = await authApi.login("alex", "secret");

    expect(fetchMock).toHaveBeenCalledWith("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "alex", password: "secret" }),
    });
    expect(result).toEqual(userData);
  });

  it("throws an error when the response is not OK", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: false });
    globalThis.fetch = fetchMock;

    await expect(authApi.login("alex", "wrongPassword")).rejects.toThrow(
      "Invalid username or password",
    );
  });
});
