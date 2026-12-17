import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { recipeApi } from "../api/recipeApi";
import RecipeDetail from "./RecipeDetail";

jest.mock("../api/recipeApi", () => ({
  recipeApi: {
    getById: jest.fn(),
  },
}));

function renderRecipeDetail() {
  return render(
    <MemoryRouter initialEntries={["/recipes/recipe-1"]}>
      <Routes>
        <Route path="/recipes/:id" element={<RecipeDetail />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RecipeDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("loads and displays recipe details", async () => {
    recipeApi.getById.mockResolvedValue({
      id: "recipe-1",
      title: "Tomato soup",
      description: "A simple soup",
      prep_time: 20,
      ingredients: "Tomatoes\nOnion\nOlive oil",
      instructions: "Chop the onion.\nCook the ingredients.",
    });

    renderRecipeDetail();

    expect(
      await screen.findByRole("heading", { name: "Tomato soup" }),
    ).toBeTruthy();
    expect(screen.getByText("A simple soup")).toBeTruthy();
    expect(screen.getByText("20 minutes")).toBeTruthy();
    expect(screen.getByText("Tomatoes")).toBeTruthy();
    expect(screen.getByText("Onion")).toBeTruthy();
    expect(screen.getByText("Cook the ingredients.")).toBeTruthy();

    expect(
      screen
        .getByRole("link", { name: "Back to recipes" })
        .getAttribute("href"),
    ).toBe("/browse");
    expect(
      screen.getByRole("link", { name: "Edit recipe" }).getAttribute("href"),
    ).toBe("/recipes/recipe-1/edit");

    expect(recipeApi.getById).toHaveBeenCalledWith("recipe-1");
  });

  it("supports camelCase prep time and shows a fallback when it is missing", async () => {
    recipeApi.getById.mockResolvedValue({
      id: "recipe-1",
      title: "Quick salad",
      prepTime: 10,
      ingredients: "",
      instructions: "",
    });

    renderRecipeDetail();

    expect(
      await screen.findByRole("heading", { name: "Quick salad" }),
    ).toBeTruthy();
    expect(screen.getByText("10 minutes")).toBeTruthy();
  });

  it("shows a fallback when prep time is not specified", async () => {
    recipeApi.getById.mockResolvedValue({
      id: "recipe-1",
      title: "Quick salad",
      ingredients: "",
      instructions: "",
    });

    renderRecipeDetail();

    expect(
      await screen.findByRole("heading", { name: "Quick salad" }),
    ).toBeTruthy();
    expect(screen.getByText("Not specified")).toBeTruthy();
  });

  it("shows an error when loading the recipe fails", async () => {
    recipeApi.getById.mockRejectedValue(new Error("Recipe not found"));

    renderRecipeDetail();

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText("Recipe not found")).toBeTruthy();
  });
});
