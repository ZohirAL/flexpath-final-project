import { jest, describe, it, expect, afterEach } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./authContext";
import RequireAuth from "./RequireAuth";

jest.mock("./authContext", () => ({
  useAuth: jest.fn(),
}));

afterEach(() => {
  jest.clearAllMocks();
});

function LoginPage() {
  const location = useLocation();

  return (
    <div>
      <p>Login page</p>
      <p>Return to: {location.state?.from?.pathname}</p>
    </div>
  );
}

describe("RequireAuth", () => {
  it("shows the protected page when the user is signed in", () => {
    useAuth.mockReturnValue({ isAuthenticated: true });

    render(
      <MemoryRouter initialEntries={["/private"]}>
        <Routes>
          <Route
            path="/private"
            element={
              <RequireAuth>
                <p>Protected page</p>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Protected page")).toBeTruthy();
  });

  it("sends a signed-out user to login and remembers where they were going", () => {
    useAuth.mockReturnValue({ isAuthenticated: false });

    render(
      <MemoryRouter initialEntries={["/private"]}>
        <Routes>
          <Route
            path="/private"
            element={
              <RequireAuth>
                <p>Protected page</p>
              </RequireAuth>
            }
          />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Login page")).toBeTruthy();
    expect(screen.getByText("Return to: /private")).toBeTruthy();
    expect(screen.queryByText("Protected page")).not.toBeTruthy();
  });
});
