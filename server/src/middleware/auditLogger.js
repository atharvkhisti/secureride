import { AuditLog } from '../models/AuditLog.js';
import { logger } from '../utils/logger.js';

// General audit logging for tracking critical actions
export const logAudit = async (action, req, details = {}, severity = 'info') => {
  try {
    await AuditLog.create({
      userId: req.user ? req.user._id : 'anonymous',
      action,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      details,
      severity
    });
  } catch (error) {
    logger.error(`Failed to create audit log: ${error.message}`);
  }
};

// Express middleware to automatically log all API requests
export const auditLoggerMiddleware = (req, res, next) => {
  // We don't want to block the request, so we do this asynchronously
  // Only log state-changing requests or specific important GET requests
  const originalSend = res.send;
  res.send = function(data) {
    res.send = originalSend;
    
    // Log if it's not a standard GET request or if it's an error
    if (req.method !== 'GET' || res.statusCode >= 400) {
      logAudit(
        `API_${req.method}_${res.statusCode}`,
        req,
        { 
          path: req.originalUrl,
          statusCode: res.statusCode,
          // Don't log full response/request bodies to prevent data leaks, 
          // just metadata
        },
        res.statusCode >= 400 ? 'warn' : 'info'
      );
    }
    
    return res.send(data);
  };
  
  next();
};
