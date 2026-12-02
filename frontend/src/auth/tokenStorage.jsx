//Store the token in one place so the rest of the app will not touch localstorage directly.

const TOKEN_KEY = "flexpath_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
