import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BookDetailsScreen } from '../features/books/screens/BookDetailsScreen';
import { HomeScreen } from '../features/books/screens/HomeScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home">
        {({ navigation }) => (
          <HomeScreen onSelectBook={(bookId) => navigation.navigate('BookDetails', { bookId })} />
        )}
      </Stack.Screen>

      <Stack.Screen name="BookDetails">
        {({ navigation, route }) => (
          <BookDetailsScreen bookId={route.params.bookId} onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
