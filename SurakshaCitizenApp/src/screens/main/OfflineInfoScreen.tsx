import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { colors } from '../../styles/colors';
import { DIMENSIONS, getDynamicFontSizes } from '../../styles/responsive';
import { AppStackParamList } from '../../types/navigation';

type OfflineInfoScreenNavigationProp = StackNavigationProp<AppStackParamList, 'OfflineInfo'>;
type OfflineInfoScreenRouteProp = RouteProp<AppStackParamList, 'OfflineInfo'>;

interface OfflineInfoScreenProps {
  navigation: OfflineInfoScreenNavigationProp;
  route: OfflineInfoScreenRouteProp;
}

const OfflineInfoScreen: React.FC<OfflineInfoScreenProps> = ({ navigation }) => {
  // Get dynamic font sizes for responsive text
  const fontSizes = getDynamicFontSizes();
  
  const offlineInfoSections = [
    {
      title: 'Emergency Contacts',
      icon: '🚨',
      content: [
        'Police: 100',
        'Fire: 101',
        'Ambulance: 108',
        'Disaster Management: 1078',
        'Women Helpline: 1091',
      ],
    },
    {
      title: 'Safety Guidelines',
      icon: '🛡️',
      content: [
        'Stay calm during emergencies',
        'Keep emergency kit ready',
        'Know your evacuation routes',
        'Share location with trusted contacts',
        'Follow official announcements',
      ],
    },
    {
      title: 'Offline Features',
      icon: '📱',
      content: [
        'Emergency contacts are always accessible',
        'Basic safety guidelines available offline',
        'Emergency SOS works without internet',
        'Location data cached for quick access',
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Offline Information</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        horizontal={false}
        bounces={true}
        alwaysBounceVertical={false}
        alwaysBounceHorizontal={false}
        scrollEventThrottle={16}
        overScrollMode="never"
        removeClippedSubviews={false}>
        
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>📱 Access Critical Information Offline</Text>
          <Text style={styles.introText}>
            This information is available even when you don't have internet connection. 
            Keep this handy for emergency situations.
          </Text>
        </View>

        {offlineInfoSections.map((section, index) => (
          <View key={index} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>{section.icon}</Text>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            
            <View style={styles.sectionContent}>
              {section.content.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.contentItem}>
                  <Text style={styles.contentBullet}>•</Text>
                  <Text style={styles.contentText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.footerSection}>
          <Text style={styles.footerText}>
            💡 Tip: Screenshots of this information can be helpful during emergencies when your phone's battery is low.
          </Text>
        </View>
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  backButtonText: {
    fontSize: 24,
    color: colors.primary,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    width: '100%', // Ensure content doesn't overflow horizontally
  },
  scrollContainer: {
    paddingHorizontal: DIMENSIONS.paddingHorizontal,
    paddingTop: DIMENSIONS.paddingVertical,
    paddingBottom: DIMENSIONS.paddingVertical + 60, // Ensure bottom content is visible
    width: '100%', // Prevent horizontal overflow
  },
  introSection: {
    backgroundColor: colors.primary + '10',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  introTitle: {
    fontSize: DIMENSIONS.fontSizes.xlarge,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  introText: {
    fontSize: DIMENSIONS.fontSizes.medium,
    color: colors.textSecondary,
    lineHeight: DIMENSIONS.fontSizes.medium * 1.4,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: DIMENSIONS.isVerySmallScreen ? 8 : 12,
    padding: DIMENSIONS.isVerySmallScreen ? 16 : 20,
    marginBottom: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSizes.xlarge,
    fontWeight: '600',
    color: colors.text,
  },
  sectionContent: {
    marginLeft: 36,
  },
  contentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  contentBullet: {
    fontSize: 16,
    color: colors.primary,
    marginRight: 8,
    marginTop: 2,
  },
  contentText: {
    fontSize: DIMENSIONS.fontSizes.medium,
    color: colors.text,
    flex: 1,
    lineHeight: DIMENSIONS.fontSizes.medium * 1.4,
  },
  footerSection: {
    backgroundColor: colors.warning + '15',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  footerText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    fontStyle: 'italic',
  },
});

export default OfflineInfoScreen;