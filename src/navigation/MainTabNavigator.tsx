import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { ProfileScreen } from '../features/auth/screens/ProfileScreen';
import { SearchScreen } from '../features/books/screens/SearchScreen';
import { FavouriteScreen } from '../features/favourites/screens/FavouriteScreen';
import { useAppTheme } from '../theme';
import { HomeNavigator } from './HomeNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type MainTabNavigatorProps = {
  onLoggedOut?: () => void;
};

const TAB_ICONS: Record<keyof MainTabParamList, 'home' | 'bookmark' | 'search' | 'user'> = {
  HomeTab: 'home',
  Favourites: 'bookmark',
  Search: 'search',
  Profile: 'user',
};

export function MainTabNavigator({ onLoggedOut = () => {} }: MainTabNavigatorProps) {
  const { theme } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopColor: theme.tabBarBorder,
        },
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
      <Tab.Screen name="Search" options={{ title: 'Search' }}>
        {({ navigation }) => (
          <SearchScreen
            onSelectBook={(bookId) =>
              navigation.navigate('HomeTab', { screen: 'BookDetails', params: { bookId } })
            }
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
