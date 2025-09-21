import express, { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthService } from '../services/authService';
import { ApiResponse } from '../types';

const router = express.Router();

// Validation middleware
const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one digit'),
  body('full_name')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .trim()
    .escape(),
  body('phone')
    .matches(/^[+]?[0-9\-\(\)\s]+$/)
    .withMessage('Please provide a valid phone number'),
  body('gender')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Gender must be 20 characters or less')
    .trim()
    .escape()
];

const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const validateForgotPassword = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail()
];

const validateResetPassword = [
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  body('new_password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one digit')
];

// Helper function to handle validation errors
const handleValidationErrors = (req: Request, res: Response): boolean => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
    return true;
  }
  return false;
};

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', validateRegister, async (req: Request, res: Response): Promise<void> => {
  try {
    // Minimal, non-PII logging for diagnostics in non-production
    if (process.env.NODE_ENV !== 'production') {
      const { email, full_name, phone, gender } = req.body || {};
      const maskedEmail = typeof email === 'string' ? email.replace(/(^.).*(@.*$)/, '$1***$2') : undefined;
      console.log('📝 Registration attempt:', { 
        email: maskedEmail,
        full_name: full_name,
        phone: phone,
        gender: gender,
        hasPassword: !!(req.body && req.body.password)
      });
    }

    if (handleValidationErrors(req, res)) return;

    const result = await AuthService.register(req.body);

    // Debug response
    if (process.env.NODE_ENV !== 'production') {
      console.log('📝 Registration result:', { 
        success: result.success, 
        message: result.message,
        hasUserData: !!(result.data && result.data.id)
      });
    }
    
    res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    console.error('Registration route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validateLogin, async (req: Request, res: Response): Promise<void> => {
  try {
    if (handleValidationErrors(req, res)) return;

    // Debug logging for development
    if (process.env.NODE_ENV !== 'production') {
      const { email } = req.body || {};
      console.log('🔐 Login attempt for email:', email);
    }

    const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
    const result = await AuthService.login(req.body, clientIp);
    
    // Debug response
    if (process.env.NODE_ENV !== 'production') {
      console.log('🔐 Login result:', { success: result.success, message: result.message });
    }
    
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    console.error('Login route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required'
      });
      return;
    }

    const result = await AuthService.logout(token);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
});

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      res.status(400).json({
        success: false,
        message: 'Refresh token required'
      });
      return;
    }

    const result = await AuthService.refreshToken(refresh_token);
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during token refresh'
    });
  }
});

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Generate password reset token
 * @access  Public
 */
router.post('/forgot-password', validateForgotPassword, async (req: Request, res: Response): Promise<void> => {
  try {
    if (handleValidationErrors(req, res)) return;

    const result = await AuthService.generatePasswordResetToken(req.body.email);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during password reset request'
    });
  }
});

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password using token
 * @access  Public
 */
router.post('/reset-password', validateResetPassword, async (req: Request, res: Response): Promise<void> => {
  try {
    if (handleValidationErrors(req, res)) return;

    const { token, new_password } = req.body;
    const result = await AuthService.resetPassword(token, new_password);
    
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during password reset'
    });
  }
});

/**
 * @route   GET /api/v1/auth/verify
 * @desc    Verify token and get user info
 * @access  Private
 */
router.get('/verify', async (req: Request, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required'
      });
      return;
    }

    const result = await AuthService.validateSession(token);
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during token verification'
    });
  }
});

export default router;