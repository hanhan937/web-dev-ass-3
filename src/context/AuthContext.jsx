import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [username, setUsername] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);

  const checkSession = async () => {
    try {
      const data = await apiRequest("/api/user/isLoggedIn");
      setUsername(data.username || "");
    } catch (_error) {
      setUsername("");
    } finally {
      setCheckingSession(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const login = async (credentials) => {
    const data = await apiRequest("/api/user/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    setUsername(data.username || "");
    return data;
  };

  const register = async (credentials) => {
    const data = await apiRequest("/api/user/register", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    setUsername(data.username || "");
    return data;
  };

  const logout = async () => {
    await apiRequest("/api/logout", { method: "POST" });
    setUsername("");
  };

  const value = useMemo(
    () => ({
      username,
      isLoggedIn: Boolean(username),
      checkingSession,
      login,
      register,
      logout,
      checkSession,
    }),
    [username, checkingSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
