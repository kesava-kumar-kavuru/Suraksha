import { ApiService } from './ApiService';
import { API_ENDPOINTS } from './apiConfig';
import {
  RegisterRequest,
  LoginRequest,
  LoginResponse,
  User,
  ApiResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from './types';

export class AuthService {
  /**
   * Register new user
   */
  static async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    try {
      const result = await ApiService.post<User>(API_ENDPOINTS.REGISTER, userData);
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Registration failed',
        error: error.message,
      };
    }
  }

  /**
   * Login user
   */
  static async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const result = await ApiService.post<LoginResponse['data']>(
        API_ENDPOINTS.LOGIN,
        credentials
      );

      if (result.success && result.data) {
        // Store tokens and user data
        await ApiService.setTokens(result.data.token, result.data.refresh_token);
        await ApiService.setUserData(result.data.user);

        return {
          success: true,
          message: result.message,
          data: result.data,
        };
      }

      return {
        success: false,
        message: result.message || 'Login failed',
        data: undefined as any,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Login failed',
        data: undefined as any,
      };
    }
  }

  /**
   * Logout user
   */
  static async logout(): Promise<ApiResponse> {
    try {
      // Call logout endpoint to invalidate server session
      const result = await ApiService.post(API_ENDPOINTS.LOGOUT);
      
      // Clear local tokens regardless of server response
      await ApiService.clearTokens();

      return {
        success: true,
        message: 'Logout successful',
      };
    } catch (error: any) {
      // Clear tokens even if server call fails
      await ApiService.clearTokens();
      
      return {
        success: true, // Return success since local logout worked
        message: 'Logout successful',
      };
    }
  }

  /**
   * Request password reset
   */
  static async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse> {
    try {
      const result = await ApiService.post(API_ENDPOINTS.FORGOT_PASSWORD, data);
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Password reset request failed',
        error: error.message,
      };
    }
  }

  /**
   * Reset password with token
   */
  static async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse> {
    try {
      const result = await ApiService.post(API_ENDPOINTS.RESET_PASSWORD, data);
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Password reset failed',
        error: error.message,
      };
    }
  }

  /**
   * Get current user profile
   */
  static async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const result = await ApiService.get<User>(API_ENDPOINTS.PROFILE);
      
      if (result.success && result.data) {
        // Update stored user data
        await ApiService.setUserData(result.data);
      }
      
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to get user profile',
        error: error.message,
      };
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return ApiService.isAuthenticated();
  }

  /**
   * Get stored user data
   */
  static async getStoredUser(): Promise<User | null> {
    return ApiService.getUserData();
  }

  /**
   * Auto-login check (verify stored token is still valid)
   */
  static async checkAuthStatus(): Promise<boolean> {
    if (!this.isAuthenticated()) {
      return false;
    }

    try {
      const result = await this.getCurrentUser();
      return result.success;
    } catch (error) {
      // Token is invalid, clear it
      await ApiService.clearTokens();
      return false;
    }
  }
}