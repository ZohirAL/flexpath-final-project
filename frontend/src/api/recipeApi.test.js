import { jest, describe, it, expect, afterEach } from "@jest/globals";
import { authFetch } from "./http";
import { recipeApi } from "./recipeApi";

jest.mock("./http", () => ({
  authFetch: jest.fn(),
}));

afterEach(() => {
  jest.clearAllMocks();
});

describe("recipeApi", () => {
  it("gets public recipes", () => {
    recipeApi.getPublic();

    expect(authFetch).toHaveBeenCalledWith("/api/recipes/public", undefined);
  });

  it("gets your recipes", () => {
    recipeApi.getMine();

    expect(authFetch).toHaveBeenCalledWith("/api/recipes/mine", undefined);
  });

  it("gets a recipe by its ID", () => {
    recipeApi.getById("42");

    expect(authFetch).toHaveBeenCalledWith("/api/recipes/42", undefined);
  });

  it("creates a recipe with the details you pass in", () => {
    const recipe = { name: "Tomato soup" };

    recipeApi.create(recipe);

    expect(authFetch).toHaveBeenCalledWith("/api/recipes", {
      method: "POST",
      body: JSON.stringify(recipe),
    });
  });

  it("updates a recipe", () => {
    const recipe = { name: "Roasted tomato soup" };

    recipeApi.update("42", recipe);

    expect(authFetch).toHaveBeenCalledWith("/api/recipes/42", {
      method: "PUT",
      body: JSON.stringify(recipe),
    });
  });

  it("deletes a recipe", () => {
    recipeApi.remove("42");

    expect(authFetch).toHaveBeenCalledWith("/api/recipes/42", {
      method: "DELETE",
    });
  });

  it("searches with the filters you provide and skips empty ones", () => {
    recipeApi.search({
      name: "tomato soup",
      category: "",
      author: null,
    });

    expect(authFetch).toHaveBeenCalledWith(
      "/api/recipes/search?name=tomato+soup",
      undefined,
    );
  });
});
