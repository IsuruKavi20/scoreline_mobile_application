import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, View, type TextInput } from 'react-native';

import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { TextField } from '../../../components/TextField';
import type { AuthScreenProps } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../store';
import { signIn } from '../../../store/session';
import { radii, sizes, spacing, typography } from '../../../theme/tokens';
import { noticeCleared } from '../authSlice';
import { AuthLayout } from '../components/AuthLayout';
import { loginSchema, type LoginForm } from '../schemas';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

type InputRef = ComponentRef<typeof TextInput>;

/** DummyJSON's public demo user — documented test data, not a real credential. */
const DEMO_USERNAME = 'emilys';
const DEMO_PASSWORD = 'emilyspass';

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const { colors } = useTheme();
  const styles = useStyles();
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
    <AuthLayout title="Welcome back" subtitle="Sign in to follow the teams you love.">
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

      <Pressable
        onPress={() => {
          setValue('username', DEMO_USERNAME, { shouldValidate: true });
          setValue('password', DEMO_PASSWORD, { shouldValidate: true });
        }}
        accessibilityRole="button"
        accessibilityLabel="Fill in the demo account"
        style={({ pressed }) => [styles.hint, pressed && styles.pressed]}
      >
        <Feather name="zap" size={16} color={colors.primary} />
        <Text style={styles.hintText}>
          Try the demo account <Text style={styles.mono}>{DEMO_USERNAME}</Text>
        </Text>
        <Text style={styles.hintAction}>Fill in</Text>
      </Pressable>

      <View style={styles.footer}>
        <Text style={styles.footerText}>New here?</Text>
        <Button label="Create an account" variant="ghost" onPress={() => navigation.navigate('Register')} />
      </View>
    </AuthLayout>
  );
}

const useStyles = createThemedStyles((colors) => ({
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizes.touch,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
  },
  hintText: { ...typography.caption, color: colors.textMuted, flex: 1 },
  hintAction: { ...typography.caption, fontWeight: '700', color: colors.primary },
  pressed: { opacity: 0.7 },
  mono: { fontWeight: '700', color: colors.text },
  footer: { gap: spacing.xs, marginTop: spacing.md, alignItems: 'stretch' },
  footerText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
}));
