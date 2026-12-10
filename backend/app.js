import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import savedCareerRoutes from './routes/savedCareerRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security HTTP headers
  app.use(helmet());

  // CORS configuration
  const allowedOrigins = env.clientUrl
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  // Body parsing with size cap
  app.use(express.json({ limit: '100kb' }));

  // Privacy-safe request logging (method, path, status, time only)
  if (env.nodeEnv !== 'test') {
    app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));
  }

  // Rate limiting (skipped during automated tests)
  if (env.nodeEnv !== 'test') {
    const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, message: 'Too many requests, please try again shortly.' },
    });

    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 30,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, message: 'Too many login/registration attempts. Please wait a few minutes.' },
    });

    const aiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 40,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, message: 'AI request limit reached temporarily. Please try again shortly.' },
    });

    app.use('/api', apiLimiter);
    app.use('/api/auth', authLimiter);
    app.use('/api/ai', aiLimiter);
  }

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'AI Career Compass API',
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/assessment', assessmentRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/careers', careerRoutes);
  app.use('/api/saved-careers', savedCareerRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
