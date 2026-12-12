import { NavigationContainer } from '@react-navigation/native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { AppButton } from '../components/ui/AppButton';
import { retrySessionCheck, setUnauthenticated } from '../features/auth/authSlice';
import { SplashScreen } from '../screens/SplashScreen';
import { authColors, colors, spacing, typography, useAppTheme } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

type EntryMode = 'splash' | 'auth' | 'guest';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { mode } = useAppTheme();
  const status = useAppSelector((state) => state.auth.status);
  const [entryMode, setEntryMode] = useState<EntryMode>('splash');

  if (status === 'checking') {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (status === 'offline') {
    const theme = authColors[mode];
    return (
      <View style={[styles.offlineContainer, { backgroundColor: theme.background }]}>
        <Text style={[styles.offlineTitle, { color: theme.heading }]}>Connection issue</Text>
        <Text style={[styles.offlineMessage, { color: theme.subtitle }]}>
          We could not verify your saved session. Check your internet connection and try again.
        </Text>
        <View style={styles.offlineActions}>
          <AppButton
            testID="offline-retry-button"
            title="Retry"
            onPress={() => dispatch(retrySessionCheck())}
            style={[styles.offlineButton, { backgroundColor: theme.primaryButtonBg }]}
            textStyle={{ color: theme.primaryButtonText }}
          />
          <AppButton
            testID="offline-continue-button"
            title="Continue without signing in"
            onPress={() => dispatch(setUnauthenticated())}
            style={[
              styles.offlineButton,
              styles.offlineSecondaryButton,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              },
            ]}
            textStyle={{ color: theme.linkText }}
          />
        </View>
      </View>
    );
  }

  if (status === 'unauthenticated' && entryMode === 'splash') {
    return (
      <SplashScreen
        onGetStarted={() => setEntryMode('auth')}
        onExploreAsGuest={() => setEntryMode('guest')}
      />
    );
  }

  return (
    <NavigationContainer>
      {status === 'authenticated' || entryMode === 'guest' ? (
        <MainTabNavigator onLoggedOut={() => setEntryMode('auth')} />
      ) : (
        <AuthNavigator onBackToSplash={() => setEntryMode('splash')} />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  offlineContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  offlineTitle: {
    fontSize: typography.title,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  offlineMessage: {
    fontSize: typography.caption,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  offlineActions: {
    width: '100%',
    maxWidth: 320,
    gap: spacing.sm + 4,
  },
  offlineButton: {
    width: '100%',
    minHeight: 50,
    borderRadius: 14,
  },
  offlineSecondaryButton: {
    borderWidth: 1,
  },
});
