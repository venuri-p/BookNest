import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { authColors, spacing, type AuthColorTheme } from '../../../theme';

type AuthInputProps = TextInputProps & {
  label: string;
  error?: string;
  isPassword?: boolean;
  theme?: AuthColorTheme;
};

export function AuthInput({
  label,
  error,
  isPassword = false,
  theme = authColors.light,
  secureTextEntry,
  ...props
}: AuthInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const shouldHideText = isPassword ? !isPasswordVisible : secureTextEntry;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.label }]}>{label}</Text>

      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: error ? theme.error : theme.inputBorder,
            backgroundColor: theme.inputBg,
          },
        ]}
      >
        <TextInput
          {...props}
          secureTextEntry={shouldHideText}
          accessibilityLabel={label}
          placeholderTextColor={theme.placeholder}
          style={[styles.input, { color: theme.inputText }]}
        />

        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            hitSlop={8}
            style={styles.eyeButton}
          >
            <Feather
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={18}
              color={theme.mutedText}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={[styles.error, { color: theme.error }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: spacing.sm + 2,
  },
  eyeButton: {
    marginLeft: spacing.sm,
    padding: spacing.xs,
  },
  error: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
});
