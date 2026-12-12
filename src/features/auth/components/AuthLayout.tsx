import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography, type AuthColorTheme } from '../../../theme';

type AuthLayoutProps = {
  theme: AuthColorTheme;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onBack?: () => void;
  eyebrow: string;
  heading: string;
  subtitle: string;
  children: ReactNode;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

/**
 * Shared Chapterly header, dark-green story banner, and scrollable card layout for auth screens.
 */
export function AuthLayout({
  theme,
  isDarkMode,
  onToggleTheme,
  onBack,
  eyebrow,
  heading,
  subtitle,
  children,
}: AuthLayoutProps) {
  const { width: screenWidth } = useWindowDimensions();
  const cardMaxWidth = Math.min(screenWidth - spacing.md * 2, 420);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      {/* Top Navigation Bar */}
      <View style={[styles.header, { borderBottomColor: theme.headerBorder }]}>
        <View style={styles.headerLeft}>
          {onBack ? (
            <Pressable
              testID="auth-back-button"
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack}
              hitSlop={10}
              style={styles.backButton}
            >
              <Feather name="arrow-left" size={20} color={theme.iconColor} />
            </Pressable>
          ) : null}

          <View style={[styles.brandBadge, { backgroundColor: theme.brandBadgeBg }]}>
            <Feather name="book-open" size={18} color={theme.brandBadgeIcon} />
          </View>

          <View>
            <Text style={[styles.brandTitle, { color: theme.brandTitle }]}>Chapterly</Text>
            <Text style={[styles.brandSubtitle, { color: theme.brandSubtitle }]}>
              Discover. Save. Read.
            </Text>
          </View>
        </View>

        <Pressable
          testID="auth-theme-toggle"
          accessibilityRole="button"
          accessibilityLabel={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          onPress={onToggleTheme}
          style={[
            styles.themeToggle,
            {
              backgroundColor: theme.iconButtonBg,
              borderColor: theme.iconButtonBorder,
            },
          ]}
        >
          <Feather name={isDarkMode ? 'sun' : 'moon'} size={18} color={theme.iconColor} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.card,
              {
                maxWidth: cardMaxWidth,
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              },
              !isDarkMode && styles.cardShadow,
            ]}
          >
            {/* Dark Forest-Green Banner */}
            <View style={[styles.banner, { backgroundColor: theme.bannerBg }]}>
              <View style={styles.bannerArt}>
                <View style={styles.bannerSparkles}>
                  <Text style={[styles.sparkleSmall, { color: theme.bannerAccent }]}>+</Text>
                  <Text style={[styles.sparkleMain, { color: theme.bannerAccent }]}>✦</Text>
                  <Text style={[styles.sparkleSmall, { color: theme.bannerAccent }]}>+</Text>
                </View>
                <Feather name="book-open" size={32} color={theme.bannerAccent} />
              </View>

              <Text style={[styles.bannerText, { color: theme.bannerText }]}>
                {'Every good\nstory starts\nsomewhere.'}
              </Text>
            </View>

            {/* Card Body */}
            <View style={styles.cardBody}>
              <View style={styles.eyebrowRow}>
                <View style={[styles.eyebrowDash, { backgroundColor: theme.eyebrow }]} />
                <Text style={[styles.eyebrowText, { color: theme.eyebrow }]}>{eyebrow}</Text>
              </View>

              <Text style={[styles.heading, { color: theme.heading }]}>{heading}</Text>
              <Text style={[styles.subtitle, { color: theme.subtitle }]}>{subtitle}</Text>

              {children}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: spacing.sm + 2,
    padding: spacing.xs,
  },
  brandBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  brandTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 22,
  },
  brandSubtitle: {
    fontSize: 11,
    lineHeight: 14,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardShadow: {
    shadowColor: '#18221C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  bannerArt: {
    width: 68,
    height: 62,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerSparkles: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: -2,
  },
  sparkleSmall: {
    fontSize: 10,
    fontWeight: '600',
  },
  sparkleMain: {
    fontSize: 12,
  },
  bannerText: {
    fontFamily: SERIF_FONT,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '600',
  },
  cardBody: {
    padding: spacing.lg,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  eyebrowDash: {
    width: 18,
    height: 1.5,
    marginRight: spacing.sm,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  heading: {
    fontFamily: SERIF_FONT,
    fontSize: 32,
    lineHeight: 37,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: spacing.xs + 2,
    marginBottom: spacing.lg,
    fontSize: typography.caption,
    lineHeight: 20,
  },
});
