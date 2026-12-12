import { NavigationContainer } from '@react-navigation/native';
import { useState } from 'react';
import { SplashScreen } from '../screens/SplashScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

type Props = {
  isAuthenticated: boolean;
};

type EntryMode = 'splash' | 'auth' | 'guest';

export function RootNavigator({ isAuthenticated }: Props) {
  const [entryMode, setEntryMode] = useState<EntryMode>('splash');

  if (!isAuthenticated && entryMode === 'splash') {
    return (
      <SplashScreen
        onGetStarted={() => setEntryMode('auth')}
        onExploreAsGuest={() => setEntryMode('guest')}
      />
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated || entryMode === 'guest' ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
