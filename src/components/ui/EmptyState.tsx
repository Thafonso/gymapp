import { StyleSheet, View } from 'react-native';

import { palette, radius, spacing } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Estado vazio explicito — preferivel a exibir dados ficticios. */
export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.mark} />
      <Text style={styles.centered} variant="title3">
        {title}
      </Text>
      <Text color="secondary" style={styles.centered} variant="body">
        {description}
      </Text>
      {actionLabel !== undefined && onAction !== undefined && (
        <Button label={actionLabel} onPress={onAction} size="md" variant="secondary" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: palette.surfaceSunken,
    borderColor: palette.border,
    borderRadius: radius.lg,
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  mark: {
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    height: 40,
    width: 40,
  },
  centered: {
    textAlign: 'center',
  },
});
