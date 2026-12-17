import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { recipeApi } from "../api/recipeApi";
import RecipeForm from "./RecipeForm";

jest.mock("../api/recipeApi", () => ({
  recipeApi: {
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
}));

function renderForm(initialEntry = "/recipes/new") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/recipes/new" element={<RecipeForm />} />
        <Route path="/recipes/:id/edit" element={<RecipeForm />} />
        <Route path="/recipes/:id" element={<p>Recipe saved</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("RecipeForm", () => {
  it("creates a recipe and goes to its page", async () => {
    recipeApi.create.mockResolvedValue({ id: "123" });
    renderForm();

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Tomato soup" },
    });
    fireEvent.change(screen.getByLabelText("Country Id"), {
      target: { value: "2" },
    });
    fireEvent.change(screen.getByLabelText("Category Id"), {
      target: { value: "5" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create recipe" }));

    await waitFor(() => {
      expect(recipeApi.create).toHaveBeenCalledWith({
        title: "Tomato soup",
        description: "",
        prepTime: "",
        ingredients: "",
        instructions: "",
        countryId: 2,
        categoryId: 5,
        prep_time: null,
      });
    });

    expect(screen.getByText("Recipe saved")).toBeTruthy();
  });

  it("loads a recipe and saves its changes", async () => {
    recipeApi.getById.mockResolvedValue({
      title: "Tomato soup",
      description: "A simple soup",
      prepTime: 20,
      ingredients: "Tomatoes",
      instructions: "Cook the tomatoes",
      countryId: 2,
      categoryId: 5,
    });
    recipeApi.update.mockResolvedValue({});
    renderForm("/recipes/123/edit");

    expect(await screen.findByDisplayValue("Tomato soup")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Roasted tomato soup" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(recipeApi.update).toHaveBeenCalledWith("123", {
        title: "Roasted tomato soup",
        description: "A simple soup",
        prepTime: 20,
        ingredients: "Tomatoes",
        instructions: "Cook the tomatoes",
        countryId: 2,
        categoryId: 5,
        prep_time: 20,
      });
    });

    expect(screen.getByText("Recipe saved")).toBeTruthy();
  });

  it("shows an error if the recipe can’t be saved", async () => {
    recipeApi.create.mockRejectedValue(new Error("Could not save recipe"));
    renderForm();

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Tomato soup" },
    });
    fireEvent.change(screen.getByLabelText("Country Id"), {
      target: { value: "2" },
    });
    fireEvent.change(screen.getByLabelText("Category Id"), {
      target: { value: "5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create recipe" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("Could not save recipe");
  });
});
