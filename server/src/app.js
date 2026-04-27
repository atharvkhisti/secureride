import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import morgan from 'morgan';

import { env } from './config/env.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import { sanitizeInput } from './middleware/sanitize.js';
import { auditLoggerMiddleware } from './middleware/auditLogger.js';
import { errorHandler } from './middleware/errorHandler.js';

// Route imports (to be created)
import authRoutes from './routes/auth.routes.js';
import riderRoutes from './routes/rider.routes.js';
import driverRoutes from './routes/driver.routes.js';

export const app = express();

// 1. HTTP Request Logger
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 2. Security Headers (Helmet)
app.use(securityHeaders);

// 3. CORS
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true, // Allow cookies for CSRF/sessions
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
}));

// 2.5 Clerk Middleware
import { clerkMiddleware } from '@clerk/express';
app.use(clerkMiddleware());

// 4. Rate Limiter (Global)
app.use('/api', globalLimiter);

// 5. Body Parser with size limit (DoS prevention)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 6. Cookie Parser
app.use(cookieParser());

// 7. Data Sanitization against NoSQL query injection
// (Now handled inside our custom sanitizeInput middleware to prevent Express 5 TypeError)

// 8. Custom Data Sanitization against XSS
app.use(sanitizeInput);

// 9. Prevent HTTP Parameter Pollution
app.use(hpp());

// 10. Audit Logger
app.use(auditLoggerMiddleware);

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/rider', riderRoutes);
app.use('/api/driver', driverRoutes);

// Unhandled route
app.use((req, res, next) => {
  res.status(404).json({ error: `Can't find ${req.originalUrl} on this server!` });
});

// 11. Global Error Handler
app.use(errorHandler);
