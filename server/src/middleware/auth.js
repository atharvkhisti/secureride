import { getAuth } from '@clerk/express';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';

export const protect = async (req, res, next) => {
  try {
    const auth = getAuth(req);
    if (!auth.userId) {
      return res.status(401).json({ error: 'Unauthorized via Clerk' });
    }

    // 3. Check if user exists in MongoDB via Clerk ID
    const currentUser = await User.findById(auth.userId);
    if (!currentUser) {
      return res.status(401).json({ error: 'User is authenticated via Clerk but missing in MongoDB. Sync required.' });
    }

    // 4. Attach user to request object
    req.user = currentUser;
    next();
  } catch (error) {
    await AuditLog.create({
      action: 'FAILED_AUTHENTICATION',
      ip: req.ip,
      userAgent: req.get('user-agent'),
      details: { error: error.message },
      severity: 'warn'
    });
    return res.status(401).json({ error: 'Not authorized to access this route' });
  }
};
