import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlaceholderScreen } from '../components/ui/PlaceholderScreen';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" options={{ title: 'Login' }}>
        {() => <PlaceholderScreen title="Login Screen" />}
      </Stack.Screen>

      <Stack.Screen name="Register" options={{ title: 'Register' }}>
        {() => <PlaceholderScreen title="Register Screen" />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
