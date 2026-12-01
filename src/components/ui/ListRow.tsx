import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { minTouchSize, palette, spacing } from '@/theme';

import { Text } from './Text';

export interface ListRowProps {
  title: string;
  subtitle?: string | undefined;
  /** Texto a direita, antes do chevron. */
  value?: string | undefined;
  leading?: ReactNode | undefined;
  trailing?: ReactNode | undefined;
  onPress?: (() => void) | undefined;
  onLongPress?: (() => void) | undefined;
  showChevron?: boolean;
  disabled?: boolean;
  selected?: boolean;
  /** Linhas do titulo antes de truncar. Nomes longos precisam de duas. */
  titleLines?: number;
}

export function ListRow({
  title,
  subtitle,
  value,
  leading,
  trailing,
  onPress,
  onLongPress,
  showChevron = false,
  disabled = false,
  selected = false,
  titleLines = 1,
}: ListRowProps) {
  const interactive = onPress !== undefined || onLongPress !== undefined;

  const content = (
    <>
      {leading}
      <View style={styles.texts}>
        <Text numberOfLines={titleLines} variant="bodyMedium">
          {title}
        </Text>
        {subtitle !== undefined && (
          <Text color="secondary" numberOfLines={2} variant="caption">
            {subtitle}
          </Text>
        )}
      </View>
      {value !== undefined && (
        <Text color="secondary" tabular variant="caption">
          {value}
        </Text>
      )}
      {trailing}
      {showChevron && (
        <Text color="tertiary" variant="body">
          ›
        </Text>
      )}
    </>
  );

  if (!interactive) {
    return <View style={[styles.row, selected && styles.selected]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onLongPress={onLongPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        selected && styles.selected,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  selected: {
    backgroundColor: palette.primarySoft,
  },
  pressed: {
    backgroundColor: palette.surfaceElevated,
  },
  disabled: {
    opacity: 0.45,
  },
});
