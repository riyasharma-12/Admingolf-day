
import 'reflect-metadata';
import dotenv from 'dotenv';
// Load environment variables first
dotenv.config();

// Register path aliases for runtime (must be before any @ imports)
import moduleAlias from 'module-alias';
import { resolve } from 'path';

moduleAlias.addAliases({
  '@': resolve(__dirname),
  '@/config': resolve(__dirname, 'config'),
  '@/controllers': resolve(__dirname, 'controllers'),
  '@/middleware': resolve(__dirname, 'middleware'),
  '@/models': resolve(__dirname, 'models'),
  '@/routes': resolve(__dirname, 'routes'),
  '@/services': resolve(__dirname, 'services'),
  '@/utils': resolve(__dirname, 'utils'),
  '@/types': resolve(__dirname, 'types'),
});

import express from 'express';
import helmet from 'helmet';
import passport from 'passport';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { StatusCodes } from 'http-status-codes';
import { join } from 'path';
import { errorHandler } from '@/middleware/errorHandler';
import { corsMiddleware } from '@/middleware/cors';
import { detectLanguage } from '@/middleware/language';
import { generalLimiter } from '@/middleware/rateLimiter';
import { setupSwagger } from '@/config/swagger';
import routes from '@/routes';
import logger from '@/utils/logger';
import prisma from '@/config/database';
import { jwtStrategy } from '@/config/passport';
import { ApiResponse } from '@/utils/response';
import { authenticateSocket } from './socket/socketAuth';

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.SOCKET_IO_CORS_ORIGIN?.split(',') || ['http://localhost:4007'],
    credentials: true,
  },
});

io.use(authenticateSocket);

const PORT = process.env.PORT || 4003;
const API_VERSION = process.env.API_VERSION || 'v1';

// Initialize passport
passport.use(jwtStrategy);

// Middleware
// Configure helmet to allow images from backend origin
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'http://localhost:4007',
          'https://localhost:4007',
          'http://localhost:3000',
          'https://localhost:3000',
          'https://ui-avatars.com',
        ],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
        fontSrc: ["'self'", 'https:', 'data:'],
        connectSrc: [
          "'self'",
          "http://localhost:4007",
          "http://localhost:4008",
          "ws://localhost:4008",
          "ws://127.0.0.1:4008"
        ],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(corsMiddleware);
// Language detection middleware (must be before routes)
app.use(detectLanguage);
// Serve static files from uploads directory with CORS headers
// __dirname points to dist/ in compiled code, so we go up one level to project root
app.use('/uploads', (req, res, next) => {
  // Set CORS headers for static file requests
  const origin = req.headers.origin;
  if (origin && (origin.includes('localhost') || origin.includes('127.0.0.1'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  next();
}, express.static(join(process.cwd(), 'uploads')));
// Express 5.x has improved JSON and URL-encoded parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(passport.initialize());

// General rate limiting for all API routes
app.use('/api/', generalLimiter);

// Health check - Express 5.x supports async handlers directly
app.get('/health', async (req, res) => {
  ApiResponse.success(res, {
    status: 'ok',
    environment: process.env.NODE_ENV,
    expressVersion: '5.1.0',
  }, 'api.responses.serverHealthy', undefined, undefined, req);
});

setupSwagger(app);

// Root page (developer documentation)
import rootRoutes from '@/routes/root';
app.use('/', rootRoutes);

// API Routes with versioning
// Support multiple versions: /api/v1, /api/v2, etc.
app.use('/api', routes);

// 404 handler — MUST exist
app.use((req, res, next) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});


// Handle unsupported API versions (must be after versioned routes)
app.use('/api/:version', (req, res) => {
  const requestedVersion = req.params.version;
  if (requestedVersion !== API_VERSION) {
    const t = req.t || ((key: string, options?: any) => {
      if (options) {
        return key.replace(/\{\{(\w+)\}\}/g, (match, key) => options[key] || match);
      }
      return key;
    });
    ApiResponse.error(
      res,
      t('api.errors.versionNotSupported', { version: requestedVersion }),
      StatusCodes.NOT_FOUND,
      undefined,
      {
        supportedVersions: [API_VERSION],
        currentVersion: API_VERSION,
      },
      req
    );
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {

  const userId = socket.data.userId;

  if (!userId) {
    socket.disconnect();
    return;
  }

  // Join private room
  socket.join(userId);

  logger.info(`User ${userId} connected with socket ${socket.id}`);

  socket.on('disconnect', () => {
    logger.info(`User ${userId} disconnected`);
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);

  httpServer.close(() => {
    logger.info('HTTP server closed');
  });

  try {
    await prisma.$disconnect();
    logger.info('Database disconnected');
  } catch (error) {
    logger.error('Error disconnecting database:', error);
  }


  try {
    // Stop email consumer (if it exists)
    try {
      // Dynamic import - module may not exist, that's okay
      const emailConsumerPath = '@/services/emailConsumer';
      const emailConsumerModule = await import(emailConsumerPath);
      if (emailConsumerModule?.default?.stopEmailConsumer) {
        await emailConsumerModule.default.stopEmailConsumer();
      }
    } catch (importError: any) {
      // Email consumer module doesn't exist, skip
      logger.debug('Email consumer module not found, skipping');
    }
  } catch (error) {
    logger.error('Error stopping email consumer:', error);
  }


  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected');
    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`API Version: ${API_VERSION}`);
      logger.info(`API Base URL: http://localhost:${PORT}/api/${API_VERSION}`);
      logger.info(`Swagger docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export { app, io };
