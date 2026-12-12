import { Feather } from '@expo/vector-icons';
import { forwardRef, useState, type ComponentProps, type ComponentRef } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';

import { radii, sizes, spacing, typography } from '../theme/tokens';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  icon?: ComponentProps<typeof Feather>['name'];
  /** Adds a show/hide toggle and masks input. */
  secret?: boolean;
  helper?: string;
}

export const TextField = forwardRef<ComponentRef<typeof TextInput>, TextFieldProps>(function TextField(
  { label, error, icon, secret = false, helper, multiline, ...inputProps },
  ref,
) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secret);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label} nativeID={`${label}-label`}>
        {label}
      </Text>
      <View style={[styles.field, multiline && styles.multiline, { borderColor }]}>
        {icon ? <Feather name={icon} size={sizes.icon} color={colors.textMuted} /> : null}
        <TextInput
          ref={ref}
          {...inputProps}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityLabelledBy={`${label}-label`}
          secureTextEntry={secret && hidden}
          placeholderTextColor={colors.textMuted}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
        {secret ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
            style={styles.toggle}
          >
            <Feather name={hidden ? 'eye' : 'eye-off'} size={sizes.icon} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorRow} accessibilityLiveRegion="polite">
          <Feather name="alert-circle" size={14} color={colors.danger} />
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : helper ? (
        <Text style={styles.helper}>{helper}</Text>
      ) : null}
    </View>
  );
});

const useStyles = createThemedStyles((colors) => ({
  wrapper: { gap: spacing.xs },
  label: { ...typography.caption, color: colors.text },
  field: {
    minHeight: sizes.touch + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  input: { flex: 1, ...typography.body, color: colors.text, paddingVertical: spacing.sm },
  inputMultiline: { minHeight: 120, textAlignVertical: 'top' },
  toggle: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center', marginRight: -spacing.sm },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  error: { ...typography.caption, color: colors.danger, flex: 1 },
  helper: { ...typography.caption, color: colors.textMuted },
}));
