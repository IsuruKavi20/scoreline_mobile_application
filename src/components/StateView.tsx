import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { radii, spacing, typography } from '../theme/tokens';
import { Button } from './Button';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

type StateViewProps =
  | { kind: 'loading'; message?: string }
  | { kind: 'error'; title?: string; message?: string; onRetry: () => void }
  | {
      kind: 'empty';
      icon?: ComponentProps<typeof Feather>['name'];
      title: string;
      message?: string;
      actionLabel?: string;
      onAction?: () => void;
    };

/** One consistent component for loading / error / empty states across the app. */
export function StateView(props: StateViewProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  if (props.kind === 'loading') {
    return (
      <View style={styles.container} accessibilityLiveRegion="polite">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.message}>{props.message ?? 'Loading…'}</Text>
      </View>
    );
  }

  const isError = props.kind === 'error';
  const icon = isError ? 'wifi-off' : (props.icon ?? 'inbox');
  const title = isError ? (props.title ?? 'Something went wrong') : props.title;

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <View style={[styles.iconWrap, isError && styles.iconError]}>
        <Feather name={icon} size={28} color={isError ? colors.danger : colors.primary} />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {props.message ? <Text style={styles.message}>{props.message}</Text> : null}
      {isError ? (
        <Button label="Try again" icon="refresh-cw" onPress={props.onRetry} variant="secondary" />
      ) : props.actionLabel && props.onAction ? (
        <Button label={props.actionLabel} onPress={props.onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  iconError: { backgroundColor: colors.dangerSoft },
  title: { ...typography.subtitle, color: colors.ink, textAlign: 'center' },
  message: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: spacing.xs,
  },
}));
