import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { app } from './src/app.js';
import { logger } from './src/utils/logger.js';

// Connect to MongoDB
connectDB();

const PORT = env.PORT || 5000;

const server = app.listen(PORT, () => {
  logger.info(`Server running in ${env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => {
    process.exit(1);
  });
});
