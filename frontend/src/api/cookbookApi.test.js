import { jest, describe, it, expect, afterEach } from "@jest/globals";
import { authFetch } from "./http";
import { cookbookApi } from "./cookbookApi";

jest.mock("./http", () => ({
  authFetch: jest.fn(),
}));

afterEach(() => {
  jest.clearAllMocks();
});

describe("cookbookApi", () => {
  it("gets the public cookbooks", () => {
    cookbookApi.getPublic();

    expect(authFetch).toHaveBeenCalledWith("/api/cookbooks", undefined);
  });

  it("creates a cookbook with the details you pass in", () => {
    const cookbook = { name: "Weeknight meals" };

    cookbookApi.create(cookbook);

    expect(authFetch).toHaveBeenCalledWith("/api/cookbooks", {
      method: "POST",
      body: JSON.stringify(cookbook),
    });
  });

  it("deletes a cookbook by its ID", () => {
    cookbookApi.remove("42");

    expect(authFetch).toHaveBeenCalledWith("/api/cookbooks/42", {
      method: "DELETE",
    });
  });

  it("adds a recipe to a cookbook", () => {
    cookbookApi.addRecipe("42", "recipe-7");

    expect(authFetch).toHaveBeenCalledWith(
      "/api/cookbooks/42/recipes/recipe-7",
      { method: "POST" },
    );
  });

  it("searches with the provided filters and skips empty ones", () => {
    cookbookApi.search({
      name: "quick meals",
      category: "",
      author: null,
    });

    expect(authFetch).toHaveBeenCalledWith(
      "/api/cookbooks/search?name=quick+meals",
      undefined,
    );
  });
});
