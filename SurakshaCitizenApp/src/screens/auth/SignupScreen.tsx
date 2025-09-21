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
  Modal,
  ActivityIndicator,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { colors } from '../../styles/colors';
import { DIMENSIONS } from '../../styles/responsive';
import { AuthStackParamList, SignupData } from '../../types/navigation';
import { AuthService } from '../../services/AuthService';
import { useAuth } from '../../context/AuthContext';

type SignupScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Signup'>;
type SignupScreenRouteProp = RouteProp<AuthStackParamList, 'Signup'>;

interface SignupScreenProps {
  navigation: SignupScreenNavigationProp;
  route: SignupScreenRouteProp;
}

interface SignupFormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  gender: string;
}

interface ValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

interface FormState {
  data: SignupFormData;
  errors: ValidationErrors;
  isLoading: boolean;
  showGenderModal: boolean;
}

const SignupScreen: React.FC<SignupScreenProps> = ({ navigation }) => {
  const { register } = useAuth();
  
  // Centralized form state with proper typing
  const [formState, setFormState] = useState<FormState>({
    data: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      gender: '',
    },
    errors: {},
    isLoading: false,
    showGenderModal: false,
  });

  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];

  // Validation helpers with comprehensive error checking
  const validateEmail = useCallback((email: string): string | null => {
    if (!email.trim()) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return 'Please enter a valid email address';
    return null;
  }, []);

  const validatePassword = useCallback((password: string): string | null => {
    if (!password) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/(?=.*[a-z])/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/(?=.*[A-Z])/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/(?=.*\d)/.test(password)) return 'Password must contain at least one digit';
    return null;
  }, []);

  const validatePhone = useCallback((phone: string): string | null => {
    if (!phone.trim()) return 'Phone number is required';
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (cleanPhone.length < 10) return 'Phone number must be at least 10 digits';
    if (!/^[+]?[0-9]+$/.test(cleanPhone)) return 'Please enter a valid phone number';
    return null;
  }, []);

  const validateFullName = useCallback((fullName: string): string | null => {
    if (!fullName.trim()) return 'Full name is required';
    if (fullName.trim().length < 2) return 'Full name must be at least 2 characters';
    if (fullName.trim().length > 100) return 'Full name must be less than 100 characters';
    return null;
  }, []);

  // Real-time validation
  const validateForm = useCallback((): ValidationErrors => {
    const { data } = formState;
    const errors: ValidationErrors = {};

    const fullNameError = validateFullName(data.fullName);
    if (fullNameError) errors.fullName = fullNameError;

    const emailError = validateEmail(data.email);
    if (emailError) errors.email = emailError;

    const phoneError = validatePhone(data.phone);
    if (phoneError) errors.phone = phoneError;

    const passwordError = validatePassword(data.password);
    if (passwordError) errors.password = passwordError;

    if (!data.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (data.password !== data.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return errors;
  }, [formState.data, validateEmail, validatePassword, validatePhone, validateFullName]);

  // Safe input handlers with error clearing
  const handleInputChange = useCallback((field: keyof SignupFormData, value: string) => {
    setFormState(prev => ({
      ...prev,
      data: { ...prev.data, [field]: value },
      errors: { ...prev.errors, [field]: undefined, general: undefined },
    }));
  }, []);

  const handleGenderSelect = useCallback((gender: string) => {
    handleInputChange('gender', gender);
    setFormState(prev => ({ ...prev, showGenderModal: false }));
  }, [handleInputChange]);

  // Comprehensive signup handler with error recovery
  const handleSignup = useCallback(async () => {
    console.log('🚀 handleSignup function called!');
    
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
      const sanitizedPhone = (() => {
        const trimmed = data.phone.trim();
        if (trimmed.startsWith('+')) {
          return `+${trimmed.substring(1).replace(/[^\d]/g, '')}`;
        }
        return trimmed.replace(/[^\d]/g, '');
      })();

      const registrationData = {
        email: data.email.toLowerCase().trim(),
        password: data.password,
        full_name: data.fullName.trim(),
        phone: sanitizedPhone,
        gender: data.gender || undefined,
      };

      // Debug logging for development
      if (__DEV__) {
        const { password, ...safeData } = registrationData;
        console.log('📝 SignupScreen Register Debug:', {
          ...safeData,
          passwordLength: password?.length || 0,
          originalPhone: data.phone,
          sanitizedPhone: sanitizedPhone,
          validationPassed: Object.keys(validateForm()).length === 0
        });
      }

      // Attempt registration
      const result = await register(registrationData);

      // Debug result
      if (__DEV__) {
        console.log('📝 SignupScreen Register Result:', {
          success: result.success,
          message: result.message,
          hasData: !!(result as any).data
        });
      }

      if (result.success) {
        // Clear form for security
        setFormState(prev => ({
          ...prev,
          data: {
            fullName: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
            gender: '',
          },
        }));

        Alert.alert(
          'Registration Successful!',
          result.message || 'Your account has been created successfully. Please login to continue.',
          [
            {
              text: 'Go to Login',
              onPress: () => navigation.navigate('Login'),
            },
          ]
        );
      } else {
        // Handle registration failure
        const errorMessage = result.message || 'Registration failed. Please try again.';
        setFormState(prev => ({
          ...prev,
          errors: { general: errorMessage },
        }));
        Alert.alert('Registration Failed', errorMessage);
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      const errorMessage = error?.message || 'Network error. Please check your connection and try again.';
      setFormState(prev => ({
        ...prev,
        errors: { general: errorMessage },
      }));
      Alert.alert('Registration Failed', errorMessage);
    } finally {
      setFormState(prev => ({ ...prev, isLoading: false }));
    }
  }, [formState, validateForm, register, navigation]);

  // Memoized computed values
  const hasErrors = useMemo(() => Object.keys(formState.errors).length > 0, [formState.errors]);
  const isFormValid = useMemo(() => {
    const errors = validateForm();
    const valid = Object.keys(errors).length === 0;
    
    // Debug form validation
    if (__DEV__) {
      console.log('🔍 Form validation check:', { 
        valid, 
        errorCount: Object.keys(errors).length, 
        errors: errors 
      });
    }
    
    return valid;
  }, [validateForm]);

  const canSubmit = useMemo(() => {
    const result = isFormValid && !formState.isLoading;
    
    // Debug button state
    if (__DEV__) {
      console.log('🔘 Button state check:', { 
        canSubmit: result, 
        isFormValid, 
        isLoading: formState.isLoading,
        formData: {
          email: formState.data.email,
          fullName: formState.data.fullName,
          phone: formState.data.phone,
          password: formState.data.password ? 'present' : 'missing',
          confirmPassword: formState.data.confirmPassword ? 'present' : 'missing'
        }
      });
    }
    
    return result;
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
          <Text style={styles.title}>Join Citizen Safety</Text>
          <Text style={styles.subtitle}>Create your account to stay protected</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.welcomeText}>Create Account</Text>
          
          <TextInput
            style={[
              styles.input,
              formState.errors.fullName && styles.inputError
            ]}
            placeholder="Full Name"
            placeholderTextColor={colors.gray}
            value={formState.data.fullName}
            onChangeText={(value) => handleInputChange('fullName', value)}
            autoCapitalize="words"
            editable={!formState.isLoading}
          />
          {formState.errors.fullName && (
            <Text style={styles.errorText}>{formState.errors.fullName}</Text>
          )}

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
              formState.errors.phone && styles.inputError
            ]}
            placeholder="Phone Number (e.g., +1234567890)"
            placeholderTextColor={colors.gray}
            value={formState.data.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            keyboardType="phone-pad"
            editable={!formState.isLoading}
          />
          {formState.errors.phone && (
            <Text style={styles.errorText}>{formState.errors.phone}</Text>
          )}

          <TouchableOpacity
            style={styles.genderSelector}
            onPress={() => setFormState(prev => ({ ...prev, showGenderModal: true }))}
            disabled={formState.isLoading}>
            <Text style={[styles.genderText, !formState.data.gender && styles.placeholderText]}>
              {formState.data.gender || 'Select Gender (Optional)'}
            </Text>
            <Text style={styles.genderArrow}>▼</Text>
          </TouchableOpacity>

          <TextInput
            style={[
              styles.input,
              formState.errors.password && styles.inputError
            ]}
            placeholder="Password (8+ chars, A-Z, a-z, 0-9)"
            placeholderTextColor={colors.gray}
            value={formState.data.password}
            onChangeText={(value) => handleInputChange('password', value)}
            secureTextEntry
            editable={!formState.isLoading}
          />
          {formState.errors.password && (
            <Text style={styles.errorText}>{formState.errors.password}</Text>
          )}

          <TextInput
            style={[
              styles.input,
              formState.errors.confirmPassword && styles.inputError
            ]}
            placeholder="Confirm Password"
            placeholderTextColor={colors.gray}
            value={formState.data.confirmPassword}
            onChangeText={(value) => handleInputChange('confirmPassword', value)}
            secureTextEntry
            editable={!formState.isLoading}
          />
          {formState.errors.confirmPassword && (
            <Text style={styles.errorText}>{formState.errors.confirmPassword}</Text>
          )}

          {formState.errors.general && (
            <Text style={styles.errorText}>{formState.errors.general}</Text>
          )}

          <TouchableOpacity
            style={[
              styles.signupButton,
              (!canSubmit || formState.isLoading) && styles.disabledButton
            ]}
            onPress={() => {
              console.log('🔘 Signup button pressed!', { canSubmit, isLoading: formState.isLoading });
              // Temporarily force the function to run even if disabled for debugging
              handleSignup();
            }}>
            {formState.isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.white} />
                <Text style={styles.signupButtonText}>Creating Account...</Text>
              </View>
            ) : (
              <Text style={styles.signupButtonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Login')}
              disabled={formState.isLoading}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Gender Selection Modal */}
        <Modal
          visible={formState.showGenderModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setFormState(prev => ({ ...prev, showGenderModal: false }))}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Select Gender</Text>
              
              {genderOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={styles.genderOption}
                  onPress={() => handleGenderSelect(option)}>
                  <Text style={styles.genderOptionText}>{option}</Text>
                </TouchableOpacity>
              ))}
              
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setFormState(prev => ({ ...prev, showGenderModal: false }))}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
    paddingBottom: DIMENSIONS.paddingVertical + 40, // Extra bottom padding for long form
    minHeight: DIMENSIONS.minContentHeight,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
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
    padding: 24,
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
  signupButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  disabledButton: {
    opacity: 0.6,
  },
  signupButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginText: {
    color: colors.gray,
    fontSize: 16,
  },
  loginLink: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  genderSelector: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    backgroundColor: colors.inputBackground,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  genderText: {
    fontSize: 16,
    color: colors.text,
  },
  placeholderText: {
    color: colors.gray,
  },
  genderArrow: {
    fontSize: 12,
    color: colors.gray,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  genderOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  genderOptionText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
  },
  cancelButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: colors.gray,
    fontWeight: '600',
  },
  // New styles for enhanced error handling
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

export default SignupScreen;