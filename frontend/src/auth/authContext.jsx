import { createContext, useContext, useState } from "react";
import { getToken, setToken, clearToken } from "./tokenStorage";
import { authApi } from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [username, setUsername] = useState(() => (getToken() ? localStorage.getItem("flexpath_username") : null));

  async function login(username, password) {
    const data = await authApi.login(username, password);
    if (!data?.accessToken?.token) {
      throw new Error("Unexpected response from server");
    }
    setToken(data.accessToken.token);
    setTokenState(data.accessToken.token);
    localStorage.setItem("flexpath_username", username);
    setUsername(username);
    return data;
  }

  function logout() {
    clearToken();
    localStorage.removeItem("flexpath_username");
    setTokenState(null);
    setUsername(null);
  }

  return (
    <AuthContext.Provider
      value={{ username, isAuthenticated: Boolean(token), login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
