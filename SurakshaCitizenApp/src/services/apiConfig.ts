// API Configuration
import { Platform } from 'react-native';

// Prefer runtime-configured URL when available (works with Expo EXPO_PUBLIC_ vars)
const RUNTIME_BASE_URL =
  typeof process !== 'undefined' && (process as any).env
    ? (process as any).env.EXPO_PUBLIC_API_BASE_URL || (process as any).env.API_BASE_URL
    : undefined;

// Sensible dev fallbacks for emulators/simulators
const DEV_FALLBACK_BASE_URL = Platform.select({
  ios: 'http://localhost:3000', // iOS simulator can reach host via localhost
  android: 'http://10.0.2.2:3000', // Android emulator maps host loopback to 10.0.2.2
  default: 'http://localhost:3000',
});

export const API_CONFIG = {
  BASE_URL: RUNTIME_BASE_URL || (__DEV__ ? DEV_FALLBACK_BASE_URL! : 'https://your-production-api.com'),
  API_VERSION: 'v1',
  TIMEOUT: 10000, // 10 seconds
};

export const API_ENDPOINTS = {
  // Auth endpoints
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  
  // User endpoints
  PROFILE: '/users/profile',
  UPDATE_PROFILE: '/users/profile',
  UPDATE_PREFERENCES: '/users/preferences',
  UPLOAD_AVATAR: '/users/avatar',
  
  // Location endpoints
  UPDATE_LOCATION: '/locations',
  LOCATION_HISTORY: '/locations/history',
};

// Helper to build full API URL
export const buildApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}/api/${API_CONFIG.API_VERSION}${endpoint}`;
};