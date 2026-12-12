import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import { store } from '../src/app/store';
import { LoginScreen } from '../src/features/auth/screens/LoginScreens';
import { RegisterScreen } from '../src/features/auth/screens/RegisterScreen';
import { loginSchema, registerSchema } from '../src/features/auth/validation/authSchemas';
import { ThemeProvider } from '../src/theme';

const TEST_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

describe('Auth Screens', () => {
  test('LoginScreen renders expected copy and navigates to Register', async () => {
    const onNavigateToRegister = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <ThemeProvider>
            <SafeAreaProvider initialMetrics={TEST_METRICS}>
              <LoginScreen onNavigateToRegister={onNavigateToRegister} />
            </SafeAreaProvider>
          </ThemeProvider>
        </Provider>,
      );
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('HELLO, READER');
    expect(json).toContain('Welcome back.');
    expect(json).toContain('emilys');
    expect(json).toContain('emilyspass');
    expect(renderer.root.findAllByProps({ testID: 'demo-reader-button' })).toHaveLength(0);
    expect(renderer.root.findAllByProps({ testID: 'auth-theme-toggle' })).toHaveLength(0);

    const registerLink = renderer.root.findByProps({ testID: 'login-to-register-link' });
    await ReactTestRenderer.act(async () => {
      registerLink.props.onPress();
    });

    expect(onNavigateToRegister).toHaveBeenCalledTimes(1);
  });

  test('RegisterScreen renders expected copy and navigates to Login', async () => {
    const onNavigateToLogin = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <ThemeProvider>
            <SafeAreaProvider initialMetrics={TEST_METRICS}>
              <RegisterScreen onNavigateToLogin={onNavigateToLogin} />
            </SafeAreaProvider>
          </ThemeProvider>
        </Provider>,
      );
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('JOIN CHAPTERLY');
    expect(json).toContain('Start your reading');
    expect(json).toContain('Confirm password');

    const loginLink = renderer.root.findByProps({ testID: 'register-to-login-link' });
    await ReactTestRenderer.act(async () => {
      loginLink.props.onPress();
    });

    expect(onNavigateToLogin).toHaveBeenCalledTimes(1);
  });

  test('authSchemas validate login and registration confirmPassword', () => {
    expect(loginSchema.safeParse({ username: 'emilys', password: 'secret' }).success).toBe(true);
    expect(loginSchema.safeParse({ username: '', password: '' }).success).toBe(false);

    const mismatch = registerSchema.safeParse({
      name: 'Jane Doe',
      username: 'janedoe',
      email: 'jane@example.com',
      password: 'password123',
      confirmPassword: 'password456',
    });
    expect(mismatch.success).toBe(false);

    const valid = registerSchema.safeParse({
      name: 'Jane Doe',
      username: 'janedoe',
      email: 'jane@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(valid.success).toBe(true);
  });
});
