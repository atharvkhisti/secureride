import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const auditLogSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: uuidv4
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  userId: {
    type: String, // String because it could be a UUID, or 'anonymous'
    default: 'anonymous'
  },
  action: {
    type: String,
    required: true
  },
  ip: {
    type: String
  },
  userAgent: {
    type: String
  },
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  severity: {
    type: String,
    enum: ['info', 'warn', 'critical'],
    default: 'info'
  }
});

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
