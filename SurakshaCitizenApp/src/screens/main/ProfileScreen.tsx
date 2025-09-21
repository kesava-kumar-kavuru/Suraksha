import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { colors } from '../../styles/colors';
import { DIMENSIONS, getDynamicFontSizes } from '../../styles/responsive';
import { AppStackParamList } from '../../types/navigation';
import { useAuth } from '../../context/AuthContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type ProfileScreenNavigationProp = StackNavigationProp<AppStackParamList, 'Profile'>;
type ProfileScreenRouteProp = RouteProp<AppStackParamList, 'Profile'>;

interface ProfileScreenProps {
  navigation: ProfileScreenNavigationProp;
  route: ProfileScreenRouteProp;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, refreshUserData, isLoading, error } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Get dynamic font sizes for responsive text
  const fontSizes = getDynamicFontSizes();

  // Debug user data on component mount and updates
  useEffect(() => {
    if (__DEV__) {
      console.log('👤 ProfileScreen Debug - User Data:', {
        hasUser: !!user,
        userId: user?.id,
        email: user?.email,
        fullName: user?.fullName,
        phone: user?.phone,
        gender: user?.gender,
        isLoading,
        error
      });
    }
  }, [user, isLoading, error]);

  const handleRefreshProfile = useCallback(async () => {
    if (__DEV__) {
      console.log('🔄 ProfileScreen - Refreshing user data');
    }
    
    try {
      setIsRefreshing(true);
      await refreshUserData();
      
      if (__DEV__) {
        console.log('✅ ProfileScreen - User data refreshed successfully');
      }
    } catch (error: any) {
      if (__DEV__) {
        console.error('❌ ProfileScreen - Refresh failed:', error);
      }
      
      Alert.alert(
        'Refresh Failed',
        'Unable to refresh your profile data. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshUserData]);

  // Loading state
  if (isLoading && !user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error && !user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView 
          contentContainerStyle={styles.centerContainer}
          showsVerticalScrollIndicator={false}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Unable to load profile data</Text>
            <Text style={styles.errorSubtext}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={handleRefreshProfile}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // No user state
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView 
          contentContainerStyle={styles.centerContainer}
          showsVerticalScrollIndicator={false}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>No user data available</Text>
            <Text style={styles.errorSubtext}>Please try logging in again</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
              <Text style={styles.retryButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Get display values with proper fallbacks
  const displayName = user.fullName || 'User';
  const displayEmail = user.email;
  const displayPhone = user.phone || 'Not provided';
  const displayGender = user.gender || 'Not specified';
  const avatarLetter = user.fullName?.charAt(0)?.toUpperCase() || 
                      user.email?.charAt(0)?.toUpperCase() || 'U';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      {/* Clean Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>My Profile</Text>
          <Text style={styles.headerSubtitle}>Citizen Emergency Profile</Text>
        </View>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={handleRefreshProfile}
          disabled={isRefreshing}>
          <Text style={[styles.refreshIcon, isRefreshing && styles.refreshIconRotating]}>↻</Text>
        </TouchableOpacity>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefreshProfile}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }>
        
        {/* Profile Header Card */}
        <View style={styles.profileHeaderCard}>
          <View style={styles.profileInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{avatarLetter}</Text>
            </View>
            <View style={styles.profileDetails}>
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userEmail}>{displayEmail}</Text>
              <View style={styles.statusContainer}>
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>🛡 Verified Citizen</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Contact Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.card}>
            <View style={styles.infoItem}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>✉</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email Address</Text>
                <Text style={styles.infoValue}>{displayEmail}</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>📞</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone Number</Text>
                <Text style={styles.infoValue}>{displayPhone}</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>👤</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Gender</Text>
                <Text style={styles.infoValue}>{displayGender}</Text>
              </View>
            </View>
            
            <View style={[styles.infoItem, styles.lastInfoItem]}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>🆘</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Emergency Contact</Text>
                <Text style={styles.infoValue}>{displayPhone}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Account Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Details</Text>
          <View style={styles.card}>
            <View style={styles.infoItem}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>🆔</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Citizen ID</Text>
                <Text style={[styles.infoValue, styles.monoText]}>{user.id}</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>📅</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Registration Date</Text>
                <Text style={styles.infoValue}>Today</Text>
              </View>
            </View>
            
            <View style={[styles.infoItem, styles.lastInfoItem]}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>✅</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Verification Status</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>✓ Verified</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Support & Resources Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support & Resources</Text>
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => Alert.alert('Emergency Guidelines', 'Emergency guidelines will be shown here')}>
              <View style={styles.actionIcon}>
                <Text style={styles.actionIconText}>❓</Text>
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Emergency Guidelines</Text>
                <Text style={styles.actionSubtitle}>View disaster preparedness tips</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => Alert.alert('Emergency Contacts', 'Contact emergency services')}>
              <View style={styles.actionIcon}>
                <Text style={styles.actionIconText}>📞</Text>
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Emergency Contacts</Text>
                <Text style={styles.actionSubtitle}>Quick access to help</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => Alert.alert('Privacy Policy', 'Privacy policy information')}>
              <View style={styles.actionIcon}>
                <Text style={styles.actionIconText}>📄</Text>
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Privacy Policy</Text>
                <Text style={styles.actionSubtitle}>How we protect your data</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.lastActionButton]}
              onPress={() => Alert.alert('Security Settings', 'Security settings')}>
              <View style={styles.actionIcon}>
                <Text style={styles.actionIconText}>🔒</Text>
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Security Settings</Text>
                <Text style={styles.actionSubtitle}>Manage security preferences</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>DisasterGuard v2.1.0</Text>
          <Text style={styles.footerSubtext}>Last updated: March 2024</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centerContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: SCREEN_HEIGHT - 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 12,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  backButtonText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '400',
  },
  refreshButton: {
    padding: 8,
    borderRadius: 6,
  },
  refreshIcon: {
    fontSize: 18,
    color: '#64748b',
  },
  refreshIconRotating: {
    // Note: React Native doesn't support CSS animations, 
    // you might want to use a rotation animation library
  },
  errorContainer: {
    alignItems: 'center',
    padding: 20,
    maxWidth: '90%',
  },
  errorText: {
    fontSize: 18,
    color: colors.danger,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContainer: {
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 40,
  },
  profileHeaderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
  },
  profileDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
  },
  verifiedBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  verifiedText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
    paddingLeft: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  lastInfoItem: {
    borderBottomWidth: 0,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '400',
  },
  monoText: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  statusBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  lastActionButton: {
    borderBottomWidth: 0,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionIconText: {
    fontSize: 18,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '500',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  actionArrow: {
    fontSize: 16,
    color: '#94a3b8',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 11,
    color: '#94a3b8',
  },
});

export default ProfileScreen;