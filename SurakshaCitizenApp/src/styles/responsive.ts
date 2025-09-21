import { Dimensions, Platform } from 'react-native';

// Get screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Define breakpoints for responsive design
export const BREAKPOINTS = {
  mobile: 480,
  tablet: 768,
  desktop: 1024,
} as const;

// Check device type
export const isTablet = () => SCREEN_WIDTH >= BREAKPOINTS.tablet;
export const isMobile = () => SCREEN_WIDTH < BREAKPOINTS.tablet;
export const isSmallScreen = () => SCREEN_HEIGHT < 700;
export const isLargeScreen = () => SCREEN_HEIGHT > 900;
export const isVerySmallScreen = () => SCREEN_WIDTH < 360 || SCREEN_HEIGHT < 640;

// Dynamic layout calculations
export const getFeatureCardWidth = () => {
  if (SCREEN_WIDTH >= BREAKPOINTS.tablet) {
    return '23%'; // 4 columns on tablets
  } else if (SCREEN_WIDTH >= 400) {
    return '48%'; // 2 columns on larger phones
  } else {
    return '100%'; // 1 column on very small phones
  }
};

export const getFeatureCardSpacing = () => {
  if (SCREEN_WIDTH >= BREAKPOINTS.tablet) {
    return 8; // Smaller spacing on tablets
  } else if (SCREEN_WIDTH >= 400) {
    return 12; // Medium spacing on regular phones
  } else {
    return 16; // Larger spacing on small phones
  }
};

export const getDynamicPadding = () => {
  if (isVerySmallScreen()) {
    return { horizontal: 12, vertical: 16 };
  } else if (SCREEN_WIDTH >= BREAKPOINTS.tablet) {
    return { horizontal: 32, vertical: 24 };
  } else {
    return { horizontal: 20, vertical: 20 };
  }
};

export const getDynamicFontSizes = () => {
  const baseScale = SCREEN_WIDTH / 375; // iPhone X as baseline
  const scale = Math.min(Math.max(baseScale, 0.85), 1.3); // Limit scaling
  
  return {
    small: Math.round(12 * scale),
    medium: Math.round(14 * scale),
    large: Math.round(16 * scale),
    xlarge: Math.round(18 * scale),
    xxlarge: Math.round(24 * scale),
    title: Math.round(28 * scale),
  };
};

// Responsive dimensions
export const DIMENSIONS = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  isSmallScreen: isSmallScreen(),
  isLargeScreen: isLargeScreen(),
  isVerySmallScreen: isVerySmallScreen(),
  isTablet: isTablet(),
  isMobile: isMobile(),
  
  // Dynamic spacing for different screen sizes
  paddingHorizontal: getDynamicPadding().horizontal,
  paddingVertical: getDynamicPadding().vertical,
  
  // Feature card dimensions
  featureCardWidth: getFeatureCardWidth(),
  featureCardSpacing: getFeatureCardSpacing(),
  
  // Font sizes
  fontSizes: getDynamicFontSizes(),
  
  // Header heights
  headerHeight: Platform.OS === 'ios' ? (isSmallScreen() ? 80 : 88) : 60,
  
  // Minimum content height (accounting for safe areas)
  minContentHeight: SCREEN_HEIGHT - (Platform.OS === 'ios' ? 140 : 100),
} as const;

// Responsive font scaling
export const scaleFontSize = (size: number): number => {
  const baseWidth = 375; // iPhone X width as baseline
  const scale = SCREEN_WIDTH / baseWidth;
  const newSize = size * scale;
  
  // Limit scaling to reasonable bounds
  return Math.max(12, Math.min(newSize, size * 1.2));
};

// Responsive spacing
export const scaleSpacing = (spacing: number): number => {
  const scale = Math.min(SCREEN_WIDTH / 375, 1.2);
  return spacing * scale;
};

// Common responsive styles
export const getResponsiveStyles = () => ({
  container: {
    flex: 1,
    minHeight: DIMENSIONS.minContentHeight,
  },
  
  scrollContainer: {
    paddingHorizontal: DIMENSIONS.paddingHorizontal,
    paddingTop: DIMENSIONS.paddingVertical,
    paddingBottom: DIMENSIONS.paddingVertical + 20,
    minHeight: DIMENSIONS.minContentHeight,
  },
  
  authScrollContainer: {
    flexGrow: 1,
    paddingHorizontal: DIMENSIONS.paddingHorizontal,
    paddingTop: DIMENSIONS.paddingVertical,
    paddingBottom: DIMENSIONS.paddingVertical,
    minHeight: DIMENSIONS.minContentHeight,
  },
  
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  header: {
    paddingHorizontal: DIMENSIONS.paddingHorizontal,
    paddingVertical: 16,
    minHeight: DIMENSIONS.headerHeight,
  },
});

export default {
  DIMENSIONS,
  BREAKPOINTS,
  scaleFontSize,
  scaleSpacing,
  getResponsiveStyles,
  isTablet,
  isMobile,
  isSmallScreen,
  isLargeScreen,
  isVerySmallScreen,
  getFeatureCardWidth,
  getFeatureCardSpacing,
  getDynamicPadding,
  getDynamicFontSizes,
};