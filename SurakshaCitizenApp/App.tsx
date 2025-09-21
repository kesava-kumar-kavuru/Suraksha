import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';

import AuthNavigator from './src/navigation/AuthNavigator';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/styles/colors';
import { User } from './src/types/navigation';
import { ApiService } from './src/services/ApiService';
import { AuthService } from './src/services/AuthService';
import { AuthProvider, useAuth } from './src/context/AuthContext';

// Configure notifications for emergency alerts
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const AppContent: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [permissionsRequested, setPermissionsRequested] = useState<boolean>(false);

  useEffect(() => {
    if (!permissionsRequested) {
      requestPermissions();
      setPermissionsRequested(true);
    }
  }, [permissionsRequested]);

  const requestPermissions = async (): Promise<void> => {
    try {
      // Request location permission (critical for safety features)
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      if (locationStatus !== 'granted') {
        console.warn('Location permission not granted - some safety features may not work');
      }

      // Request notification permission (essential for emergency alerts)
      const { status: notificationStatus } = await Notifications.requestPermissionsAsync();
      if (notificationStatus !== 'granted') {
        console.warn('Notification permission not granted - emergency alerts may not work');
      }

    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" backgroundColor={colors.primary} />
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      {isAuthenticated ? (
        <AppNavigator />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
});

export default App;