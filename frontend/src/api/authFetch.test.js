import {
  jest,
  describe,
  it,
  expect,
  afterEach,
  beforeEach,
} from "@jest/globals";
import { authFetch, setToken, getToken } from "./authFetch";

const originalFetch = globalThis.fetch;

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  localStorage.clear();
  jest.clearAllMocks();
});

describe("authFetch", () => {
  it("adds the bearer token and JSON-encodes an object body", async () => {
    setToken("test-token");

    const response = { status: 200 };
    const fetchMock = jest.fn().mockResolvedValue(response);
    globalThis.fetch = fetchMock;

    const result = await authFetch("/api/profile", {
      method: "POST",
      body: { name: "Alex" },
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, options] = fetchMock.mock.calls[0];

    expect(url).toBe("/api/profile");
    (expect(options.method).toBe("POST"),
      expect(options.body).toBe(JSON.stringify({ name: "Alex" })));
    expect(options.headers.get("Authorization")).toBe("Bearer test-token");
    expect(options.headers.get("Content-Type")).toBe("application/json");
    expect(result).toBe(response);
  });

  it("does not add an Authorization header when there is no token", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ status: 200 });
    globalThis.fetch = fetchMock;

    await authFetch("/api/profile");

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.has("Authorization")).toBe(false);
  });

  it("clears the token when the response status is 401", async () => {
    setToken("test-token");

    const fetchMock = jest.fn().mockResolvedValue({ status: 401 });
    globalThis.fetch = fetchMock;

    await authFetch("/api/profile");
    expect(getToken()).toBeNull();
  });

  it("preserves an existing Content-Type header", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ status: 200 });
    globalThis.fetch = fetchMock;

    await authFetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: "hello",
    });

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.get("Content-Type")).toBe("text/plain");
  });
});
