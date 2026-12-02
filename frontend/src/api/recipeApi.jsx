// // Pointing the recipe API to the authFetch helper which ads the token.

import { authFetch } from "./http";

// const parse = async (response) => {
//   if (response.status === 204) {
//     return null;
//   }
//   return response.json;
// };

const request = (path, options) => authFetch(`/recipes${path}`, options);

const withBody = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const toQuery = (params) =>
  new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null),
  ).toString();

export const recipeApi = {
  getPublic: () => request("/public"),
  getMine: () => request("/mine"),
  getById: (id) => request(`/${id}`),
  create: (recipe) => request("", withBody("POST", recipe)),
  update: (id, recipe) => request(`/${id}`, withBody("PUT", recipe)),
  remove: (id) => request(`/${id}`, { method: "DELETE" }),
  search: (params = {}) => {
    const query = toQuery(params);
    return request(`/search${query ? `?${query}` : ""}`);
  },
};
