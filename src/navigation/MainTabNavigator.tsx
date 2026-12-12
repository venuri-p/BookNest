import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { PlaceholderScreen } from '../components/ui/PlaceholderScreen';
import { ProfileScreen } from '../features/auth/screens/ProfileScreen';
import { colors } from '../theme';
import { HomeNavigator } from './HomeNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type MainTabNavigatorProps = {
  onLoggedOut?: () => void;
};

const TAB_ICONS: Record<keyof MainTabParamList, 'home' | 'heart' | 'user'> = {
  HomeTab: 'home',
  Favourites: 'heart',
  Profile: 'user',
};

export function MainTabNavigator({ onLoggedOut = () => {} }: MainTabNavigatorProps) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarIcon: ({ color, size }) => (
          <Feather name={TAB_ICONS[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeNavigator} options={{ title: 'Home' }} />
      <Tab.Screen name="Favourites" options={{ title: 'Favourites' }}>
        {() => <PlaceholderScreen title="Favourites Screen" />}
      </Tab.Screen>
      <Tab.Screen name="Profile" options={{ title: 'Profile' }}>
        {({ navigation }) => (
          <ProfileScreen
            onNavigateToHome={() => navigation.navigate('HomeTab')}
            onNavigateToFavourites={() => navigation.navigate('Favourites')}
            onLoggedOut={onLoggedOut}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
