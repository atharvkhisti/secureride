import { AuditLog } from '../models/AuditLog.js';

// Role-Based Access Control (RBAC) middleware
// Prevents Elevation of Privilege (e.g. rider accessing driver endpoints)
export const rbac = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      // Log unauthorized access attempts
      await AuditLog.create({
        userId: req.user._id,
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        ip: req.ip,
        userAgent: req.get('user-agent'),
        details: { 
          role: req.user.role, 
          requiredRoles: allowedRoles,
          path: req.originalUrl
        },
        severity: 'warn'
      });

      return res.status(403).json({ error: `User role '${req.user.role}' is not authorized to access this route` });
    }

    next();
  };
};
