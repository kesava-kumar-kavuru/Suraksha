// Color palette for Citizen Safety App
export const colors = {
  // Primary colors for emergency/safety theme
  primary: '#0066cc',      // Blue - trust and reliability
  primaryDark: '#004499',  // Darker blue
  primaryLight: '#3388dd', // Lighter blue
  secondary: '#ff6b35',    // Orange - warning/attention
  
  // Alert colors (matching your tiered alert system)
  success: '#28a745',      // Green - All clear
  warning: '#ffc107',      // Yellow - Watch
  danger: '#dc3545',       // Red - Danger
  info: '#17a2b8',         // Light blue - Info
  
  // Neutral colors
  white: '#ffffff',
  black: '#000000',
  background: '#f5f5f5',   // Light gray background
  surface: '#ffffff',      // Card/surface background
  
  // Text colors
  text: '#212529',         // Dark gray for primary text
  textSecondary: '#6c757d', // Medium gray for secondary text
  textLight: '#ffffff',    // White text for dark backgrounds
  gray: '#6c757d',         // Medium gray
  lightGray: '#e9ecef',    // Light gray
  
  // Input and form colors
  border: '#e9ecef',       // Light border color
  inputBackground: '#f8f9fa', // Light input background
  inputBorder: '#ced4da',  // Input border color
  inputFocus: '#0066cc',   // Input focus color
  
  // Alert level colors (exact mapping for your tiered system)
  alertGreen: '#28a745',   // All Clear
  alertYellow: '#ffc107',  // Watch
  alertOrange: '#fd7e14',  // Warning
  alertRed: '#dc3545',     // Danger
  
  // Status colors
  online: '#28a745',       // Online/Safe status
  offline: '#6c757d',      // Offline status
  emergency: '#dc3545',    // Emergency state
  
  // Disabled states
  disabled: '#adb5bd',     // Disabled gray
  disabledBackground: '#e9ecef',
  
  // Shadows and overlays
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
} as const;

// Type for color keys
export type ColorKey = keyof typeof colors;

// Helper function to get color with opacity
export const getColorWithOpacity = (color: string, opacity: number): string => {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};