import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { getToken, setToken, clearToken } from "./tokenStorage";
import { authApi } from "../api/authApi";

const AuthContext = createContext(null);

// eslint-disable-next-line react/prop-types
export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [username, setUsername] = useState(() =>
    getToken() ? localStorage.getItem("flexpath_username") : null,
  );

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

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem("flexpath_username");
    setTokenState(null);
    setUsername(null);
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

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
