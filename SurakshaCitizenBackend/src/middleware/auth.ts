import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';

export interface AuthenticatedRequest extends Request {
  user?: any;
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required'
      });
      return;
    }

    const sessionResult = await AuthService.validateSession(token);
    
    if (!sessionResult.success) {
      res.status(401).json({
        success: false,
        message: sessionResult.message
      });
      return;
    }

    req.user = sessionResult.data;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const sessionResult = await AuthService.validateSession(token);
      if (sessionResult.success) {
        req.user = sessionResult.data;
      }
    }

    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};