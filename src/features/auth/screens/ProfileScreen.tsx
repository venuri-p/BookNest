import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { authColors, spacing, typography } from '../../../theme';
import { authApi } from '../api/authApi';
import { setUnauthenticated } from '../authSlice';
import { clearSession } from '../storage/authStorage';

type ProfileScreenProps = {
  onNavigateToHome?: () => void;
  onNavigateToFavourites?: () => void;
  onLoggedOut: () => void;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

export function ProfileScreen({
  onNavigateToHome,
  onNavigateToFavourites,
  onLoggedOut,
}: ProfileScreenProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const systemScheme = useColorScheme();
  const mode: 'light' | 'dark' = systemScheme === 'dark' ? 'dark' : 'light';
  const theme = authColors[mode];
  const isDarkMode = mode === 'dark';

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const displayName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Guest Reader';
  const handle = user ? `@${user.username}` : 'Browsing as guest';
  const initial = (user?.firstName?.[0] || user?.username?.[0] || 'R').toUpperCase();

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      await clearSession();
      dispatch(authApi.util.resetApiState());
      dispatch(setUnauthenticated());
      onLoggedOut();
    } catch {
      setLogoutError('Could not clear your session. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      {/* Top Header */}
      <View style={[styles.header, { borderBottomColor: theme.headerBorder }]}>
        <View style={styles.headerLeft}>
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

        <View
          style={[
            styles.avatarSmall,
            {
              backgroundColor: theme.iconButtonBg,
              borderColor: theme.iconColor,
            },
          ]}
        >
          <Text style={[styles.avatarSmallText, { color: theme.heading }]}>{initial}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.eyebrowRow}>
          <View style={[styles.eyebrowDash, { backgroundColor: theme.eyebrow }]} />
          <Text style={[styles.eyebrowText, { color: theme.eyebrow }]}>YOUR READING ROOM</Text>
        </View>

        <Text style={[styles.heading, { color: theme.heading }]}>Profile</Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Settle in and make yourself at home.
        </Text>

        {/* User Info Card */}
        <View
          style={[
            styles.card,
            styles.userCard,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            },
          ]}
        >
          <View
            style={[styles.avatarLarge, { backgroundColor: isDarkMode ? '#283B32' : '#E7ECE6' }]}
          >
            <Text style={[styles.avatarLargeText, { color: theme.heading }]}>{initial}</Text>
          </View>

          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: theme.heading }]}>{displayName}</Text>
            <Text style={[styles.userHandle, { color: theme.mutedText }]}>{handle}</Text>
            {user?.email ? (
              <Text style={[styles.userEmail, { color: theme.footnote }]}>{user.email}</Text>
            ) : null}
          </View>
        </View>

        {/* Navigation Links Card */}
        <View
          style={[
            styles.card,
            styles.menuCard,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            },
          ]}
        >
          <Pressable
            testID="profile-home-row"
            accessibilityRole="button"
            onPress={onNavigateToHome}
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
          >
            <View
              style={[styles.menuIconBox, { backgroundColor: isDarkMode ? '#283B32' : '#EEF2EC' }]}
            >
              <Feather name="compass" size={18} color={theme.heading} />
            </View>
            <View style={styles.menuTextGroup}>
              <Text style={[styles.menuTitle, { color: theme.heading }]}>Discover Books</Text>
              <Text style={[styles.menuSubtitle, { color: theme.mutedText }]}>
                Browse your reading feed
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={theme.mutedText} />
          </Pressable>

          <View style={[styles.menuDivider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="profile-favourites-row"
            accessibilityRole="button"
            onPress={onNavigateToFavourites}
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
          >
            <View
              style={[styles.menuIconBox, { backgroundColor: isDarkMode ? '#283B32' : '#EEF2EC' }]}
            >
              <Feather name="bookmark" size={18} color={theme.heading} />
            </View>
            <View style={styles.menuTextGroup}>
              <Text style={[styles.menuTitle, { color: theme.heading }]}>Favourites</Text>
              <Text style={[styles.menuSubtitle, { color: theme.mutedText }]}>
                View your saved books
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={theme.mutedText} />
          </Pressable>
        </View>

        {logoutError ? (
          <View style={[styles.errorBanner, { backgroundColor: theme.errorBg }]}>
            <Text style={[styles.errorBannerText, { color: theme.error }]}>{logoutError}</Text>
          </View>
        ) : null}

        {/* Log out Button Card */}
        <Pressable
          testID="profile-logout-button"
          accessibilityRole="button"
          onPress={handleLogout}
          disabled={isLoggingOut}
          style={({ pressed }) => [
            styles.card,
            styles.logoutButton,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            },
            pressed && styles.pressed,
            isLoggingOut && styles.disabled,
          ]}
        >
          <Feather name="log-out" size={18} color={theme.error} />
          <Text style={[styles.logoutText, { color: theme.error }]}>
            {isLoggingOut ? 'Logging out...' : 'Log out'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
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
  avatarSmall: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmallText: {
    fontFamily: SERIF_FONT,
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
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
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontSize: typography.caption,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  avatarLarge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarLargeText: {
    fontFamily: SERIF_FONT,
    fontSize: 24,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: SERIF_FONT,
    fontSize: 21,
    fontWeight: '700',
  },
  userHandle: {
    marginTop: 2,
    fontSize: typography.caption,
  },
  userEmail: {
    marginTop: 2,
    fontSize: typography.small,
  },
  menuCard: {
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
  },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  menuTextGroup: {
    flex: 1,
  },
  menuTitle: {
    fontSize: typography.body - 1,
    fontWeight: '600',
  },
  menuSubtitle: {
    marginTop: 2,
    fontSize: typography.small + 1,
  },
  menuDivider: {
    height: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    gap: spacing.sm,
  },
  logoutText: {
    fontSize: typography.body - 1,
    fontWeight: '600',
  },
  errorBanner: {
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.5,
  },
});
