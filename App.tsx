import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { hydrateStore, startPersistence } from './src/app/persistance';
import { store } from './src/app/store';
import { AuthBootstrap } from './src/features/auth/AuthBootstrap';
import { RootNavigator } from './src/navigation/RootNavigator';
import { colors, ThemeProvider } from './src/theme';

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function initialize() {
      await hydrateStore();

      if (!active) return;

      unsubscribe = startPersistence();
      setReady(true);
    }

    void initialize();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider>
        <SafeAreaProvider>
          {!ready ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <AuthBootstrap>
              <RootNavigator />
            </AuthBootstrap>
          )}
        </SafeAreaProvider>
      </ThemeProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
