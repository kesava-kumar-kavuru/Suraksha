import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';

// Use require for problematic modules
const compression = require('compression');
const morgan = require('morgan');

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import locationRoutes from './routes/location';
import healthRoutes from './routes/health';

export const createApp = () => {
  const app = express();

  // Trust proxy for rate limiting
  app.set('trust proxy', 1);

  // Rate limiting
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // limit each IP to 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Middleware
  app.use(limiter);
  app.use(helmet());
  app.use(compression());
  app.use(morgan('combined'));
  app.use(cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
    credentials: true
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Serve static files
  app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

  // Health check endpoints
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Suraksha Citizen API is running',
      timestamp: new Date().toISOString(),
      version: process.env.API_VERSION || 'v1'
    });
  });

  // Detailed health checks
  app.use('/health', healthRoutes);

  // API Routes
  const apiPrefix = `/api/${process.env.API_VERSION || 'v1'}`;
  app.use(`${apiPrefix}/auth`, authRoutes);
  app.use(`${apiPrefix}/users`, userRoutes);
  app.use(`${apiPrefix}/locations`, locationRoutes);

  // Error handling middleware
  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const app = createApp();
export default app;
