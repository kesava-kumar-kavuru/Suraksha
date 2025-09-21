import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import Constants from 'expo-constants';

import { colors } from '../../styles/colors';
import { DIMENSIONS } from '../../styles/responsive';
import { AuthStackParamList } from '../../types/navigation';
import { useAuth } from '../../context/AuthContext';

type LoginScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;
type LoginScreenRouteProp = RouteProp<AuthStackParamList, 'Login'>;

interface LoginScreenProps {
  navigation: LoginScreenNavigationProp;
  route: LoginScreenRouteProp;
}

interface LoginFormData {
  email: string;
  password: string;
}

interface ValidationErrors {
  email?: string;
  password?: string;
  general?: string;
}

interface FormState {
  data: LoginFormData;
  errors: ValidationErrors;
  isLoading: boolean;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { login } = useAuth();
  
  // Centralized form state with proper error handling
  const [formState, setFormState] = useState<FormState>({
    data: {
      email: '',
      password: '',
    },
    errors: {},
    isLoading: false,
  });

  // Validation helpers
  const validateEmail = useCallback((email: string): string | null => {
    if (!email.trim()) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return 'Please enter a valid email address';
    return null;
  }, []);

  const validatePassword = useCallback((password: string): string | null => {
    if (!password) return 'Password is required';
    return null;
  }, []);

  // Real-time validation
  const validateForm = useCallback((): ValidationErrors => {
    const { data } = formState;
    const errors: ValidationErrors = {};

    const emailError = validateEmail(data.email);
    if (emailError) errors.email = emailError;

    const passwordError = validatePassword(data.password);
    if (passwordError) errors.password = passwordError;

    return errors;
  }, [formState.data, validateEmail, validatePassword]);

  // Safe input handlers with error clearing
  const handleInputChange = useCallback((field: keyof LoginFormData, value: string) => {
    setFormState(prev => ({
      ...prev,
      data: { ...prev.data, [field]: value },
      errors: { ...prev.errors, [field]: undefined, general: undefined },
    }));
  }, []);

  // Get device info for session tracking
  const getDeviceInfo = useCallback(() => {
    return {
      device_type: Platform.OS,
      device_model: Constants?.deviceName || 'Unknown',
      os_version: Platform.Version.toString(),
      app_version: Constants?.expoConfig?.version || '1.0.0',
    };
  }, []);

  // Comprehensive login handler with error recovery
  const handleLogin = useCallback(async () => {
    try {
      // Reset any previous errors
      setFormState(prev => ({ ...prev, errors: {} }));

      // Validate form
      const validationErrors = validateForm();
      if (Object.keys(validationErrors).length > 0) {
        setFormState(prev => ({ ...prev, errors: validationErrors }));
        const firstError = Object.values(validationErrors)[0];
        Alert.alert('Validation Error', firstError);
        return;
      }

      // Set loading state
      setFormState(prev => ({ ...prev, isLoading: true, errors: {} }));

      // Prepare sanitized data
      const { data } = formState;
      const deviceInfo = getDeviceInfo();

      // Attempt login
      const result = await login(
        data.email.toLowerCase().trim(),
        data.password,
        deviceInfo
      );

      if (result.success) {
        // Clear form for security
        setFormState(prev => ({
          ...prev,
          data: { email: '', password: '' },
        }));

        Alert.alert('Success', result.message || 'Login successful!');
        // AuthContext will handle authentication state automatically
      } else {
        // Handle login failure
        const errorMessage = result.message || 'Invalid credentials. Please try again.';
        setFormState(prev => ({
          ...prev,
          errors: { general: errorMessage },
        }));
        Alert.alert('Login Failed', errorMessage);
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error?.message || 'Network error. Please check your connection and try again.';
      setFormState(prev => ({
        ...prev,
        errors: { general: errorMessage },
      }));
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setFormState(prev => ({ ...prev, isLoading: false }));
    }
  }, [formState, validateForm, login, getDeviceInfo]);

  // Memoized computed values
  const hasErrors = useMemo(() => Object.keys(formState.errors).length > 0, [formState.errors]);
  const isFormValid = useMemo(() => {
    const errors = validateForm();
    return Object.keys(errors).length === 0;
  }, [validateForm]);

  const canSubmit = useMemo(() => {
    return isFormValid && !formState.isLoading;
  }, [isFormValid, formState.isLoading]);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        bounces={true}
        alwaysBounceVertical={true}
        nestedScrollEnabled={true}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Citizen Safety</Text>
          <Text style={styles.subtitle}>Stay Safe, Stay Connected</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.welcomeText}>Welcome Back</Text>
          
          <TextInput
            style={[
              styles.input,
              formState.errors.email && styles.inputError
            ]}
            placeholder="Email Address"
            placeholderTextColor={colors.gray}
            value={formState.data.email}
            onChangeText={(value) => handleInputChange('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!formState.isLoading}
          />
          {formState.errors.email && (
            <Text style={styles.errorText}>{formState.errors.email}</Text>
          )}

          <TextInput
            style={[
              styles.input,
              formState.errors.password && styles.inputError
            ]}
            placeholder="Password"
            placeholderTextColor={colors.gray}
            value={formState.data.password}
            onChangeText={(value) => handleInputChange('password', value)}
            secureTextEntry
            editable={!formState.isLoading}
          />
          {formState.errors.password && (
            <Text style={styles.errorText}>{formState.errors.password}</Text>
          )}

          <TouchableOpacity
            style={styles.forgotPasswordButton}
            onPress={() => navigation.navigate('ForgotPassword')}
            disabled={formState.isLoading}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          {formState.errors.general && (
            <Text style={styles.errorText}>{formState.errors.general}</Text>
          )}

          <TouchableOpacity
            style={[
              styles.loginButton,
              (!canSubmit || formState.isLoading) && styles.disabledButton
            ]}
            onPress={handleLogin}
            disabled={!canSubmit || formState.isLoading}>
            {formState.isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.white} />
                <Text style={styles.loginButtonText}>Signing In...</Text>
              </View>
            ) : (
              <Text style={styles.loginButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Signup')}
              disabled={formState.isLoading}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: DIMENSIONS.paddingHorizontal,
    paddingTop: DIMENSIONS.paddingVertical + 10,
    paddingBottom: DIMENSIONS.paddingVertical + 30, // Extra bottom padding for better scroll
    minHeight: DIMENSIONS.minContentHeight,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 50, // Increased margin for better spacing
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.gray,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 32, // Increased padding for better touch areas
    marginBottom: 30, // Added margin for spacing
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: colors.inputBackground,
    color: colors.text,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: colors.primary,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  disabledButton: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  signupText: {
    color: colors.gray,
    fontSize: 16,
  },
  signupLink: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  // Enhanced error handling styles
  inputError: {
    borderColor: colors.danger,
    borderWidth: 2,
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
    marginTop: -12,
    marginBottom: 12,
    marginLeft: 4,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default LoginScreen;