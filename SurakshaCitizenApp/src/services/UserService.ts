import { ApiService } from './ApiService';
import { API_ENDPOINTS } from './apiConfig';
import {
  User,
  ApiResponse,
  UpdateProfileRequest,
  UserPreferences,
  UpdateLocationRequest,
} from './types';

export class UserService {
  /**
   * Update user profile
   */
  static async updateProfile(profileData: UpdateProfileRequest): Promise<ApiResponse<User>> {
    try {
      const result = await ApiService.put<User>(API_ENDPOINTS.UPDATE_PROFILE, profileData);
      
      if (result.success && result.data) {
        // Update stored user data
        await ApiService.setUserData(result.data);
      }
      
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to update profile',
        error: error.message,
      };
    }
  }

  /**
   * Update user preferences
   */
  static async updatePreferences(preferences: Partial<UserPreferences>): Promise<ApiResponse<UserPreferences>> {
    try {
      const result = await ApiService.put<UserPreferences>(
        API_ENDPOINTS.UPDATE_PREFERENCES,
        preferences
      );
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to update preferences',
        error: error.message,
      };
    }
  }

  /**
   * Upload profile avatar
   */
  static async uploadAvatar(imageUri: string): Promise<ApiResponse<{ profile_image_url: string }>> {
    try {
      const formData = new FormData();
      
      // Create file object for React Native
      const filename = imageUri.split('/').pop() || 'avatar.jpg';
      const fileType = filename.split('.').pop();
      
      formData.append('avatar', {
        uri: imageUri,
        type: `image/${fileType}`,
        name: filename,
      } as any);

      const result = await ApiService.upload<{ profile_image_url: string }>(
        API_ENDPOINTS.UPLOAD_AVATAR,
        formData
      );

      if (result.success && result.data) {
        // Update user data with new avatar URL
        const currentUser = await ApiService.getUserData();
        if (currentUser) {
          currentUser.profile_image_url = result.data.profile_image_url;
          await ApiService.setUserData(currentUser);
        }
      }

      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to upload avatar',
        error: error.message,
      };
    }
  }

  /**
   * Update user location
   */
  static async updateLocation(locationData: UpdateLocationRequest): Promise<ApiResponse> {
    try {
      const result = await ApiService.post(API_ENDPOINTS.UPDATE_LOCATION, locationData);
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to update location',
        error: error.message,
      };
    }
  }

  /**
   * Get location history
   */
  static async getLocationHistory(limit: number = 50): Promise<ApiResponse<any[]>> {
    try {
      const result = await ApiService.get<any[]>(`${API_ENDPOINTS.LOCATION_HISTORY}?limit=${limit}`);
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to get location history',
        error: error.message,
      };
    }
  }
}