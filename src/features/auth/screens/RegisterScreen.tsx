import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, type FieldPath } from 'react-hook-form';
import { StyleSheet, Text, View, type TextInputProps } from 'react-native';

import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { FormScreen } from '../../../components/FormScreen';
import { TextField } from '../../../components/TextField';
import type { AuthScreenProps } from '../../../navigation/types';
import { colors, spacing, typography } from '../../../theme/tokens';
import { useRegisterMutation } from '../authApi';
import { registerSchema, type RegisterForm } from '../schemas';

interface FieldConfig {
  name: FieldPath<RegisterForm>;
  label: string;
  icon: 'user' | 'mail' | 'at-sign' | 'lock';
  secret?: boolean;
  input?: TextInputProps;
  helper?: string;
}

const FIELDS: FieldConfig[] = [
  { name: 'firstName', label: 'First name', icon: 'user', input: { autoComplete: 'given-name', textContentType: 'givenName' } },
  { name: 'lastName', label: 'Last name', icon: 'user', input: { autoComplete: 'family-name', textContentType: 'familyName' } },
  {
    name: 'email',
    label: 'Email',
    icon: 'mail',
    input: { autoCapitalize: 'none', keyboardType: 'email-address', autoComplete: 'email', textContentType: 'emailAddress' },
  },
  {
    name: 'username',
    label: 'Username',
    icon: 'at-sign',
    input: { autoCapitalize: 'none', autoCorrect: false, autoComplete: 'username-new', textContentType: 'username' },
  },
  {
    name: 'password',
    label: 'Password',
    icon: 'lock',
    secret: true,
    helper: 'At least 8 characters, with a letter and a number.',
    input: { autoCapitalize: 'none', autoComplete: 'new-password', textContentType: 'newPassword' },
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    icon: 'lock',
    secret: true,
    input: { autoCapitalize: 'none', autoComplete: 'new-password', textContentType: 'newPassword' },
  },
];

export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const [register, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { firstName: '', lastName: '', email: '', username: '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _confirm, ...payload }) => {
    setServerError(null);
    try {
      const created = await register(payload).unwrap();
      navigation.navigate('Login', { registeredUsername: created.username });
    } catch {
      setServerError('We could not create your account right now. Please try again.');
    }
  });

  return (
    <FormScreen>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Create account
        </Text>
        <Text style={styles.subtitle}>It takes less than a minute.</Text>
      </View>
      {serverError ? <Banner tone="danger" message={serverError} /> : null}

      {FIELDS.map((f) => (
        <Controller
          key={f.name}
          control={control}
          name={f.name}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label={f.label}
              icon={f.icon}
              secret={f.secret}
              helper={f.helper}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors[f.name]?.message}
              {...f.input}
            />
          )}
        />
      ))}

      <Button label="Create account" icon="user-plus" onPress={() => onSubmit()} loading={isLoading} />
      <Button label="I already have an account" variant="ghost" onPress={() => navigation.goBack()} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xxs, marginBottom: spacing.xs },
  title: { ...typography.display, color: colors.ink },
  subtitle: { ...typography.body, color: colors.textMuted },
});
