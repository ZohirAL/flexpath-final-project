import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { cookbookApi } from "../api/cookbookApi";
import CookbookForm from "./CookbookForm";

jest.mock("../api/cookbookApi", () => ({
  cookbookApi: {
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
}));

function renderForm(path = "/cookbooks/new") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/cookbooks/new" element={<CookbookForm />} />
        <Route path="/cookbooks/:id/edit" element={<CookbookForm />} />
        <Route path="/cookbooks/:id" element={<p>Cookbook saved</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("CookbookForm", () => {
  it("creates a cookbook and goes to its page", async () => {
    cookbookApi.create.mockResolvedValue({ id: "123" });
    renderForm();

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Family recipes" },
    });
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Recipes we make at home" },
    });
    fireEvent.click(screen.getByLabelText("Make this cookbook public"));
    fireEvent.click(screen.getByRole("button", { name: "Create cookbook" }));

    await waitFor(() => {
      expect(cookbookApi.create).toHaveBeenCalledWith({
        name: "Family recipes",
        description: "Recipes we make at home",
        isPublic: true,
      });
    });

    expect(screen.getByText("Cookbook saved")).toBeTruthy();
  });

  it("loads a cookbook so it can be edited", async () => {
    cookbookApi.getById.mockResolvedValue({
      name: "Family recipes",
      description: "Recipes we make at home",
      isPublic: true,
    });
    renderForm("/cookbooks/123/edit");

    expect(await screen.findByDisplayValue("Family recipes")).toBeTruthy();
    expect(screen.getByDisplayValue("Recipes we make at home")).toBeTruthy();
    expect(screen.getByLabelText("Make this cookbook public").checked).toBe(
      true,
    );
  });

  it("shows an error if saving fails", async () => {
    cookbookApi.create.mockRejectedValue(new Error("Could not save cookbook"));
    renderForm();

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Family recipes" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create cookbook" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe(
      "Could not save cookbook",
    );
  });
});
