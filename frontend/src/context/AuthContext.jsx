import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { bindUnauthorizedHandler } from '../api/axios';
import { authService } from '../services/authService';
import { normalizeRole } from '../utils/formatters';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(storage.getSession());
  const [booting, setBooting] = useState(true);

  const logout = () => {
    storage.clearAll();
    setSession(null);
    navigate('/login');
  };

  useEffect(() => {
    bindUnauthorizedHandler(logout);
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const token = storage.getToken();

        if (!token || !session) {
          setBooting(false);
          return;
        }

        const user = await authService.me();
        const nextSession = {
          ...session,
          user: {
            ...user,
            normalizedRole: normalizeRole(user.role)
          }
        };

        setSession(nextSession);
        storage.setSession(nextSession);
      } catch (error) {
        logout();
      } finally {
        setBooting(false);
      }
    };

    init();
  }, []);

  const login = async (payload) => {
    const response = await authService.login(payload);
    const nextSession = {
      user: {
        ...response.user,
        normalizedRole: normalizeRole(response.user.role)
      },
      tenant: response.tenant,
      tokens: response.tokens
    };

    storage.setToken(response.tokens.accessToken);
    storage.setSession(nextSession);
    setSession(nextSession);
    return nextSession;
  };

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      tenant: session?.tenant || null,
      token: session?.tokens?.accessToken || null,
      isAuthenticated: Boolean(session?.tokens?.accessToken),
      booting,
      login,
      logout
    }),
    [session, booting]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
