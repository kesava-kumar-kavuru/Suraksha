// Types for API requests and responses
export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  gender?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  device_info?: {
    device_type: string;
    device_model: string;
    os_version: string;
    app_version: string;
  };
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  gender?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
    refresh_token: string;
    expires_in: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: any[];
}

export interface UpdateProfileRequest {
  full_name?: string;
  phone?: string;
  gender?: string;
}

export interface UpdateLocationRequest {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
}

export interface UserPreferences {
  notification_enabled: boolean;
  location_sharing_enabled: boolean;
  emergency_contacts_enabled: boolean;
  alert_radius_km: number;
  language_preference: string;
  theme_preference: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}