export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  STAFF: 'STAFF',
};

export const AUTH_STORAGE_KEY = 'support-auth-session';

export function isStaffRole(role) {
  return role === ROLES.STAFF;
}
