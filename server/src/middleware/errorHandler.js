import { logger } from '../utils/logger.js';

// Global Error Handler
// Prevents Information Disclosure (stack traces leak internal paths/versions)
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log to console/file
  logger.error(`${err.name}: ${err.message}`, { stack: err.stack });

  // Mongoose bad ObjectId (shouldn't happen since we use UUID, but just in case)
  if (err.name === 'CastError') {
    const message = `Resource not found`;
    error = new Error(message);
    error.statusCode = 404;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = new Error(message);
    error.statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = new Error(message);
    error.statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token. Please log in again!';
    error = new Error(message);
    error.statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Your token has expired! Please log in again.';
    error = new Error(message);
    error.statusCode = 401;
  }

  res.status(error.statusCode || 500).json({
    error: error.message || 'Server Error',
    // NEVER expose stack trace in production
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
};
