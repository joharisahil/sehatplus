const TOKEN_KEY = 'clinicflow_access_token';
const SESSION_KEY = 'clinicflow_session';

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
  getSession: () => {
    const value = localStorage.getItem(SESSION_KEY);
    return value ? JSON.parse(value) : null;
  },
  setSession: (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session)),
  clearSession: () => localStorage.removeItem(SESSION_KEY),
  clearAll: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
  }
};
