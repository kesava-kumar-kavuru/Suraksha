import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS, buildApiUrl } from './apiConfig';
import { ApiResponse } from './types';

// Storage keys
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
};

export class ApiService {
  private static accessToken: string | null = null;
  private static refreshToken: string | null = null;

  /**
   * Initialize API service - load tokens from storage
   */
  static async initialize(): Promise<void> {
    try {
      this.accessToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      this.refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Failed to initialize API service:', error);
    }
  }

  /**
   * Set authentication tokens
   */
  static async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    } catch (error) {
      console.error('Failed to save tokens:', error);
    }
  }

  /**
   * Clear authentication tokens
   */
  static async clearTokens(): Promise<void> {
    this.accessToken = null;
    this.refreshToken = null;
    
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.ACCESS_TOKEN,
        STORAGE_KEYS.REFRESH_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  /**
   * Get stored user data
   */
  static async getUserData(): Promise<any | null> {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Failed to get user data:', error);
      return null;
    }
  }

  /**
   * Store user data
   */
  static async setUserData(userData: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
    } catch (error) {
      console.error('Failed to save user data:', error);
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  /**
   * Get authorization headers
   */
  private static getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  /**
   * Refresh access token
   */
  private static async refreshAccessToken(): Promise<boolean> {
    if (!this.refreshToken) {
      return false;
    }

    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.REFRESH_TOKEN), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: this.refreshToken }),
      });

      const result: ApiResponse<{ token: string; expires_in: number }> = await response.json();

      if (result.success && result.data) {
        this.accessToken = result.data.token;
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, result.data.token);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  /**
   * Make authenticated API request
   */
  static async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = buildApiUrl(endpoint);
    let attempts = 0;
    const maxAttempts = 2;

    // Debug logging for development
    if (__DEV__) {
      console.log('🔍 API Request Debug:', {
        url,
        method: options.method || 'GET',
        headers: {
          ...this.getAuthHeaders(),
          ...options.headers,
        },
        body: options.body ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body) : null,
      });
    }

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(url, {
          ...options,
          headers: {
            ...this.getAuthHeaders(),
            ...options.headers,
          },
        });

        // Debug response
        if (__DEV__) {
          console.log('📡 API Response Debug:', {
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries()),
          });
        }

        // If unauthorized and we have a refresh token, try to refresh
        if (response.status === 401 && this.refreshToken && attempts === 0) {
          const refreshSuccess = await this.refreshAccessToken();
          if (refreshSuccess) {
            attempts++;
            continue; // Retry with new token
          } else {
            // Refresh failed, clear tokens
            await this.clearTokens();
            throw new Error('Authentication failed');
          }
        }

        const result: ApiResponse<T> = await response.json();

        // Debug result
        if (__DEV__) {
          console.log('📋 API Result Debug:', result);
        }

        if (!response.ok) {
          throw new Error(result.message || `HTTP ${response.status}`);
        }

        return result;
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) {
          throw error;
        }
      }
    }

    throw new Error('Max retry attempts reached');
  }

  /**
   * GET request
   */
  static async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  /**
   * POST request
   */
  static async post<T = any>(
    endpoint: string,
    data?: any
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT request
   */
  static async put<T = any>(
    endpoint: string,
    data?: any
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE request
   */
  static async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  /**
   * Upload file (FormData)
   */
  static async upload<T = any>(
    endpoint: string,
    formData: FormData
  ): Promise<ApiResponse<T>> {
    const url = buildApiUrl(endpoint);
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: this.accessToken ? `Bearer ${this.accessToken}` : '',
          // Don't set Content-Type for FormData, let browser set it with boundary
        },
        body: formData,
      });

      const result: ApiResponse<T> = await response.json();

      if (!response.ok) {
        throw new Error(result.message || `HTTP ${response.status}`);
      }

      return result;
    } catch (error) {
      throw error;
    }
  }
}