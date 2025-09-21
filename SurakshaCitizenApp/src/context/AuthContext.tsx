import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { AuthService } from '../services/AuthService';
import { User } from '../types/navigation';
import { ApiService } from '../services/ApiService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, deviceInfo?: any) => Promise<{ success: boolean; message: string }>;
  register: (userData: any) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  refreshUserData: () => Promise<void>;
  clearError: () => void;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // Centralized state management
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Safe state update helper
  const updateAuthState = useCallback((updates: Partial<AuthState>) => {
    setAuthState(prev => ({ ...prev, ...updates }));
  }, []);

  // Clear error helper
  const clearError = useCallback(() => {
    updateAuthState({ error: null });
  }, [updateAuthState]);

  // Initialize auth on app start
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async (): Promise<void> => {
    try {
      updateAuthState({ isLoading: true, error: null });
      
      // Initialize API service
      await ApiService.initialize();
      
      // Check if user is authenticated
      const isAuth = AuthService.isAuthenticated();
      
      if (isAuth) {
        // Verify token is still valid and get user data
        const authStatus = await AuthService.checkAuthStatus();
        if (authStatus) {
          await loadUserData();
        } else {
          // Token is invalid, clear authentication
          await AuthService.logout();
          updateAuthState({
            user: null,
            isAuthenticated: false,
            error: null,
          });
        }
      } else {
        updateAuthState({
          user: null,
          isAuthenticated: false,
          error: null,
        });
      }
    } catch (error: any) {
      console.error('Auth initialization error:', error);
      updateAuthState({
        user: null,
        isAuthenticated: false,
        error: 'Failed to initialize authentication',
      });
    } finally {
      updateAuthState({ isLoading: false });
    }
  };

  const loadUserData = async (): Promise<void> => {
    try {
      const userData = await AuthService.getStoredUser();
      if (userData) {
        // Convert API user to app user format
        const appUser: User = {
          id: userData.id,
          fullName: userData.full_name,
          email: userData.email,
          phone: userData.phone,
          gender: userData.gender,
        };
        updateAuthState({
          user: appUser,
          isAuthenticated: true,
          error: null,
        });
      }
    } catch (error: any) {
      console.error('Error loading user data:', error);
      updateAuthState({
        error: 'Failed to load user data',
      });
    }
  };

  const login = async (
    email: string, 
    password: string, 
    deviceInfo?: any
  ): Promise<{ success: boolean; message: string }> => {
    try {
      updateAuthState({ isLoading: true, error: null });

      // Debug logging for development
      if (__DEV__) {
        console.log('🔐 AuthContext Login Debug:', {
          email: email,
          passwordLength: password.length,
          hasDeviceInfo: !!deviceInfo,
          deviceInfo: deviceInfo
        });
      }

      const result = await AuthService.login({
        email,
        password,
        device_info: deviceInfo,
      });

      if (result.success && result.data) {
        // Convert API user to app user format
        const appUser: User = {
          id: result.data.user.id,
          fullName: result.data.user.full_name,
          email: result.data.user.email,
          phone: result.data.user.phone,
          gender: result.data.user.gender,
        };

        updateAuthState({
          user: appUser,
          isAuthenticated: true,
          error: null,
        });

        return { success: true, message: result.message || 'Login successful' };
      }

      const errorMessage = result.message || 'Login failed';
      updateAuthState({ error: errorMessage });
      return { success: false, message: errorMessage };
    } catch (error: any) {
      const errorMessage = error.message || 'Login failed';
      updateAuthState({ error: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      updateAuthState({ isLoading: false });
    }
  };

  const register = async (userData: any): Promise<{ success: boolean; message: string }> => {
    try {
      updateAuthState({ isLoading: true, error: null });

      // Debug logging for development
      if (__DEV__) {
        const { password, ...safeUserData } = userData;
        console.log('📝 AuthContext Register Debug:', {
          ...safeUserData,
          passwordLength: password?.length || 0,
          hasAllRequiredFields: !!(userData.email && userData.password && userData.full_name && userData.phone)
        });
      }

      const result = await AuthService.register(userData);
      
      if (result.success) {
        updateAuthState({ error: null });
        return { 
          success: true, 
          message: result.message || 'Registration successful' 
        };
      }

      const errorMessage = result.message || 'Registration failed';
      updateAuthState({ error: errorMessage });
      return { success: false, message: errorMessage };
    } catch (error: any) {
      const errorMessage = error.message || 'Registration failed';
      updateAuthState({ error: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      updateAuthState({ isLoading: false });
    }
  };

  const logout = async (): Promise<void> => {
    try {
      updateAuthState({ isLoading: true, error: null });
      await AuthService.logout();
    } catch (error: any) {
      console.error('Logout error:', error);
      updateAuthState({ error: 'Logout failed' });
    } finally {
      updateAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  };

  const updateUser = useCallback((userData: Partial<User>): void => {
    if (authState.user) {
      const updatedUser = { ...authState.user, ...userData };
      updateAuthState({ user: updatedUser });
    }
  }, [authState.user, updateAuthState]);

  const refreshUserData = async (): Promise<void> => {
    if (authState.isAuthenticated) {
      await loadUserData();
    }
  };

  const contextValue: AuthContextType = {
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    error: authState.error,
    login,
    register,
    logout,
    updateUser,
    refreshUserData,
    clearError,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};