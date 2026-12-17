import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { recipeApi } from "../api/recipeApi";
import BrowserPage from "./BrowserPage";

jest.mock("../api/recipeApi", () => ({
  recipeApi: {
    getPublic: jest.fn(),
  },
}));

describe("BrowserPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows public recipes and links to each recipe", async () => {
    recipeApi.getPublic.mockResolvedValue([
      { id: "recipe-1", title: "Tomato Soup" },
    ]);

    render(
      <MemoryRouter>
        <BrowserPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Tomato Soup")).toBeTruthy();

    const link = screen.getByRole("link", { name: /tomato soup/i });
    expect(link.getAttribute("href")).toBe("/recipes/recipe-1");
  });

  it("shows an empty state when there are no public recipes", async () => {
    recipeApi.getPublic.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <BrowserPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("No recipes to show yet.")).toBeTruthy();
  });

  it("shows an error when loading recipes fails", async () => {
    recipeApi.getPublic.mockRejectedValue(new Error("Could not load recipes"));

    render(
      <MemoryRouter>
        <BrowserPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText("Could not load recipes")).toBeTruthy();
  });
});
