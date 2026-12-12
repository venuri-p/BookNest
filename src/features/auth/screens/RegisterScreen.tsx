import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { AppButton } from '../../../components/ui/AppButton';
import { authColors, spacing, typography } from '../../../theme';
import { useRegisterMutation } from '../api/authApi';
import { AuthInput } from '../components/AuthInput';
import { AuthLayout } from '../components/AuthLayout';
import { isLocalUsernameTaken, saveRegisteredUser } from '../storage/authStorage';
import {
  getAuthErrorMessage,
  registerSchema,
  type RegisterFormValues,
} from '../validation/authSchemas';

type RegisterScreenProps = {
  onNavigateToLogin: () => void;
  onBack?: () => void;
  colorScheme?: 'light' | 'dark';
  onToggleTheme?: () => void;
};

export function RegisterScreen({
  onNavigateToLogin,
  onBack,
  colorScheme,
  onToggleTheme,
}: RegisterScreenProps) {
  const systemScheme = useColorScheme();
  const [localScheme, setLocalScheme] = useState<'light' | 'dark'>(
    systemScheme === 'dark' ? 'dark' : 'light',
  );
  const mode = colorScheme ?? localScheme;
  const theme = authColors[mode];
  const isDarkMode = mode === 'dark';

  const handleToggleTheme =
    onToggleTheme ?? (() => setLocalScheme((prev) => (prev === 'dark' ? 'light' : 'dark')));

  const [registerUser, { isLoading }] = useRegisterMutation();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setAuthError(null);
    const nameParts = values.name.trim().split(/\s+/);
    const firstName = nameParts[0] ?? values.name.trim();
    const lastName = nameParts.slice(1).join(' ') || firstName;

    try {
      if (await isLocalUsernameTaken(values.username)) {
        setAuthError('That username is already registered.');
        return;
      }

      const response = await registerUser({
        firstName,
        lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      }).unwrap();

      await saveRegisteredUser({
        id: response.id,
        firstName,
        lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      });

      Alert.alert(
        'Account Created',
        'Your account has been saved locally. You can now log in with your username and password.',
        [{ text: 'Go to Log in', onPress: onNavigateToLogin }],
      );
    } catch (error) {
      setAuthError(getAuthErrorMessage(error, 'Could not create account. Please try again.'));
    }
  }

  return (
    <AuthLayout
      theme={theme}
      isDarkMode={isDarkMode}
      onToggleTheme={handleToggleTheme}
      onBack={onBack}
      eyebrow="JOIN CHAPTERLY"
      heading={'Start your reading\njourney.'}
      subtitle="Make a little room for your next favourite."
    >
      {authError ? (
        <View style={[styles.errorBanner, { backgroundColor: theme.errorBg }]}>
          <Text style={[styles.errorBannerText, { color: theme.error }]}>{authError}</Text>
        </View>
      ) : null}

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthInput
            label="Name"
            placeholder="Your name"
            autoCapitalize="words"
            returnKeyType="next"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
            theme={theme}
          />
        )}
      />

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthInput
            label="Username"
            placeholder="Pick a username"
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
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthInput
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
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
            placeholder="At least 6 characters"
            isPassword
            autoCapitalize="none"
            returnKeyType="next"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            theme={theme}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthInput
            label="Confirm password"
            placeholder="Repeat your password"
            secureTextEntry
            autoCapitalize="none"
            returnKeyType="done"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            onSubmitEditing={() => {
              void handleSubmit(onSubmit)();
            }}
            error={errors.confirmPassword?.message}
            theme={theme}
          />
        )}
      />

      <AppButton
        testID="register-submit-button"
        title={isLoading ? 'Creating account...' : 'Create account'}
        onPress={handleSubmit(onSubmit)}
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
        <Text style={[styles.mutedText, { color: theme.mutedText }]}>Already a reader? </Text>
        <Pressable
          testID="register-to-login-link"
          accessibilityRole="button"
          onPress={onNavigateToLogin}
          hitSlop={8}
        >
          <Text style={[styles.linkText, { color: theme.linkText }]}>Log in</Text>
        </Pressable>
      </View>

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
  footnote: {
    marginTop: spacing.lg,
    fontSize: typography.small,
    textAlign: 'center',
  },
});
