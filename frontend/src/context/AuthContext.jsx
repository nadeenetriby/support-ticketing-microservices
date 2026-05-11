import { createContext, useContext, useMemo, useState } from 'react';
import { AUTH_STORAGE_KEY, ROLES } from '../auth/roles';

const AuthContext = createContext(null);

function buildUserId(role, email) {
  const normalized = email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (role === ROLES.CUSTOMER) return `cust-${normalized}`;
  if (role === ROLES.STAFF) return `staff-${normalized}`;
  return `user-${normalized}`;
}

function readInitialSession() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem(AUTH_STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!parsed?.role || !parsed?.name || !parsed?.email || !parsed?.userId) {
        continue;
      }
      return parsed;
    } catch {
      /* try next */
    }
  }
  return null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readInitialSession);

  const login = ({ role, name, email, rememberMe = true }) => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const payload = {
      role: String(role).toUpperCase(),
      name: trimmedName,
      email: trimmedEmail,
      userId: buildUserId(String(role).toUpperCase(), trimmedEmail),
    };

    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
    setSession(payload);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
  };

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      role: session?.role || null,
      isCustomer: session?.role === ROLES.CUSTOMER,
      isStaff: session?.role === ROLES.STAFF,
      login,
      logout,
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
