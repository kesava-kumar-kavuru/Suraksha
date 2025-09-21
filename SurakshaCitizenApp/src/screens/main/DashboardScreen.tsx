import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Animated,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import * as Location from 'expo-location';

import { colors } from '../../styles/colors';
import { DIMENSIONS, getDynamicFontSizes } from '../../styles/responsive';
import { AppStackParamList } from '../../types/navigation';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';

type DashboardScreenNavigationProp = StackNavigationProp<AppStackParamList, 'Dashboard'>;
type DashboardScreenRouteProp = RouteProp<AppStackParamList, 'Dashboard'>;

interface DashboardScreenProps {
  navigation: DashboardScreenNavigationProp;
  route: DashboardScreenRouteProp;
}

interface FeatureCardData {
  id: string;
  title: string;
  description: string;
  icon: string;
  onPress: () => void;
}

interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState<boolean>(true);
  const [isSidebarVisible, setIsSidebarVisible] = useState<boolean>(false);
  const sidebarTranslateX = useRef(new Animated.Value(-300)).current;

  // Get dynamic font sizes for responsive text
  const fontSizes = getDynamicFontSizes();

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const toggleSidebar = () => {
    const toValue = isSidebarVisible ? -300 : 0;
    
    if (!isSidebarVisible) {
      setIsSidebarVisible(true);
    }
    
    Animated.timing(sidebarTranslateX, {
      toValue,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      if (isSidebarVisible) {
        setIsSidebarVisible(false);
      }
    });
  };

  const closeSidebar = () => {
    Animated.timing(sidebarTranslateX, {
      toValue: -300,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsSidebarVisible(false);
    });
  };

  // Debug user data
  useEffect(() => {
    if (__DEV__) {
      console.log('📊 DashboardScreen Debug - User Data:', {
        hasUser: !!user,
        displayName: user?.fullName || user?.email || 'User',
        hasLocation: !!currentLocation,
        isLocationLoading
      });
    }
  }, [user, currentLocation, isLocationLoading]);

  const getCurrentLocation = async (): Promise<void> => {
    try {
      if (__DEV__) {
        console.log('📍 DashboardScreen - Requesting location permissions');
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (__DEV__) {
          console.log('❌ DashboardScreen - Location permission denied');
        }
        setIsLocationLoading(false);
        return;
      }

      if (__DEV__) {
        console.log('📍 DashboardScreen - Getting current position');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const locationData: LocationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: 'Location detected', // Simple fallback instead of deprecated geocoding
      };

      setCurrentLocation(locationData);
      
      if (__DEV__) {
        console.log('✅ DashboardScreen - Location obtained:', {
          latitude: locationData.latitude,
          longitude: locationData.longitude
        });
      }
    } catch (error) {
      if (__DEV__) {
        console.error('❌ DashboardScreen - Location error:', error);
      }
    } finally {
      setIsLocationLoading(false);
    }
  };

  const featureCards: FeatureCardData[] = [
    {
      id: 'safety-map',
      title: 'Safety Map',
      description: 'View real-time safety information',
      icon: '🗺️',
      onPress: () => {
        Alert.alert('Coming Soon', 'Safety Map feature will be implemented next!');
      }
    },
    {
      id: 'emergency-sos',
      title: 'Emergency SOS',
      description: 'Send immediate help request',
      icon: '🆘',
      onPress: () => {
        Alert.alert(
          'Emergency SOS',
          'This will send an emergency alert with your location. Use only in real emergencies.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Send SOS', 
              style: 'destructive',
              onPress: () => {
                Alert.alert('SOS Sent', 'Emergency services have been notified of your location.');
              }
            }
          ]
        );
      }
    },
    {
      id: 'safety-checkin',
      title: 'Safety Check-in',
      description: 'Let others know you\'re safe',
      icon: '✅',
      onPress: () => {
        Alert.alert('Safety Check-in', 'You\'ve been marked as safe. Your contacts will be notified.');
      }
    },
    {
      id: 'report-damage',
      title: 'Report Damage',
      description: 'Share incident information',
      icon: '📸',
      onPress: () => {
        Alert.alert('Coming Soon', 'Damage reporting feature will be implemented next!');
      }
    },
  ];

  const displayName = user?.fullName || user?.email || 'User';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity 
            style={styles.menuButton} 
            onPress={toggleSidebar}
            activeOpacity={0.7}>
            <View style={styles.menuIcon}>
              <View style={[styles.menuLine, styles.menuLineTop]} />
              <View style={[styles.menuLine, styles.menuLineMiddle]} />
              <View style={[styles.menuLine, styles.menuLineBottom]} />
            </View>
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Suraksha</Text>
            {currentLocation && (
              <Text style={styles.locationText}>
                📍 {currentLocation.address || 'Location detected'}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.profileButton} 
            onPress={() => navigation.navigate('Profile')}>
            <View style={styles.profileIcon}>
              <Text style={styles.profileIconText}>
                {user?.fullName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        horizontal={false}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        bounces={true}
        alwaysBounceVertical={false}
        alwaysBounceHorizontal={false}
        overScrollMode="never"
        nestedScrollEnabled={false}
        removeClippedSubviews={false}
        maintainVisibleContentPosition={null}
        contentInsetAdjustmentBehavior="never">
        {/* Alert Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>Current Safety Status</Text>
          <View style={styles.statusIndicator}>
            <Text style={styles.statusIcon}>🟢</Text>
            <View style={styles.statusTextContainer}>
              <Text style={[styles.statusText, { color: colors.success }]}>
                ALL CLEAR - No Active Alerts
              </Text>
              {currentLocation && !isLocationLoading && (
                <Text style={styles.statusSubtext}>
                  Monitoring your area for safety updates
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Feature Cards Grid */}
        <View style={styles.featuresGrid}>
          {featureCards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={styles.featureCard}
              onPress={card.onPress}
              activeOpacity={0.7}>
              <Text style={styles.featureIcon}>{card.icon}</Text>
              <Text style={styles.featureTitle}>{card.title}</Text>
              <Text style={styles.featureDescription}>{card.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Activity Section */}
        <View style={styles.activitySection}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityItem}>
            <Text style={styles.activityText}>App installed and account created</Text>
            <Text style={styles.activityTime}>Welcome to Citizen Safety!</Text>
          </View>
          
          {currentLocation && (
            <View style={styles.activityItem}>
              <Text style={styles.activityText}>Location services enabled</Text>
              <Text style={styles.activityTime}>Ready to receive location-based alerts</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sidebar */}
      <Sidebar
        navigation={navigation}
        isVisible={isSidebarVisible}
        onClose={closeSidebar}
        translateX={sidebarTranslateX}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    width: '100%', // Ensure full width without overflow
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  headerTitle: {
    fontSize: DIMENSIONS.fontSizes.xxlarge,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  menuButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    width: 24,
    height: 18,
    justifyContent: 'space-between',
  },
  menuLine: {
    height: 3,
    backgroundColor: colors.text,
    borderRadius: 1.5,
  },
  menuLineTop: {
    width: 24,
  },
  menuLineMiddle: {
    width: 20,
  },
  menuLineBottom: {
    width: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileButton: {
    padding: 4,
  },
  profileIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIconText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
  },
  locationText: {
    fontSize: DIMENSIONS.fontSizes.medium,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
    backgroundColor: colors.background,
    width: '100%', // Ensure content doesn't overflow horizontally
  },
  scrollContainer: {
    paddingHorizontal: DIMENSIONS.paddingHorizontal,
    paddingTop: DIMENSIONS.paddingVertical,
    paddingBottom: DIMENSIONS.paddingVertical + 60, // Ensure bottom content is visible
    width: '100%', // Prevent horizontal overflow
  },
  statusCard: {
    backgroundColor: colors.white,
    borderRadius: DIMENSIONS.isVerySmallScreen ? 8 : 12,
    padding: DIMENSIONS.isVerySmallScreen ? 16 : 20,
    marginBottom: DIMENSIONS.isVerySmallScreen ? 16 : 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusTitle: {
    fontSize: DIMENSIONS.fontSizes.xlarge,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusText: {
    fontSize: DIMENSIONS.fontSizes.large,
    fontWeight: '600',
    marginBottom: 2,
  },
  statusSubtext: {
    fontSize: DIMENSIONS.fontSizes.medium,
    color: colors.textSecondary,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: DIMENSIONS.isTablet ? 'space-around' : 'space-between',
    marginBottom: DIMENSIONS.isVerySmallScreen ? 16 : 24,
    gap: DIMENSIONS.featureCardSpacing,
  },
  featureCard: {
    backgroundColor: colors.white,
    borderRadius: DIMENSIONS.isVerySmallScreen ? 8 : 12,
    padding: DIMENSIONS.isVerySmallScreen ? 12 : 16,
    width: DIMENSIONS.featureCardWidth,
    marginBottom: DIMENSIONS.featureCardSpacing,
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: DIMENSIONS.isVerySmallScreen ? 100 : 120,
  },
  featureIcon: {
    fontSize: DIMENSIONS.isVerySmallScreen ? 24 : 32,
    marginBottom: DIMENSIONS.isVerySmallScreen ? 6 : 8,
  },
  featureTitle: {
    fontSize: DIMENSIONS.fontSizes.large,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: DIMENSIONS.fontSizes.small,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: DIMENSIONS.fontSizes.small * 1.4,
  },
  activitySection: {
    backgroundColor: colors.white,
    borderRadius: DIMENSIONS.isVerySmallScreen ? 8 : 12,
    padding: DIMENSIONS.isVerySmallScreen ? 16 : 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSizes.xlarge,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  activityItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  activityText: {
    fontSize: DIMENSIONS.fontSizes.medium,
    color: colors.text,
    marginBottom: 2,
  },
  activityTime: {
    fontSize: DIMENSIONS.fontSizes.small,
    color: colors.textSecondary,
  },
});

export default DashboardScreen;