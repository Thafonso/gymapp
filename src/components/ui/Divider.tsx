import { StyleSheet, View } from 'react-native';

import { palette, spacing } from '@/theme';

export interface DividerProps {
  spacingY?: keyof typeof spacing;
  inset?: boolean;
}

export function Divider({ spacingY = 'md', inset = false }: DividerProps) {
  return (
    <View
      style={[
        styles.line,
        { marginVertical: spacing[spacingY] },
        inset && { marginHorizontal: spacing.lg },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.border,
  },
});
