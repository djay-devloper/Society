import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("socialfeed_user")); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("socialfeed_token");
    if (!token) return;
    api.get("/auth/me").then(({ data }) => setUser(data.user)).catch(() => {
      localStorage.removeItem("socialfeed_token");
      localStorage.removeItem("socialfeed_user");
      setUser(null);
    });
  }, []);

  async function login(email, password) {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      persist(data);
      return data.user;
    } finally { setLoading(false); }
  }

  async function signup(username, email, password) {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signup", { username, email, password });
      persist(data);
      return data.user;
    } finally { setLoading(false); }
  }

  function persist(data) {
    localStorage.setItem("socialfeed_token", data.token);
    localStorage.setItem("socialfeed_user", JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("socialfeed_token");
    localStorage.removeItem("socialfeed_user");
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, signup, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
