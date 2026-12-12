import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadingRoomArch } from '../components/splash/ReadingRoomArch';
import { AppButton } from '../components/ui/AppButton';
import { spacing, splashColors, typography } from '../theme';

export type SplashScreenProps = {
  onGetStarted: () => void;
  onExploreAsGuest: () => void;
  colorSchemeOverride?: 'light' | 'dark';
};

/**
 * Chapterly welcome / splash screen supporting light and dark color schemes.
 */
export function SplashScreen({
  onGetStarted,
  onExploreAsGuest,
  colorSchemeOverride,
}: SplashScreenProps) {
  const systemScheme = useColorScheme();
  const mode: 'light' | 'dark' =
    colorSchemeOverride ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const theme = splashColors[mode];
  const isLightMode = mode === 'light';

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isCompactHeight = screenHeight < 700;
  const contentMaxWidth = Math.min(screenWidth - spacing.xl * 2, 380);
  const archWidth = Math.min(Math.round(screenWidth * 0.56), isCompactHeight ? 185 : 220);
  const titleFontSize = isCompactHeight ? 42 : 48;

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      <StatusBar style={isLightMode ? 'dark' : 'light'} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, { maxWidth: contentMaxWidth }]}>
          <View style={isCompactHeight ? styles.archWrapperCompact : styles.archWrapper}>
            <ReadingRoomArch width={archWidth} theme={theme} isLightMode={isLightMode} />
          </View>

          <Text
            style={[
              styles.title,
              {
                color: theme.title,
                fontSize: titleFontSize,
              },
            ]}
          >
            Chapterly
          </Text>

          <Text style={[styles.tagline, { color: theme.tagline }]}>DISCOVER. SAVE. READ.</Text>

          <Text style={[styles.description, { color: theme.description }]}>
            A quiet corner to find your next great read.
          </Text>

          <View style={isCompactHeight ? styles.actionsCompact : styles.actions}>
            <AppButton
              testID="splash-get-started-button"
              title="Get started"
              onPress={onGetStarted}
              style={[
                styles.buttonBase,
                {
                  backgroundColor: theme.primaryButtonBg,
                },
              ]}
              textStyle={[styles.primaryButtonText, { color: theme.primaryButtonText }]}
              rightIcon={<Feather name="arrow-right" size={18} color={theme.primaryButtonText} />}
            />

            <AppButton
              testID="splash-guest-button"
              title="Explore as a guest"
              onPress={onExploreAsGuest}
              style={[
                styles.buttonBase,
                styles.secondaryButton,
                {
                  backgroundColor: theme.secondaryButtonBg,
                  borderColor: theme.secondaryButtonBorder,
                },
              ]}
              textStyle={[styles.secondaryButtonText, { color: theme.secondaryButtonText }]}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  container: {
    width: '100%',
    alignItems: 'center',
  },
  archWrapper: {
    marginBottom: spacing.xl,
  },
  archWrapperCompact: {
    marginBottom: spacing.lg,
  },
  title: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontWeight: '700',
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  tagline: {
    marginTop: spacing.sm,
    fontSize: typography.small - 1,
    fontWeight: '700',
    letterSpacing: 2.4,
    textAlign: 'center',
  },
  description: {
    marginTop: spacing.md,
    fontSize: typography.body - 1,
    lineHeight: 22,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    marginTop: spacing.xl + spacing.sm,
    gap: spacing.sm + 4,
  },
  actionsCompact: {
    width: '100%',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  buttonBase: {
    width: '100%',
    minHeight: 54,
    borderRadius: 14,
  },
  primaryButtonText: {
    fontSize: typography.body,
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: typography.body,
    fontWeight: '600',
  },
});
