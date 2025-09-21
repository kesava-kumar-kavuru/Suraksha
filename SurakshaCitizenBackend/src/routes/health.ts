import express from 'express';
import { query } from '../config/database';

const router = express.Router();

/**
 * Basic health check endpoint
 */
router.get('/', async (req, res) => {
  try {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed'
    });
  }
});

/**
 * Database connectivity check
 */
router.get('/db', async (req, res) => {
  try {
    console.log('[Health Check] Testing database connectivity...');
    
    // Test basic connection with simple query
    const startTime = Date.now();
    const result = await query('SELECT 1 as test, NOW() as current_time');
    const responseTime = Date.now() - startTime;
    
    if (result.rows.length === 0) {
      throw new Error('No response from database');
    }
    
    console.log('[Health Check] Database connection successful');
    
    // Test users table structure
    const tableCheck = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    const userCount = await query('SELECT COUNT(*) as count FROM users');
    
    res.status(200).json({
      status: 'healthy',
      database: {
        connected: true,
        responseTime: `${responseTime}ms`,
        currentTime: result.rows[0].current_time,
        tables: {
          users: {
            exists: tableCheck.rows.length > 0,
            columns: tableCheck.rows.length,
            totalUsers: parseInt(userCount.rows[0].count)
          }
        }
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error: any) {
    console.error('[Health Check] Database connectivity failed:', error.message);
    
    res.status(503).json({
      status: 'unhealthy',
      database: {
        connected: false,
        error: error.message,
        details: process.env.NODE_ENV === 'development' ? {
          code: error.code,
          constraint: error.constraint,
          detail: error.detail
        } : 'Database connection failed'
      },
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Environment configuration check
 */
router.get('/config', async (req, res) => {
  try {
    const requiredVars = [
      'DATABASE_URL',
      'JWT_SECRET'
    ];
    
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    const hasAllRequired = missingVars.length === 0;
    
    const config = {
      environment: process.env.NODE_ENV || 'development',
      port: process.env.PORT || 3000,
      hasDatabase: !!process.env.DATABASE_URL,
      hasJwtSecret: !!process.env.JWT_SECRET,
      hasJwtRefreshSecret: !!process.env.JWT_REFRESH_SECRET,
      bcryptRounds: process.env.BCRYPT_ROUNDS || '12',
      jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
      requiredVars: {
        all: requiredVars,
        missing: missingVars,
        hasAll: hasAllRequired
      }
    };
    
    if (process.env.NODE_ENV === 'development') {
      console.log('[Health Check] Configuration status:', {
        hasAllRequired,
        missingVars: missingVars.length > 0 ? missingVars : 'none'
      });
    }
    
    res.status(hasAllRequired ? 200 : 503).json({
      status: hasAllRequired ? 'healthy' : 'unhealthy',
      config,
      timestamp: new Date().toISOString()
    });
    
  } catch (error: any) {
    res.status(500).json({
      status: 'error',
      error: 'Configuration check failed',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Full system health check (combines all checks)
 */
router.get('/full', async (req, res) => {
  try {
    const checks = [];
    let overallStatus = 'healthy';
    
    // Basic health
    try {
      checks.push({
        name: 'basic',
        status: 'healthy',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      checks.push({
        name: 'basic',
        status: 'unhealthy',
        error: 'Basic health check failed'
      });
      overallStatus = 'unhealthy';
    }
    
    // Database check
    try {
      const dbResult = await query('SELECT 1 as test');
      checks.push({
        name: 'database',
        status: 'healthy',
        connected: true
      });
    } catch (error: any) {
      checks.push({
        name: 'database',
        status: 'unhealthy',
        connected: false,
        error: error.message
      });
      overallStatus = 'unhealthy';
    }
    
    // Configuration check
    const requiredVars = ['DATABASE_URL', 'JWT_SECRET'];
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length === 0) {
      checks.push({
        name: 'configuration',
        status: 'healthy',
        hasAllRequired: true
      });
    } else {
      checks.push({
        name: 'configuration',
        status: 'unhealthy',
        hasAllRequired: false,
        missingVars
      });
      overallStatus = 'unhealthy';
    }
    
    const statusCode = overallStatus === 'healthy' ? 200 : 503;
    
    res.status(statusCode).json({
      status: overallStatus,
      checks,
      summary: {
        total: checks.length,
        healthy: checks.filter(c => c.status === 'healthy').length,
        unhealthy: checks.filter(c => c.status === 'unhealthy').length
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error: any) {
    res.status(500).json({
      status: 'error',
      error: 'Full health check failed',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;