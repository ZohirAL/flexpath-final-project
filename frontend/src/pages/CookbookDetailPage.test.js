import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { cookbookApi } from "../api/cookbookApi";
import { recipeApi } from "../api/recipeApi";
import { useAuth } from "../auth/authContext";
import CookbookDetailPage from "./CookbookDetailPage";

jest.mock("../api/cookbookApi", () => ({
  cookbookApi: {
    getById: jest.fn(),
    getRecipes: jest.fn(),
    addRecipe: jest.fn(),
    removeRecipe: jest.fn(),
  },
}));

jest.mock("../api/recipeApi", () => ({
  recipeApi: {
    getMine: jest.fn(),
  },
}));

jest.mock("../auth/authContext", () => ({
  useAuth: jest.fn(),
}));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/cookbooks/123"]}>
      <Routes>
        <Route path="/cookbooks/:id" element={<CookbookDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

const cookbook = {
  id: "123",
  name: "Weeknight meals",
  description: "Easy dinners",
  owner: "sam",
  isPublic: true,
};

const ownRecipe = { id: "recipe-1", title: "Tomato soup" };

describe("CookbookDetailPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({ username: "sam" });
    cookbookApi.getById.mockResolvedValue(cookbook);
    cookbookApi.getRecipes.mockResolvedValue([]);
    recipeApi.getMine.mockResolvedValue([ownRecipe]);
  });

  it("loads the cookbook and shows owner controls", async () => {
    renderPage();

    expect(
      await screen.findByRole("heading", { name: "Weeknight meals" }),
    ).toBeTruthy();
    expect(screen.getByText("Easy dinners")).toBeTruthy();
    expect(screen.getByLabelText("Choose a recipe")).toBeTruthy();
    expect(recipeApi.getMine).toHaveBeenCalled();
  });

  it("lets the owner add an available recipe", async () => {
    cookbookApi.addRecipe.mockResolvedValue(undefined);

    // After adding, the page reloads cookbook and recipes.
    cookbookApi.getRecipes
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([ownRecipe]);

    renderPage();

    const recipeOption = await screen.findByRole("option", {
      name: "Tomato soup",
    });

    fireEvent.change(await screen.findByLabelText("Choose a recipe"), {
      target: { value: recipeOption.value },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add recipe" }));

    await waitFor(() => {
      expect(cookbookApi.addRecipe).toHaveBeenCalledWith("123", "recipe-1");
      expect(cookbookApi.getRecipes).toHaveBeenCalledTimes(2);
    });
  });

  it("shows an error when loading the cookbook fails", async () => {
    cookbookApi.getById.mockRejectedValueOnce(new Error("Not found"));

    renderPage();

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(
      screen.getByText("Could not load cookbook. Please try again"),
    ).toBeTruthy();
  });

  it("does not show owner controls to another user", async () => {
    useAuth.mockReturnValue({ username: "alex" });

    renderPage();

    expect(
      await screen.findByRole("heading", { name: "Weeknight meals" }),
    ).toBeTruthy();
    expect(screen.queryByLabelText("Choose a recipe")).toBeNull();
    expect(recipeApi.getMine).not.toHaveBeenCalled();
  });
});
