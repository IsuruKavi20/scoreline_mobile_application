import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shallowEqual } from 'react-redux';

import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { IconButton } from '../../../components/IconButton';
import { TextField } from '../../../components/TextField';
import { useToast } from '../../../components/Toast';
import { haptics } from '../../../lib/haptics';
import { safeHttpsUrl } from '../../../lib/sanitize';
import type { AppStackScreenProps } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../store';
import { radii, sizes, spacing, typography } from '../../../theme/tokens';
import { useUpdateProfileMutation } from '../../auth/authApi';
import { deletePhoto, persistPhoto, photoExists, pickPhoto, type PhotoSource } from '../../notes/photoService';
import { BIO_MAX_LENGTH, profileEdited, selectDisplayName } from '../profileSlice';
import { editProfileSchema, type EditProfileForm } from '../schemas';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

const AVATAR_SIZE = 112;

export function EditProfileScreen({ navigation }: AppStackScreenProps<'EditProfile'>) {
  const { colors } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const user = useAppSelector((s) => s.auth.user);
  const profile = useAppSelector((s) => s.profile);
  const names = useAppSelector(selectDisplayName, shallowEqual);
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const savedAvatar = photoExists(profile.avatarUri) ? profile.avatarUri : undefined;
  const [pendingAvatar, setPendingAvatar] = useState<string | undefined>();
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<EditProfileForm>({
    resolver: zodResolver(editProfileSchema),
    mode: 'onTouched',
    defaultValues: { firstName: names.firstName, lastName: names.lastName, bio: profile.bio ?? '' },
  });
  const bioLength = useWatch({ control, name: 'bio' }).length;

  if (!user) return null;
  const remoteAvatar = safeHttpsUrl(user.image);
  const preview = pendingAvatar ?? (avatarRemoved ? undefined : savedAvatar ?? remoteAvatar);
  const hasChanges = isDirty || Boolean(pendingAvatar) || avatarRemoved;

  const choose = async (source: PhotoSource) => {
    setProblem(null);
    setBlocked(false);
    const result = await pickPhoto(source);
    if (result.kind === 'picked') {
      setPendingAvatar(result.uri);
      setAvatarRemoved(false);
    } else if (result.kind === 'denied' || result.kind === 'blocked') {
      setBlocked(result.kind === 'blocked');
      setProblem(
        result.kind === 'blocked'
          ? 'Access is turned off. You can enable it in Settings.'
          : 'Permission is needed to choose a profile photo. We only use it when you tap this button.',
      );
    } else if (result.kind === 'error') {
      setProblem('Something went wrong while choosing a photo.');
    }
  };

  const onSave = handleSubmit(async (values) => {
    setProblem(null);
    try {
      // Server validates the change (DummyJSON simulates persistence).
      await updateProfile({ id: user.id, firstName: values.firstName, lastName: values.lastName }).unwrap();
      let avatarUri = avatarRemoved ? undefined : profile.avatarUri;
      if (pendingAvatar) avatarUri = await persistPhoto(user.id, 'avatar', pendingAvatar);
      if (profile.avatarUri && profile.avatarUri !== avatarUri) deletePhoto(user.id, profile.avatarUri);
      dispatch(profileEdited({ ...values, bio: values.bio || undefined, avatarUri }));
      haptics.success();
      toast.show({ message: 'Profile updated', icon: 'check-circle' });
      navigation.goBack();
    } catch {
      setProblem("We couldn't save your profile. Check your connection and try again.");
    }
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <IconButton icon="x" accessibilityLabel="Close without saving" onPress={navigation.goBack} />
        <Text style={styles.title} accessibilityRole="header">
          Edit profile
        </Text>
        <View style={styles.headerSpacer} />
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarBlock}>
            <Pressable
              onPress={() => choose('library')}
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              style={styles.avatarWrap}
            >
              {preview ? (
                <Image source={{ uri: preview }} style={styles.avatar} contentFit="cover" />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.initials}>{names.firstName.charAt(0)}</Text>
                </View>
              )}
              <View style={styles.cameraBadge}>
                <Feather name="camera" size={16} color={colors.textOnPrimary} />
              </View>
            </Pressable>
            <View style={styles.avatarActions}>
              <Button label="Camera" icon="camera" variant="secondary" onPress={() => choose('camera')} />
              <Button label="Gallery" icon="image" variant="secondary" onPress={() => choose('library')} />
              {preview && (pendingAvatar || savedAvatar) ? (
                <Button
                  label="Remove"
                  icon="trash-2"
                  variant="ghost"
                  onPress={() => {
                    setPendingAvatar(undefined);
                    setAvatarRemoved(true);
                  }}
                />
              ) : null}
            </View>
          </View>

          {problem ? <Banner tone="danger" message={problem} /> : null}
          {blocked ? (
            <Button label="Open Settings" icon="settings" variant="ghost" onPress={() => Linking.openSettings().catch(() => undefined)} />
          ) : null}

          <View style={styles.row}>
            <View style={styles.flex}>
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField label="First name" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.firstName?.message} autoComplete="given-name" />
                )}
              />
            </View>
            <View style={styles.flex}>
              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField label="Last name" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.lastName?.message} autoComplete="family-name" />
                )}
              />
            </View>
          </View>

          <Controller
            control={control}
            name="bio"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="About you"
                multiline
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                maxLength={BIO_MAX_LENGTH}
                placeholder="e.g. Gunner since 2004. Never miss a derby."
                error={errors.bio?.message}
                helper={`${BIO_MAX_LENGTH - bioLength} characters left`}
              />
            )}
          />

          <View style={styles.readonly}>
            <Feather name="lock" size={16} color={colors.textMuted} />
            <Text style={styles.readonlyText}>
              Username <Text style={styles.strong}>@{user.username}</Text> and email can’t be changed here.
            </Text>
          </View>

          <Button label="Save changes" icon="check" onPress={() => onSave()} loading={isLoading} disabled={!hasChanges} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xs, paddingVertical: spacing.xs },
  title: { ...typography.subtitle, color: colors.ink, flex: 1, textAlign: 'center' },
  headerSpacer: { width: sizes.touch },
  content: { padding: spacing.md, gap: spacing.md, width: '100%', maxWidth: sizes.maxContentWidth, alignSelf: 'center' },
  avatarBlock: { alignItems: 'center', gap: spacing.md },
  avatarWrap: { width: AVATAR_SIZE, height: AVATAR_SIZE },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { ...typography.display, color: colors.primary },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.sm },
  readonly: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.sm, borderRadius: radii.md, backgroundColor: colors.surfaceAlt },
  readonlyText: { ...typography.caption, color: colors.textMuted, flex: 1 },
  strong: { fontWeight: '700', color: colors.text },
}));
