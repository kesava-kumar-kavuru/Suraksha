import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { AppStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';

import DashboardScreen from '../screens/main/DashboardScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import OfflineInfoScreen from '../screens/main/OfflineInfoScreen';
import SafetyMapScreen from '../screens/main/SafetyMapScreen';
import ReportDamageScreen from '../screens/main/ReportDamageScreen';

const Stack = createStackNavigator<AppStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}>
      <Stack.Screen name="Dashboard">
        {(props) => (
          <DashboardScreen {...props} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Profile">
        {(props) => (
          <ProfileScreen {...props} />
        )}
      </Stack.Screen>
      <Stack.Screen name="OfflineInfo">
        {(props) => (
          <OfflineInfoScreen {...props} />
        )}
      </Stack.Screen>
      <Stack.Screen name="SafetyMap">
        {(props) => (
          <SafetyMapScreen {...props} />
        )}
      </Stack.Screen>
      <Stack.Screen name="ReportDamage">
        {(props) => (
          <ReportDamageScreen {...props} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

export default AppNavigator;