import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { TopographicBackground } from '../../../components/ui/TopographicBackground';
import { spacing, typography, useAppTheme } from '../../../theme';
import { toggleAutoCacheOffline } from '../../books/booksSlice';
import { useConnectivity } from '../../offline/useConnectivity';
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
  const { theme, isDark, toggleTheme } = useAppTheme();
  const { isOffline } = useConnectivity();

  const user = useAppSelector((state) => state.auth.user);
  const favouritesCount = useAppSelector((state) => state.favourites?.items?.length ?? 0);
  const readingProgress = useAppSelector((state) => state.books?.readingProgress ?? {});
  const downloadedCount = useAppSelector((state) => state.books?.downloadedIds?.length ?? 0);
  const autoCacheOffline = useAppSelector((state) => state.books?.autoCacheOffline ?? true);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const readingEntries = Object.values(readingProgress);
  const readingCount = readingEntries.filter((e) => e.status === 'reading').length;
  const completedCount = readingEntries.filter((e) => e.status === 'completed').length;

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
      <StatusBar style="light" />
      <TopographicBackground />

      {/* Green Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.accent }]}>YOUR READING ROOM</Text>
            <Text style={[styles.heading, { color: theme.headerText }]}>Profile</Text>
          </View>

          <View style={[styles.avatarSmall, { backgroundColor: theme.accent }]}>
            <Text style={[styles.avatarSmallText, { color: theme.accentText }]}>{initial}</Text>
          </View>
        </View>
        <Text style={[styles.subtitle, { color: theme.headerSubtext }]}>
          Settle in and customize your Chapterly experience.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* User Info Card */}
        <View
          style={[
            styles.card,
            styles.userCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={[styles.avatarLarge, { backgroundColor: theme.surfaceWarm }]}>
            <Text style={[styles.avatarLargeText, { color: theme.accent }]}>{initial}</Text>
          </View>

          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: theme.text }]}>{displayName}</Text>
            <Text style={[styles.userHandle, { color: theme.textSecondary }]}>{handle}</Text>
            {user?.email ? (
              <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{user.email}</Text>
            ) : null}
          </View>
        </View>

        {/* Reading Statistics Card */}
        <View
          style={[
            styles.card,
            styles.statsCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardSectionTitle, { color: theme.text }]}>Reading Statistics</Text>
          <View style={styles.statsGrid}>
            {[
              { label: 'Saved', value: favouritesCount },
              { label: 'Reading', value: readingCount },
              { label: 'Completed', value: completedCount },
              { label: 'Offline', value: downloadedCount },
            ].map((stat) => (
              <View
                key={stat.label}
                style={[styles.statBox, { backgroundColor: theme.surfaceWarm }]}
              >
                <Text style={[styles.statValue, { color: theme.accent }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Theme & Offline Preferences Card */}
        <View
          style={[
            styles.card,
            styles.menuCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.surfaceWarm }]}>
              <Feather name={isDark ? 'moon' : 'sun'} size={18} color={theme.accent} />
            </View>
            <View style={styles.menuTextGroup}>
              <Text style={[styles.menuTitle, { color: theme.text }]}>Dark Mode</Text>
              <Text style={[styles.menuSubtitle, { color: theme.textSecondary }]}>
                {isDark ? 'Forest night palette active' : 'Warm cream palette active'}
              </Text>
            </View>
            <Switch
              testID="profile-theme-switch"
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.accent }}
              thumbColor={theme.surface}
            />
          </View>

          <View style={[styles.menuDivider, { backgroundColor: theme.border }]} />

          <View style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.surfaceWarm }]}>
              <Feather
                name={isOffline ? 'wifi-off' : 'download-cloud'}
                size={18}
                color={theme.primary}
              />
            </View>
            <View style={styles.menuTextGroup}>
              <Text style={[styles.menuTitle, { color: theme.text }]}>Auto-cache Opened Books</Text>
              <Text style={[styles.menuSubtitle, { color: theme.textSecondary }]}>
                {isOffline ? 'Currently offline (cached mode)' : 'Synced for offline reading'}
              </Text>
            </View>
            <Switch
              testID="profile-offline-switch"
              value={autoCacheOffline}
              onValueChange={() => {
                dispatch(toggleAutoCacheOffline());
              }}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={theme.surface}
            />
          </View>
        </View>

        {/* Navigation Links Card */}
        <View
          style={[
            styles.card,
            styles.menuCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Pressable
            testID="profile-home-row"
            accessibilityRole="button"
            onPress={onNavigateToHome}
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
          >
            <View style={[styles.menuIconBox, { backgroundColor: theme.surfaceMuted }]}>
              <Feather name="compass" size={18} color={theme.primary} />
            </View>
            <View style={styles.menuTextGroup}>
              <Text style={[styles.menuTitle, { color: theme.text }]}>Discover Books</Text>
              <Text style={[styles.menuSubtitle, { color: theme.textSecondary }]}>
                Browse your reading feed
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={theme.textSecondary} />
          </Pressable>

          <View style={[styles.menuDivider, { backgroundColor: theme.border }]} />

          <Pressable
            testID="profile-favourites-row"
            accessibilityRole="button"
            onPress={onNavigateToFavourites}
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
          >
            <View style={[styles.menuIconBox, { backgroundColor: theme.surfaceMuted }]}>
              <Feather name="bookmark" size={18} color={theme.primary} />
            </View>
            <View style={styles.menuTextGroup}>
              <Text style={[styles.menuTitle, { color: theme.text }]}>My Library</Text>
              <Text style={[styles.menuSubtitle, { color: theme.textSecondary }]}>
                View saved, reading & offline books
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={theme.textSecondary} />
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
            { backgroundColor: theme.surface, borderColor: theme.border },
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  heading: {
    fontFamily: SERIF_FONT,
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    fontSize: typography.caption,
  },
  avatarSmall: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmallText: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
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
  statsCard: {
    padding: spacing.lg,
  },
  cardSectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '600',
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
    paddingRight: spacing.sm,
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
