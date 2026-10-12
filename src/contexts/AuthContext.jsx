import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { CONFIG } from "../config/api.config";
import { setAuthToken, setOnSesionInvalida } from "../services/http-client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("accessToken")),
  );

  useEffect(() => {
    setAuthToken(accessToken);
  }, [accessToken]);

  const restaurarSesion = useCallback(async (token) => {
    try {
      setAuthToken(token);
      const res = await fetch(`${CONFIG.BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Token inválido o expirado");

      const data = await res.json();
      setUser(data.user);
      setAccessToken(token);
    } catch {
      localStorage.removeItem("accessToken");
      setUser(null);
      setAccessToken(null);
    }
  }, []);

  useEffect(() => {
    const tokenGuardado = localStorage.getItem("accessToken");
    if (tokenGuardado) {
      restaurarSesion(tokenGuardado).finally(() => setLoading(false));
    }
  }, [restaurarSesion]);

  const login = async (email, password) => {
    const res = await fetch(`${CONFIG.BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Error al iniciar sesión.");
    }

    setAuthToken(data.accessToken);
    localStorage.setItem("accessToken", data.accessToken);
    setAccessToken(data.accessToken);
    setUser(data.user);

    return data.user;
  };

  const logout = useCallback(() => {
    setAuthToken(null);
    localStorage.removeItem("accessToken");
    setUser(null);
    setAccessToken(null);
  }, []);

  useEffect(() => {
    setOnSesionInvalida(logout);
    return () => setOnSesionInvalida(null);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
