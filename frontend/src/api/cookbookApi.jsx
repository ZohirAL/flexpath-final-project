// // Pointing the cookbook API to the authFetch helper which ads the token.

import { authFetch } from "./http";
const request = (path, options) => authFetch(`/cookbooks${path}`, options);

const withBody = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const toQuery = (params) =>
  new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null),
  ).toString();

export const cookbookApi = {
  getPublic: () => request(""),
  getMine: () => request("/mine"),
  getById: (id) => request(`/${id}`),
  getRecipes: (id) => request(`/${id}/recipes`),
  create: (cookbook) => request("", withBody("POST", cookbook)),
  update: (id, cookbook) => request(`/${id}`, withBody("PUT", cookbook)),
  remove: (id) => request(`/${id}`, { method: "DELETE" }),
  addRecipe: (id, recipeId) =>
    request(`/${id}/recipes/${recipeId}`, { method: "POST" }),
  removeRecipe: (id, recipeId) =>
    request(`/${id}/recipes/${recipeId}`, { method: "DELETE" }),
  search: (params = {}) => {
    const query = toQuery(params);
    return request(`/search${query ? `?${query}` : ""}`);
  },
};
