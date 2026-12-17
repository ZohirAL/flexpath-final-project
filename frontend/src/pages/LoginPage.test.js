import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../auth/authContext";
import LoginPage from "./LoginPage";

jest.mock("../auth/authContext", () => ({
  useAuth: jest.fn(),
}));

function renderLoginPage(initialEntry = "/login") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/recipes/recipe-1" element={<p>Recipe page</p>} />
        <Route path="/browse" element={<p>Browse page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  const login = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue( {login });
  });

  it("logs in and returns to the requested page", async () => {
    login.mockResolvedValue(undefined);

    renderLoginPage({
      pathname: "/login",
      state: { from: { pathname: "/recipes/recipe-1" } },
    });

    fireEvent.change(screen.getByLabelText("Username"), {
      target: { value: "sam" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Recipe page")).toBeTruthy();
    expect(login).toHaveBeenCalledWith("sam", "secret");
  });

  it("redirects to browse when there is no requested page", async () => {
    login.mockResolvedValue(undefined);

    renderLoginPage();

    fireEvent.change(screen.getByLabelText("Username"), {
      target: { value: "sam" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Browse page")).toBeTruthy();
  });

  it("displays the login error", async () => {
    login.mockRejectedValue(new Error("Invalid credentials"));

    renderLoginPage();

    fireEvent.change(screen.getByLabelText("Username"), {
      target: { value: "sam" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrong" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText("Invalid credentials")).toBeTruthy();
  });
});
