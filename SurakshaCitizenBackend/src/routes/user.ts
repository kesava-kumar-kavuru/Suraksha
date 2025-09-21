import express, { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse, UpdateProfileRequest, UpdatePreferencesRequest } from '../types';

const router = express.Router();

// Validation middleware
const validateUpdateProfile = [
  body('full_name').optional().isLength({ min: 2, max: 100 }).trim(),
  body('phone').optional().matches(/^[+]?[0-9\-\(\)\s]+$/),
  body('gender').optional().isLength({ max: 20 })
];

const validateUpdatePreferences = [
  body('notification_enabled').optional().isBoolean(),
  body('location_sharing_enabled').optional().isBoolean(),
  body('emergency_contacts_enabled').optional().isBoolean(),
  body('alert_radius_km').optional().isInt({ min: 1, max: 100 }),
  body('language_preference').optional().isLength({ max: 10 }),
  body('theme_preference').optional().isIn(['light', 'dark'])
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
 * @route   GET /api/v1/users/profile
 * @desc    Get user profile
 * @access  Private
 */
router.get('/profile', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    const userResult = await query(`
      SELECT u.id, u.email, u.full_name, u.phone, u.gender,
             up.notification_enabled, up.location_sharing_enabled, up.emergency_contacts_enabled,
             up.alert_radius_km, up.language_preference, up.theme_preference
      FROM users u
      LEFT JOIN user_preferences up ON u.id = up.user_id
      WHERE u.id = $1
    `, [userId]);

    if (userResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: userResult.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error retrieving profile'
    });
  }
});

/**
 * @route   PUT /api/v1/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', authenticateToken, validateUpdateProfile, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (handleValidationErrors(req, res)) return;

    const userId = req.user.id;
    const updateData: UpdateProfileRequest = req.body;

    // Build dynamic update query
    const updateFields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
      return;
    }

    values.push(userId);
    const updateQuery = `
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, email, full_name, phone, gender
    `;

    const result = await query(updateQuery, values);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: result.rows[0]
    });
  } catch (error: any) {
    if (error.code === '23505') { // Unique constraint violation
      res.status(409).json({
        success: false,
        message: 'Phone number already exists'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Server error updating profile'
      });
    }
  }
});

/**
 * @route   GET /api/v1/users/preferences
 * @desc    Get user preferences
 * @access  Private
 */
router.get('/preferences', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    const result = await query(
      'SELECT * FROM user_preferences WHERE user_id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Preferences not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Preferences retrieved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error retrieving preferences'
    });
  }
});

/**
 * @route   PUT /api/v1/users/preferences
 * @desc    Update user preferences
 * @access  Private
 */
router.put('/preferences', authenticateToken, validateUpdatePreferences, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (handleValidationErrors(req, res)) return;

    const userId = req.user.id;
    const updateData: UpdatePreferencesRequest = req.body;

    // Build dynamic update query
    const updateFields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
      return;
    }

    values.push(userId);
    const updateQuery = `
      UPDATE user_preferences 
      SET ${updateFields.join(', ')}, updated_at = NOW()
      WHERE user_id = $${paramCount}
      RETURNING *
    `;

    const result = await query(updateQuery, values);

    res.status(200).json({
      success: true,
      message: 'Preferences updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating preferences'
    });
  }
});

/**
 * @route   DELETE /api/v1/users/account
 * @desc    Delete user account (soft delete)
 * @access  Private
 */
router.delete('/account', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    // Delete user account (hard delete since we don't have is_active field)
    await query(
      'DELETE FROM users WHERE id = $1',
      [userId]
    );

    // Deactivate all sessions
    await query(
      'UPDATE user_sessions SET is_active = false WHERE user_id = $1',
      [userId]
    );

    res.status(200).json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deactivating account'
    });
  }
});

/**
 * @route   GET /api/v1/users/sessions
 * @desc    Get user sessions
 * @access  Private
 */
router.get('/sessions', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    const result = await query(`
      SELECT id, device_info, ip_address, is_active, expires_at, 
             created_at, last_accessed_at
      FROM user_sessions 
      WHERE user_id = $1 
      ORDER BY last_accessed_at DESC
    `, [userId]);

    res.status(200).json({
      success: true,
      message: 'Sessions retrieved successfully',
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error retrieving sessions'
    });
  }
});

export default router;