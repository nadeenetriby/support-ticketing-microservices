function normalizeRole(headerVal) {
  return String(headerVal || '').trim().toUpperCase();
}

function requireRoleHeaders(req, res, next) {
  const role = normalizeRole(req.headers['x-user-role']);
  if (!role) {
    return res.status(400).json({ message: 'X-User-Role header is required' });
  }
  req.viewerRole = role;
  req.viewerUserId = req.headers['x-user-id']
    ? String(req.headers['x-user-id']).trim()
    : '';
  req.viewerEmail = req.headers['x-user-email']
    ? String(req.headers['x-user-email']).trim()
    : '';
  next();
}

function isStaffRole(role) {
  return role === 'STAFF';
}

function requireStaff(req, res, next) {
  if (isStaffRole(req.viewerRole)) {
    return next();
  }
  return res.status(403).json({
    message: 'Forbidden: staff role required for this operation',
  });
}

module.exports = {
  normalizeRole,
  requireRoleHeaders,
  requireStaff,
  isStaffRole,
};
