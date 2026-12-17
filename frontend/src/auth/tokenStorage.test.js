import { describe, it, expect, beforeEach } from "@jest/globals";
import { getToken, setToken, clearToken } from "./tokenStorage";

beforeEach(() => {
  localStorage.clear();
});

describe("token storage", () => {
  it("returns null when no token has been saved", () => {
    expect(getToken()).toBeNull();
  });

  it("saves a token so it can be read later", () => {
    setToken("test-token");

    expect(getToken()).toBe("test-token");
  });

  it("removes the saved token", () => {
    setToken("test-token");

    clearToken();

    expect(getToken()).toBeNull();
  });
});
