import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View, type TextInput } from 'react-native';

import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { FormScreen } from '../../../components/FormScreen';
import { TextField } from '../../../components/TextField';
import type { AuthScreenProps } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../store';
import { signIn } from '../../../store/session';
import { colors, radii, spacing, typography } from '../../../theme/tokens';
import { noticeCleared } from '../authSlice';
import { loginSchema, type LoginForm } from '../schemas';

type InputRef = ComponentRef<typeof TextInput>;

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const notice = useAppSelector((s) => s.auth.notice);
  const [serverError, setServerError] = useState<string | null>(null);
  const passwordRef = useRef<InputRef>(null);
  const registeredUsername = route.params?.registeredUsername;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { username: '', password: '' },
  });

  useEffect(() => {
    if (registeredUsername) setValue('username', registeredUsername);
  }, [registeredUsername, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    dispatch(noticeCleared());
    const result = await dispatch(signIn(values));
    if (signIn.rejected.match(result)) {
      setServerError(result.payload ?? 'Sign in failed. Please try again.');
    }
    // On success the root navigator swaps to the app automatically.
  });

  return (
    <FormScreen>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Feather name="activity" size={28} color={colors.textOnPrimary} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          Welcome back
        </Text>
        <Text style={styles.subtitle}>Sign in to follow the teams you love.</Text>
      </View>

      {registeredUsername ? (
        <Banner
          tone="success"
          message="Account created (DummyJSON simulates sign-ups). Sign in with a demo account below."
        />
      ) : null}
      {notice ? <Banner tone="info" message={notice} /> : null}
      {serverError ? <Banner tone="danger" message={serverError} /> : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Username"
            icon="user"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.username?.message}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            testID="login-username"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            ref={passwordRef}
            label="Password"
            icon="lock"
            secret
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => onSubmit()}
            testID="login-password"
          />
        )}
      />

      <Button label="Sign in" icon="log-in" onPress={() => onSubmit()} loading={isSubmitting} testID="login-submit" />

      <View style={styles.hint}>
        <Feather name="key" size={14} color={colors.textMuted} />
        <Text style={styles.hintText}>
          Demo account: <Text style={styles.mono}>emilys</Text> / <Text style={styles.mono}>emilyspass</Text>
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>New here?</Text>
        <Button label="Create an account" variant="ghost" onPress={() => navigation.navigate('Register')} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: { ...typography.display, color: colors.ink },
  subtitle: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceAlt,
  },
  hintText: { ...typography.caption, color: colors.textMuted },
  mono: { fontWeight: '700', color: colors.text },
  footer: { gap: spacing.xs, marginTop: spacing.md, alignItems: 'stretch' },
  footerText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
});
