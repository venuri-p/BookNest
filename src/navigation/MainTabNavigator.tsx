import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { ProfileScreen } from '../features/auth/screens/ProfileScreen';
import { FavouriteScreen } from '../features/favourites/screens/FavouriteScreen';
import { colors } from '../theme';
import { HomeNavigator } from './HomeNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type MainTabNavigatorProps = {
  onLoggedOut?: () => void;
};

const TAB_ICONS: Record<keyof MainTabParamList, 'home' | 'bookmark' | 'user'> = {
  HomeTab: 'home',
  Favourites: 'bookmark',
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
      <Tab.Screen name="Favourites" options={{ title: 'My Library' }}>
        {({ navigation }) => (
          <FavouriteScreen
            onSelectBook={(bookId) =>
              navigation.navigate('HomeTab', { screen: 'BookDetails', params: { bookId } })
            }
            onExploreBooks={() => navigation.navigate('HomeTab')}
          />
        )}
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
