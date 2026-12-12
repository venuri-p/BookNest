import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useState } from 'react';
import { useColorScheme } from 'react-native';
import { LoginScreen } from '../features/auth/screens/LoginScreens';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

type AuthNavigatorProps = {
  onBackToSplash?: () => void;
};

export function AuthNavigator({ onBackToSplash }: AuthNavigatorProps) {
  const systemScheme = useColorScheme();
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>(
    systemScheme === 'dark' ? 'dark' : 'light',
  );

  const toggleTheme = () => setColorScheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login">
        {({ navigation }) => (
          <LoginScreen
            onNavigateToRegister={() => navigation.navigate('Register')}
            onBack={onBackToSplash}
            colorScheme={colorScheme}
            onToggleTheme={toggleTheme}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Register">
        {({ navigation }) => (
          <RegisterScreen
            onNavigateToLogin={() => navigation.navigate('Login')}
            onBack={() => navigation.goBack()}
            colorScheme={colorScheme}
            onToggleTheme={toggleTheme}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
