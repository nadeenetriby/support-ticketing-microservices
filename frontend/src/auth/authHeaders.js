import { AUTH_STORAGE_KEY } from './roles';

function readSessionRaw() {
  try {
    const fromLocal = localStorage.getItem(AUTH_STORAGE_KEY);
    if (fromLocal) return JSON.parse(fromLocal);
  } catch {
    /* ignore */
  }
  try {
    const fromSession = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (fromSession) return JSON.parse(fromSession);
  } catch {
    /* ignore */
  }
  return null;
}

/**
 * Headers consumed by Ticket Service for role-scoped access.
 */
export function getAuthHeaders() {
  const session = readSessionRaw();
  if (!session?.role || !session?.userId) {
    return {};
  }
  return {
    'X-User-Role': String(session.role).toUpperCase(),
    'X-User-Id': String(session.userId),
    'X-User-Email': session.email ? String(session.email) : '',
  };
}
