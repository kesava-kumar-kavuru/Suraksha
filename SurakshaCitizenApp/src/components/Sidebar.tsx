import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors } from '../styles/colors';
import { AppStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SIDEBAR_WIDTH = SCREEN_WIDTH * 0.75;

interface SidebarProps {
  navigation: StackNavigationProp<AppStackParamList>;
  isVisible: boolean;
  onClose: () => void;
  translateX: Animated.Value;
}

interface SidebarItem {
  id: string;
  title: string;
  icon: string;
  route?: keyof AppStackParamList;
  onPress?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  navigation, 
  isVisible, 
  onClose, 
  translateX 
}) => {
  const { user, logout } = useAuth();

  const handleNavigation = (route: keyof AppStackParamList) => {
    onClose();
    navigation.navigate(route);
  };

  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const sidebarItems: SidebarItem[] = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: '🏠',
      route: 'Dashboard',
    },
    {
      id: 'safety-map',
      title: 'Safety Map',
      icon: '🗺️',
      route: 'SafetyMap',
    },
    {
      id: 'damage-report',
      title: 'Damage Report',
      icon: '📸',
      route: 'ReportDamage',
    },
    {
      id: 'offline-info',
      title: 'Offline Info',
      icon: '📱',
      route: 'OfflineInfo',
    },
  ];

  if (!isVisible) return null;

  return (
    <>
      {/* Overlay */}
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      />
      
      {/* Sidebar */}
      <Animated.View
        style={[
          styles.sidebar,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        <SafeAreaView style={styles.sidebarContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={onClose}
                activeOpacity={0.7}
                accessibilityLabel="Close sidebar"
                accessibilityRole="button">
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.userInfo}>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {user?.fullName?.charAt(0)?.toUpperCase() || 
                   user?.email?.charAt(0)?.toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.userDetails}>
                <Text style={styles.userName}>
                  {user?.fullName || user?.email || 'User'}
                </Text>
                <Text style={styles.userEmail}>
                  {user?.email || 'user@example.com'}
                </Text>
              </View>
            </View>
          </View>

          {/* Navigation Items */}
          <View style={styles.navigationSection}>
            {sidebarItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.navigationItem}
                onPress={() => {
                  if (item.route) {
                    handleNavigation(item.route);
                  } else if (item.onPress) {
                    item.onPress();
                  }
                }}
                activeOpacity={0.7}
                accessibilityLabel={`Navigate to ${item.title}`}
                accessibilityRole="button"
              >
                <Text style={styles.navigationIcon}>{item.icon}</Text>
                <Text style={styles.navigationText}>{item.title}</Text>
                <Text style={styles.navigationArrow}>→</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.footerItem}
              onPress={() => {
                onClose();
                navigation.navigate('Profile');
              }}
              activeOpacity={0.7}
              accessibilityLabel="Open Settings"
              accessibilityRole="button"
            >
              <Text style={styles.footerIcon}>⚙️</Text>
              <Text style={styles.footerText}>Settings</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.footerItem}
              onPress={handleLogout}
              activeOpacity={0.7}
              accessibilityLabel="Logout from account"
              accessibilityRole="button"
            >
              <Text style={styles.footerIcon}>🚪</Text>
              <Text style={styles.footerText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 998,
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: colors.white,
    zIndex: 999,
    shadowColor: colors.shadow,
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  sidebarContent: {
    flex: 1,
  },
  header: {
    backgroundColor: colors.primary,
    padding: 20,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 16,
    marginTop: -8,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  closeButtonText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userAvatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.8,
  },
  navigationSection: {
    flex: 1,
    paddingTop: 16,
  },
  navigationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  navigationIcon: {
    fontSize: 20,
    marginRight: 16,
    width: 24,
    textAlign: 'center',
  },
  navigationText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  navigationArrow: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
    paddingBottom: 20,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  footerIcon: {
    fontSize: 18,
    marginRight: 16,
    width: 24,
    textAlign: 'center',
  },
  footerText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});

export default Sidebar;