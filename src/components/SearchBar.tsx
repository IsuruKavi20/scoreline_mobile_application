import { Feather } from '@expo/vector-icons';
import { Pressable, TextInput, View } from 'react-native';

import { radii, sizes, spacing, typography } from '../theme/tokens';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  maxLength?: number;
}

/** Glass search field designed to sit on the dark hero header. */
export function SearchBar({ value, onChangeText, placeholder, maxLength = 40 }: SearchBarProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <Feather name="search" size={sizes.icon} color={colors.textOnDarkMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textOnDarkMuted}
        style={styles.input}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        maxLength={maxLength}
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          style={styles.clear}
        >
          <Feather name="x-circle" size={sizes.icon} color={colors.textOnDarkMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  wrap: {
    marginHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    minHeight: sizes.touch,
    borderRadius: radii.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  input: { flex: 1, ...typography.body, color: colors.textOnPrimary, paddingVertical: spacing.sm },
  clear: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
}));
