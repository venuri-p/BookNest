import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlaceholderScreen } from '../components/ui/PlaceholderScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" options={{ title: 'Discover Books' }}>
        {() => <PlaceholderScreen title="Home Screen" />}
      </Stack.Screen>

      <Stack.Screen
        name="BookDetails"
        options={{ title: 'Book Details' }}>
        {() => <PlaceholderScreen title="Book Details Screen" />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
