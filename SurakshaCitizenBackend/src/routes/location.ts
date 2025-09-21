import express, { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { UpdateLocationRequest } from '../types';

const router = express.Router();

// Validation middleware
const validateUpdateLocation = [
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('address').optional().isLength({ max: 500 }),
  body('city').optional().isLength({ max: 100 }),
  body('state').optional().isLength({ max: 100 }),
  body('country').optional().isLength({ max: 100 })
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
 * @route   POST /api/v1/locations
 * @desc    Add/Update user location
 * @access  Private
 */
router.post('/', authenticateToken, validateUpdateLocation, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (handleValidationErrors(req, res)) return;

    const userId = req.user.id;
    const locationData: UpdateLocationRequest = req.body as UpdateLocationRequest;

    // Mark all previous locations as not current
    await query(
      'UPDATE user_locations SET is_current = false WHERE user_id = $1',
      [userId]
    );

    // Insert new location as current
    const result = await query(`
      INSERT INTO user_locations (
        user_id, latitude, longitude, address, city, state, country, is_current
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, true)
      RETURNING *
    `, [
      userId,
      locationData.latitude,
      locationData.longitude,
      locationData.address || null,
      locationData.city || null,
      locationData.state || null,
      locationData.country || null
    ]);

    res.status(201).json({
      success: true,
      message: 'Location updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating location'
    });
  }
});

/**
 * @route   GET /api/v1/locations/current
 * @desc    Get user's current location
 * @access  Private
 */
router.get('/current', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    const result = await query(
      'SELECT * FROM user_locations WHERE user_id = $1 AND is_current = true',
      [userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Current location not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Current location retrieved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error retrieving location'
    });
  }
});

/**
 * @route   GET /api/v1/locations/history
 * @desc    Get user's location history
 * @access  Private
 */
router.get('/history', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      'SELECT COUNT(*) FROM user_locations WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(countResult.rows[0].count);

    // Get locations with pagination
    const result = await query(`
      SELECT * FROM user_locations 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `, [userId, limit, offset]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Location history retrieved successfully',
      data: result.rows,
      meta: {
        current_page: page,
        per_page: limit,
        total,
        total_pages: totalPages,
        has_next_page: page < totalPages,
        has_prev_page: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error retrieving location history'
    });
  }
});

/**
 * @route   DELETE /api/v1/locations/:id
 * @desc    Delete a specific location
 * @access  Private
 */
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const locationId = req.params.id;

    const result = await query(
      'DELETE FROM user_locations WHERE id = $1 AND user_id = $2 RETURNING *',
      [locationId, userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Location not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Location deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting location'
    });
  }
});

export default router;