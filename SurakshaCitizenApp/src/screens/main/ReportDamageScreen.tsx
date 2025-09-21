import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { colors } from '../../styles/colors';
import { AppStackParamList } from '../../types/navigation';

type ReportDamageScreenNavigationProp = StackNavigationProp<AppStackParamList, 'ReportDamage'>;
type ReportDamageScreenRouteProp = RouteProp<AppStackParamList, 'ReportDamage'>;

interface ReportDamageScreenProps {
  navigation: ReportDamageScreenNavigationProp;
  route: ReportDamageScreenRouteProp;
}

const ReportDamageScreen: React.FC<ReportDamageScreenProps> = ({ navigation }) => {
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
        <Text style={styles.headerTitle}>Report Damage</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View style={styles.placeholderContainer}>
          <Text style={styles.placeholderIcon}>📸</Text>
          <Text style={styles.placeholderTitle}>Report Damage</Text>
          <Text style={styles.placeholderText}>
            Damage reporting feature will be implemented here.{'\n\n'}
            Features will include:{'\n'}
            • Photo capture and upload{'\n'}
            • Location tagging{'\n'}
            • Damage categorization{'\n'}
            • Real-time submission{'\n'}
            • Status tracking
          </Text>
          
          <TouchableOpacity 
            style={styles.comingSoonButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.comingSoonButtonText}>Coming Soon</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 40,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  placeholderIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  placeholderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  comingSoonButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  comingSoonButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ReportDamageScreen;