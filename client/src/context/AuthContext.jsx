import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken } from "../lib/api";

const AuthContext = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(!!getToken());

  const loadFavorites = useCallback(async () => {
    try {
      setFavorites(await api("/favorites/ids"));
    } catch {
      setFavorites([]);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me")
      .then(({ user }) => {
        setUser(user);
        return loadFavorites();
      })
      .catch(() => localStorage.removeItem("re_token"))
      .finally(() => setLoading(false));
  }, [loadFavorites]);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setFavorites([]);
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const authenticate = async (path, body) => {
    const { token, user } = await api(path, { method: "POST", body });
    localStorage.setItem("re_token", token);
    setUser(user);
    await loadFavorites();
    return user;
  };

  const logout = () => {
    localStorage.removeItem("re_token");
    setUser(null);
    setFavorites([]);
  };

  const toggleFavorite = async (id) => {
    if (!user) return false;
    const has = favorites.includes(id);
    setFavorites((f) => (has ? f.filter((x) => x !== id) : [...f, id]));
    try {
      await api(`/favorites/${id}`, { method: has ? "DELETE" : "POST" });
    } catch {
      setFavorites((f) => (has ? [...f, id] : f.filter((x) => x !== id)));
    }
    return true;
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      favorites,
      login: (b) => authenticate("/auth/login", b),
      register: (b) => authenticate("/auth/register", b),
      resetPassword: (b) => authenticate("/auth/reset", b),
      logout,
      toggleFavorite,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, loading, favorites]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
