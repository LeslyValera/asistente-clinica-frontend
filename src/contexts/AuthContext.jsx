import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { CONFIG } from "../js/config";
import { API } from "../js/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("accessToken")),
  );

  useEffect(() => {
    API.setAuthToken(accessToken);
  }, [accessToken]);

  const restaurarSesion = useCallback(async (token) => {
    try {
      API.setAuthToken(token);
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
      // eslint-disable-next-line react-hooks/set-state-in-effect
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

    setUser(data.user);
    setAccessToken(data.accessToken);
    localStorage.setItem("accessToken", data.accessToken);

    return data.user;
  };

  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    setUser(null);
    setAccessToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
