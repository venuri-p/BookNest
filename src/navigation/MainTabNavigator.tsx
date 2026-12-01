import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Feather from '@expo/vector-icons/Feather';

import { HomeNavigator } from './HomeNavigator';
import { PlaceholderScreen } from '../components/ui/PlaceholderScreen';
import { colors } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarIcon: ({ color, size }) => (
          <Feather
            name={route.name === 'HomeTab' ? 'home' : 'heart'}
            size={size}
            color={color}
          />
        ),
      })}>
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{ title: 'Home' }}
      />
      <Tab.Screen name="Favourites" options={{ title: 'Favourites' }}>
        {() => <PlaceholderScreen title="Favourites Screen" />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
