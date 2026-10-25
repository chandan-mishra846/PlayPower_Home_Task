import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { request } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    request("/api/auth/me")
      .then((body) => {
        if (active) setUser(body.data.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    async login(input) {
      const body = await request("/api/auth/login", { method: "POST", body: input });
      setUser(body.data.user);
      return body.data.user;
    },
    async register(input) {
      const body = await request("/api/auth/register", { method: "POST", body: input });
      setUser(body.data.user);
      return body.data.user;
    },
    async logout() {
      await request("/api/auth/logout", { method: "POST" });
      setUser(null);
    },
    async updateProfile(patch) {
      const body = await request("/api/users/me", { method: "PATCH", body: patch });
      setUser(body.data.user);
      return body.data.user;
    },
    async changePassword(input) {
      await request("/api/users/me/password", { method: "PATCH", body: input });
      setUser(null);
    },
  }), [user, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
