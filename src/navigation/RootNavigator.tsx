import { NavigationContainer } from '@react-navigation/native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAppSelector } from '../app/hooks';
import { SplashScreen } from '../screens/SplashScreen';
import { colors } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

type EntryMode = 'splash' | 'auth' | 'guest';

export function RootNavigator() {
  const status = useAppSelector((state) => state.auth.status);
  const [entryMode, setEntryMode] = useState<EntryMode>('splash');

  if (status === 'checking') {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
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
        <MainTabNavigator />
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
});
