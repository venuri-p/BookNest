import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { store } from './src/app/store';
import { AuthBootstrap } from './src/features/auth/AuthBootstrap';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AuthBootstrap>
          <RootNavigator />
        </AuthBootstrap>
      </SafeAreaProvider>
    </Provider>
  );
}
