import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { query, transaction } from '../config/database';
import { 
  User, 
  UserSession, 
  PasswordResetToken, 
  RegisterRequest, 
  LoginRequest, 
  LoginResponse,
  ApiResponse 
} from '../types';

export class AuthService {
  private static readonly SALT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12');
  private static readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private static readonly JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret';
  private static readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
  private static readonly JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  /**
   * Hash password using bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Verify password against hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Generate JWT token
   */
  static generateToken(payload: any, expiresIn: string = this.JWT_EXPIRES_IN): string {
    if (!this.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured');
    }
    return jwt.sign(payload, this.JWT_SECRET, { expiresIn } as any);
  }

  /**
   * Generate refresh token
   */
  static generateRefreshToken(payload: any): string {
    if (!this.JWT_REFRESH_SECRET) {
      throw new Error('JWT_REFRESH_SECRET is not configured');
    }
    return jwt.sign(payload, this.JWT_REFRESH_SECRET, { 
      expiresIn: this.JWT_REFRESH_EXPIRES_IN 
    } as any);
  }

  /**
   * Verify JWT token
   */
  static verifyToken(token: string): any {
    try {
      if (!this.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
      }
      return jwt.verify(token, this.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  /**
   * Verify refresh token
   */
  static verifyRefreshToken(token: string): any {
    try {
      if (!this.JWT_REFRESH_SECRET) {
        throw new Error('JWT_REFRESH_SECRET is not configured');
      }
      return jwt.verify(token, this.JWT_REFRESH_SECRET);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Generate hash for session tokens
   */
  static generateTokenHash(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Validate password strength
   */
  private static validatePassword(password: string): { isValid: boolean; message?: string } {
    if (!password || password.length < 8) {
      return { isValid: false, message: 'Password must be at least 8 characters long' };
    }

    if (!/(?=.*[a-z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one lowercase letter' };
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one uppercase letter' };
    }

    if (!/(?=.*\d)/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one digit' };
    }

    return { isValid: true };
  }

  /**
   * Validate email format
   */
  private static validateEmail(email: string): { isValid: boolean; message?: string } {
    if (!email) {
      return { isValid: false, message: 'Email is required' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { isValid: false, message: 'Invalid email format' };
    }

    return { isValid: true };
  }

  /**
   * Validate phone format
   */
  private static validatePhone(phone: string): { isValid: boolean; message?: string } {
    if (!phone) {
      return { isValid: false, message: 'Phone number is required' };
    }

    const phoneRegex = /^[+]?[0-9\-\(\)\s]+$/;
    if (!phoneRegex.test(phone)) {
      return { isValid: false, message: 'Invalid phone number format' };
    }

    return { isValid: true };
  }

  /**
   * Register new user
   */
  static async register(userData: RegisterRequest): Promise<ApiResponse<Omit<User, 'password_hash'>>> {
    try {
      // Debug logging for development
      if (process.env.NODE_ENV !== 'production') {
        const { password, ...safeData } = userData;
        console.log('📝 AuthService Register Debug:', {
          ...safeData,
          passwordLength: password?.length || 0
        });
      }

      // Validate input data
      const emailValidation = this.validateEmail(userData.email);
      if (!emailValidation.isValid) {
        if (process.env.NODE_ENV !== 'production') {
          console.log('📝 Email validation failed:', emailValidation.message);
        }
        return {
          success: false,
          message: emailValidation.message!,
          error: 'Invalid email'
        };
      }

      const passwordValidation = this.validatePassword(userData.password);
      if (!passwordValidation.isValid) {
        if (process.env.NODE_ENV !== 'production') {
          console.log('📝 Password validation failed:', passwordValidation.message);
        }
        return {
          success: false,
          message: passwordValidation.message!,
          error: 'Invalid password'
        };
      }

      const phoneValidation = this.validatePhone(userData.phone);
      if (!phoneValidation.isValid) {
        if (process.env.NODE_ENV !== 'production') {
          console.log('📝 Phone validation failed:', phoneValidation.message);
        }
        return {
          success: false,
          message: phoneValidation.message!,
          error: 'Invalid phone'
        };
      }

      if (!userData.full_name || userData.full_name.trim().length < 2) {
        return {
          success: false,
          message: 'Full name must be at least 2 characters long',
          error: 'Invalid full name'
        };
      }

      return await transaction(async (client) => {
        // Debug: Starting transaction
        if (process.env.NODE_ENV !== 'production') {
          console.log('📝 Starting registration transaction');
        }

        // Check if user already exists with more specific error messages
        const existingEmailUser = await client.query(
          'SELECT id FROM users WHERE email = $1',
          [userData.email.toLowerCase().trim()]
        );

        if (existingEmailUser.rows.length > 0) {
          if (process.env.NODE_ENV !== 'production') {
            console.log('📝 Registration failed: Email already exists');
          }
          throw new Error('An account with this email address already exists');
        }

        const existingPhoneUser = await client.query(
          'SELECT id FROM users WHERE phone = $1',
          [userData.phone]
        );

        if (existingPhoneUser.rows.length > 0) {
          if (process.env.NODE_ENV !== 'production') {
            console.log('📝 Registration failed: Phone already exists');
          }
          throw new Error('An account with this phone number already exists');
        }

        // Debug: Validations passed
        if (process.env.NODE_ENV !== 'production') {
          console.log('📝 All validations passed, creating user');
        }

        // Hash password only after all validations pass
        const passwordHash = await this.hashPassword(userData.password);

        // Insert user with sanitized data
        const userResult = await client.query(`
          INSERT INTO users (
            email, password_hash, full_name, phone, gender
          )
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id, email, full_name, phone, gender
        `, [
          userData.email.toLowerCase().trim(),
          passwordHash,
          userData.full_name.trim(),
          userData.phone,
          userData.gender ? userData.gender.trim() : null
        ]);

        const user = userResult.rows[0];

        // Debug: User created successfully
        if (process.env.NODE_ENV !== 'production') {
          console.log('📝 User created successfully:', {
            id: user.id,
            email: user.email,
            full_name: user.full_name
          });
        }

        // Create default user preferences
        await client.query(`
          INSERT INTO user_preferences (user_id)
          VALUES ($1)
        `, [user.id]);

        // Debug: Transaction completed
        if (process.env.NODE_ENV !== 'production') {
          console.log('📝 Registration transaction completed successfully');
        }

        return {
          success: true,
          message: 'Account created. Please login to continue.',
          data: user
        };
      });
    } catch (error: any) {
      // Handle Postgres unique constraint violations gracefully
      if (error && error.code === '23505') {
        const detail: string = error.detail || '';
        const isEmail = /(\(email\))/i.test(detail) || /users_email_key/i.test(error.constraint || '');
        const isPhone = /(\(phone\))/i.test(detail) || /users_phone_key/i.test(error.constraint || '');
        const field = isEmail ? 'email' : isPhone ? 'phone number' : 'field';
        return {
          success: false,
          message: `An account with this ${field} already exists`,
          error: 'Duplicate key'
        };
      }

      // Log minimal info only in non-production to avoid leaking details
      if (process.env.NODE_ENV !== 'production') {
        console.error('Registration error:', error);
      }
      
      return {
        success: false,
        message: error.message || 'Registration failed. Please try again.',
        error: 'Registration failed'
      };
    }
  }

  /**
   * Login user
   */
  static async login(loginData: LoginRequest, ipAddress?: string): Promise<LoginResponse> {
    try {
      // Get user by email
      const userResult = await query(
        'SELECT * FROM users WHERE email = $1',
        [loginData.email]
      );

      if (userResult.rows.length === 0) {
        throw new Error('Invalid email or password');
      }

      const user = userResult.rows[0];

      // Verify password
      const isValidPassword = await this.verifyPassword(loginData.password, user.password_hash);
      if (!isValidPassword) {
        throw new Error('Invalid email or password');
      }

      // Generate tokens
      const tokenPayload = { userId: user.id, email: user.email };
      const accessToken = this.generateToken(tokenPayload);
      const refreshToken = this.generateRefreshToken(tokenPayload);

      // Calculate expiration times
      const accessTokenExpires = new Date();
      accessTokenExpires.setHours(accessTokenExpires.getHours() + 24);
      
      const refreshTokenExpires = new Date();
      refreshTokenExpires.setDate(refreshTokenExpires.getDate() + 7);

      // Store session
      await transaction(async (client) => {
        // Deactivate old sessions
        await client.query(
          'UPDATE user_sessions SET is_active = false WHERE user_id = $1',
          [user.id]
        );

        // Create new session
        await client.query(`
          INSERT INTO user_sessions (
            user_id, token_hash, device_info, ip_address, expires_at
          )
          VALUES ($1, $2, $3, $4, $5)
        `, [
          user.id,
          this.generateTokenHash(accessToken),
          JSON.stringify(loginData.device_info || {}),
          ipAddress || null,
          accessTokenExpires
        ]);

        // Update last login (remove this since we don't have last_login_at field)
        // await client.query(
        //   'UPDATE users SET last_login_at = NOW() WHERE id = $1',
        //   [user.id]
        // );
      });

      // Remove password hash from response
      const { password_hash, ...userWithoutPassword } = user;

      return {
        success: true,
        message: 'Login successful',
        data: {
          user: userWithoutPassword,
          token: accessToken,
          refresh_token: refreshToken,
          expires_in: 24 * 60 * 60 // 24 hours in seconds
        }
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
        data: undefined as any
      };
    }
  }

  /**
   * Logout user
   */
  static async logout(token: string): Promise<ApiResponse> {
    try {
      const tokenHash = this.generateTokenHash(token);
      
      await query(
        'UPDATE user_sessions SET is_active = false WHERE token_hash = $1',
        [tokenHash]
      );

      return {
        success: true,
        message: 'Logout successful'
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Logout failed',
        error: error.message
      };
    }
  }

  /**
   * Refresh access token
   */
  static async refreshToken(refreshToken: string): Promise<ApiResponse<{ token: string; expires_in: number }>> {
    try {
      // Verify refresh token
      const decoded = this.verifyRefreshToken(refreshToken);
      
      // Check if user still exists
      const userResult = await query(
        'SELECT id, email FROM users WHERE id = $1',
        [decoded.userId]
      );

      if (userResult.rows.length === 0) {
        throw new Error('User not found');
      }

      const user = userResult.rows[0];

      // Generate new access token
      const newAccessToken = this.generateToken({ userId: user.id, email: user.email });
      
      return {
        success: true,
        message: 'Token refreshed successfully',
        data: {
          token: newAccessToken,
          expires_in: 24 * 60 * 60 // 24 hours in seconds
        }
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Token refresh failed',
        error: error.message
      };
    }
  }

  /**
   * Generate password reset token
   */
  static async generatePasswordResetToken(email: string): Promise<ApiResponse<{ reset_token: string }>> {
    try {
      return await transaction(async (client) => {
        // Check if user exists
        const userResult = await client.query(
          'SELECT id FROM users WHERE email = $1',
          [email]
        );

        if (userResult.rows.length === 0) {
          // Don't reveal if email exists or not for security
          return {
            success: true,
            message: 'If the email exists, a reset link has been sent'
          };
        }

        const userId = userResult.rows[0].id;

        // Invalidate existing reset tokens
        await client.query(
          'DELETE FROM password_reset_tokens WHERE user_id = $1',
          [userId]
        );

        // Generate reset token
        const resetToken = uuidv4();
        const tokenHash = this.generateTokenHash(resetToken);
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiry

        // Store reset token
        await client.query(`
          INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
          VALUES ($1, $2, $3)
        `, [userId, tokenHash, expiresAt]);

        return {
          success: true,
          message: 'Password reset token generated',
          data: { reset_token: resetToken }
        };
      });
    } catch (error: any) {
      return {
        success: false,
        message: 'Failed to generate reset token',
        error: error.message
      };
    }
  }

  /**
   * Reset password using token
   */
  static async resetPassword(token: string, newPassword: string): Promise<ApiResponse> {
    try {
      return await transaction(async (client) => {
        const tokenHash = this.generateTokenHash(token);

        // Find valid reset token
        const tokenResult = await client.query(`
          SELECT prt.user_id, prt.expires_at
          FROM password_reset_tokens prt
          WHERE prt.token_hash = $1 
            AND prt.used_at IS NULL 
            AND prt.expires_at > NOW()
        `, [tokenHash]);

        if (tokenResult.rows.length === 0) {
          throw new Error('Invalid or expired reset token');
        }

        const { user_id } = tokenResult.rows[0];

        // Hash new password
        const passwordHash = await this.hashPassword(newPassword);

        // Update password
        await client.query(
          'UPDATE users SET password_hash = $1 WHERE id = $2',
          [passwordHash, user_id]
        );

        // Mark token as used
        await client.query(
          'UPDATE password_reset_tokens SET used_at = NOW() WHERE token_hash = $1',
          [tokenHash]
        );

        // Deactivate all sessions for this user
        await client.query(
          'UPDATE user_sessions SET is_active = false WHERE user_id = $1',
          [user_id]
        );

        return {
          success: true,
          message: 'Password reset successful'
        };
      });
    } catch (error: any) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  /**
   * Validate session token
   */
  static async validateSession(token: string): Promise<ApiResponse<User>> {
    try {
      const decoded = this.verifyToken(token);
      const tokenHash = this.generateTokenHash(token);

      const sessionResult = await query(`
        SELECT u.id, u.email, u.full_name, u.phone, u.gender
        FROM users u
        JOIN user_sessions us ON u.id = us.user_id
        WHERE us.token_hash = $1 
          AND us.is_active = true 
          AND us.expires_at > NOW()
      `, [tokenHash]);

      if (sessionResult.rows.length === 0) {
        throw new Error('Invalid or expired session');
      }

      // Update last accessed time
      await query(
        'UPDATE user_sessions SET last_accessed_at = NOW() WHERE token_hash = $1',
        [tokenHash]
      );

      return {
        success: true,
        message: 'Session valid',
        data: sessionResult.rows[0]
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Session validation failed',
        error: error.message
      };
    }
  }
}