import { forwardRef, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { minTouchSize, palette, radius, spacing, typography } from '@/theme';

import { Text } from './Text';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string | undefined;
  hint?: string | undefined;
  error?: string | undefined;
  /** Texto fixo a direita, como "kg" ou "reps". */
  suffix?: string | undefined;
  align?: 'left' | 'center';
}

export const Input = forwardRef<ComponentRef<typeof TextInput>, InputProps>(function Input(
  { label, hint, error, suffix, align = 'left', ...rest },
  ref,
) {
  const hasError = error !== undefined && error !== '';

  return (
    <View style={styles.container}>
      {label !== undefined && (
        <Text color="tertiary" variant="label">
          {label}
        </Text>
      )}

      <View style={[styles.field, hasError && styles.fieldError]}>
        <TextInput
          ref={ref}
          placeholderTextColor={palette.textTertiary}
          selectionColor={palette.primary}
          {...rest}
          style={[styles.input, align === 'center' && styles.inputCentered]}
        />
        {suffix !== undefined && (
          <Text color="tertiary" variant="caption">
            {suffix}
          </Text>
        )}
      </View>

      {hasError ? (
        <Text color="danger" variant="caption">
          {error}
        </Text>
      ) : (
        hint !== undefined && (
          <Text color="tertiary" variant="caption">
            {hint}
          </Text>
        )
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  field: {
    alignItems: 'center',
    backgroundColor: palette.surfaceSunken,
    borderColor: palette.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: minTouchSize,
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
  },
  fieldError: {
    borderColor: palette.danger,
  },
  input: {
    ...typography.body,
    color: palette.text,
    flex: 1,
    minWidth: 0,
    paddingVertical: spacing.md,
  },
  inputCentered: {
    textAlign: 'center',
  },
});
