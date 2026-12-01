import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { palette, radius, spacing } from '@/theme';

import { Text } from './Text';

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Rola na horizontal quando ha muitas opcoes (telas pequenas). */
  scrollable?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  scrollable = true,
}: SegmentedControlProps<T>) {
  const segments = options.map((option) => {
    const selected = option.value === value;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        key={option.value}
        onPress={() => onChange(option.value)}
        style={({ pressed }) => [styles.segment, selected && styles.segmentSelected, pressed && styles.pressed]}
      >
        <Text color={selected ? 'default' : 'secondary'} variant="caption">
          {option.label}
        </Text>
      </Pressable>
    );
  });

  if (!scrollable) {
    return (
      <ScrollView contentContainerStyle={styles.track} horizontal scrollEnabled={false} style={styles.scroll}>
        {segments}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.track}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
    >
      {segments}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: palette.surfaceSunken,
    borderColor: palette.border,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flexGrow: 0,
    overflow: 'hidden',
  },
  track: {
    flexDirection: 'row',
    gap: spacing.xxs,
    padding: spacing.xs,
  },
  segment: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  segmentSelected: {
    backgroundColor: palette.surfaceElevated,
  },
  pressed: {
    opacity: 0.7,
  },
});
