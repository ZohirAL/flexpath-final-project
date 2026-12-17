
import {
  jest,
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "./authContext";
import { authApi } from "../api/authApi";

jest.mock("../api/authApi", () => ({
  authApi: {
    login: jest.fn(),
  },
}));

function AuthControls() {
  const { username, isAuthenticated, login, logout } = useAuth();

  return (
    <div>
      <p>{isAuthenticated ? "Signed in" : "Signed out"}</p>
      <p>{username || "No username"}</p>
      <button onClick={() => login("alex", "secret")}>Sign in</button>
      <button onClick={logout}>Sign out</button>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
  authApi.login.mockReset();
});

afterEach(() => {
  localStorage.clear();
});

describe("AuthProvider", () => {
  it("signs in and saves the token and username", async () => {
    const response = { accessToken: { token: "test-token" } };
    authApi.login.mockResolvedValue(response);

    render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Signed in")).toBeTruthy();
    expect(screen.getByText("alex")).toBeTruthy();
    expect(localStorage.getItem("flexpath_token")).toBe("test-token");
    expect(localStorage.getItem("flexpath_username")).toBe("alex");
    expect(authApi.login).toHaveBeenCalledWith("alex", "secret");
  });

  it("signs out and removes the saved login details", async () => {
    localStorage.setItem("flexpath_token", "test-token");
    localStorage.setItem("flexpath_username", "alex");

    render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(screen.getByText("Signed out")).toBeTruthy();
    });

    expect(screen.getByText("No username")).toBeTruthy();
    expect(localStorage.getItem("flexpath_token")).toBeNull();
    expect(localStorage.getItem("flexpath_username")).toBeNull();
  });

  it("signs out when the session expires", async () => {
    localStorage.setItem("flexpath_token", "expired-token");
    localStorage.setItem("flexpath_username", "alex");

    render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    window.dispatchEvent(new Event("auth:expired"));

    await waitFor(() => {
      expect(screen.getByText("Signed out")).toBeTruthy();
    });

    expect(screen.getByText("No username")).toBeTruthy();
    expect(localStorage.getItem("flexpath_token")).toBeNull();
    expect(localStorage.getItem("flexpath_username")).toBeNull();
  });
});
