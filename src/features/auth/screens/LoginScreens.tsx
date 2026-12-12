import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useAppDispatch } from '../../../app/hooks';
import { AppButton } from '../../../components/ui/AppButton';
import { authColors, spacing, typography } from '../../../theme';
import { useLoginMutation } from '../api/authApi';
import { setCredentials } from '../authSlice';
import { AuthInput } from '../components/AuthInput';
import { AuthLayout } from '../components/AuthLayout';
import { createLocalSession, findRegisteredUser, saveSession } from '../storage/authStorage';
import { getAuthErrorMessage, loginSchema, type LoginFormValues } from '../validation/authSchemas';

type LoginScreenProps = {
  onNavigateToRegister: () => void;
  onBack?: () => void;
  colorScheme?: 'light' | 'dark';
  onToggleTheme?: () => void;
};

export function LoginScreen({
  onNavigateToRegister,
  onBack,
  colorScheme,
  onToggleTheme,
}: LoginScreenProps) {
  const dispatch = useAppDispatch();
  const systemScheme = useColorScheme();
  const [localScheme, setLocalScheme] = useState<'light' | 'dark'>(
    systemScheme === 'dark' ? 'dark' : 'light',
  );
  const mode = colorScheme ?? localScheme;
  const theme = authColors[mode];
  const isDarkMode = mode === 'dark';

  const handleToggleTheme =
    onToggleTheme ?? (() => setLocalScheme((prev) => (prev === 'dark' ? 'light' : 'dark')));

  const [login, { isLoading }] = useLoginMutation();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  async function submitCredentials(values: LoginFormValues) {
    setAuthError(null);
    try {
      const localUser = await findRegisteredUser(values.username, values.password);
      if (localUser) {
        await saveSession(createLocalSession(localUser.id));
        dispatch(setCredentials(localUser));
        return;
      }

      const response = await login(values).unwrap();
      await saveSession({
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
      });
      dispatch(
        setCredentials({
          id: response.id,
          username: response.username,
          email: response.email,
          firstName: response.firstName,
          lastName: response.lastName,
          image: response.image,
        }),
      );
    } catch (error) {
      setAuthError(getAuthErrorMessage(error, 'Invalid credentials. Please try again.'));
    }
  }

  async function handleDemoLogin() {
    await submitCredentials({
      username: 'emilys',
      password: 'emilyspass',
    });
  }

  return (
    <AuthLayout
      theme={theme}
      isDarkMode={isDarkMode}
      onToggleTheme={handleToggleTheme}
      onBack={onBack}
      eyebrow="HELLO, READER"
      heading="Welcome back."
      subtitle="Your next chapter is waiting for you."
    >
      {authError ? (
        <View style={[styles.errorBanner, { backgroundColor: theme.errorBg }]}>
          <Text style={[styles.errorBannerText, { color: theme.error }]}>{authError}</Text>
        </View>
      ) : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthInput
            label="Username"
            placeholder="Enter your username"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.username?.message}
            theme={theme}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthInput
            label="Password"
            placeholder="Your password"
            isPassword
            autoCapitalize="none"
            returnKeyType="done"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            onSubmitEditing={() => {
              void handleSubmit(submitCredentials)();
            }}
            error={errors.password?.message}
            theme={theme}
          />
        )}
      />

      <AppButton
        testID="login-submit-button"
        title={isLoading ? 'Logging in...' : 'Log in'}
        onPress={handleSubmit(submitCredentials)}
        disabled={isLoading}
        style={[styles.submitButton, { backgroundColor: theme.primaryButtonBg }]}
        textStyle={[styles.submitButtonText, { color: theme.primaryButtonText }]}
        rightIcon={
          isLoading ? (
            <ActivityIndicator size="small" color={theme.primaryButtonText} />
          ) : (
            <Feather name="arrow-right" size={18} color={theme.primaryButtonText} />
          )
        }
      />

      <View style={styles.switchRow}>
        <Text style={[styles.mutedText, { color: theme.mutedText }]}>New to Chapterly? </Text>
        <Pressable
          testID="login-to-register-link"
          accessibilityRole="button"
          onPress={onNavigateToRegister}
          hitSlop={8}
        >
          <Text style={[styles.linkText, { color: theme.linkText }]}>Create an account</Text>
        </Pressable>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.divider }]} />

      <Pressable
        testID="demo-reader-button"
        accessibilityRole="button"
        onPress={handleDemoLogin}
        disabled={isLoading}
        style={({ pressed }) => [styles.demoButton, pressed && styles.pressed]}
      >
        <Text style={[styles.demoText, { color: theme.demoText }]}>Continue as demo reader</Text>
      </Pressable>

      <Text style={[styles.footnote, { color: theme.footnote }]}>
        This is a prototype. Use sample credentials.
      </Text>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '500',
  },
  submitButton: {
    marginTop: spacing.xs,
    minHeight: 52,
    borderRadius: 14,
  },
  submitButtonText: {
    fontSize: typography.body,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  mutedText: {
    fontSize: typography.caption,
  },
  linkText: {
    fontSize: typography.caption,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: spacing.md + 2,
  },
  demoButton: {
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
  },
  pressed: {
    opacity: 0.7,
  },
  demoText: {
    fontSize: typography.caption,
    fontWeight: '600',
  },
  footnote: {
    marginTop: spacing.md,
    fontSize: typography.small,
    textAlign: 'center',
  },
});
