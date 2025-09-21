// Navigation type definitions for type safety

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type AppStackParamList = {
  Dashboard: undefined;
  SafetyMap: undefined;
  EmergencySOS: undefined;
  SafetyCheckin: undefined;
  ReportDamage: undefined;
  Profile: undefined;
  OfflineInfo: undefined;
};

export type RootStackParamList = AuthStackParamList & AppStackParamList;

// User authentication types
export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (userData: SignupData) => Promise<void>;
  logout: () => Promise<void>;
  updateLocation: (latitude: number, longitude: number) => Promise<void>;
}

export interface SignupData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  gender?: string;
}

// Alert system types (matching your PRD)
export enum AlertLevel {
  GREEN = 'GREEN',  // All Clear
  YELLOW = 'YELLOW', // Watch
  ORANGE = 'ORANGE', // Warning  
  RED = 'RED'       // Danger
}

export interface SafetyAlert {
  id: string;
  title: string;
  message: string;
  level: AlertLevel;
  location: {
    latitude: number;
    longitude: number;
    radius: number; // in meters
  };
  timestamp: Date;
  isActive: boolean;
  instructions?: string;
}