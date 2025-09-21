export interface User {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  phone: string;
  gender?: string;
}

export interface UserLocation {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  is_current: boolean;
  created_at: Date;
}

export interface UserSession {
  id: string;
  user_id: string;
  token_hash: string;
  device_info?: any;
  ip_address?: string;
  is_active: boolean;
  expires_at: Date;
  created_at: Date;
  last_accessed_at: Date;
}

export interface PasswordResetToken {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  used_at?: Date;
  created_at: Date;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  notification_enabled: boolean;
  location_sharing_enabled: boolean;
  emergency_contacts_enabled: boolean;
  alert_radius_km: number;
  language_preference: string;
  theme_preference: string;
  created_at: Date;
  updated_at: Date;
}

// API Request/Response Types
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
  device_info?: any;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: Omit<User, 'password_hash'>;
    token: string;
    refresh_token: string;
    expires_in: number;
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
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

export interface UpdatePreferencesRequest {
  notification_enabled?: boolean;
  location_sharing_enabled?: boolean;
  emergency_contacts_enabled?: boolean;
  alert_radius_km?: number;
  language_preference?: string;
  theme_preference?: string;
}

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: any[];
}

// Pagination
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
    has_next_page: boolean;
    has_prev_page: boolean;
  };
}