import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, spacing } from '@/theme';

export interface ScreenProps {
  children: ReactNode;
  /** `false` quando a tela controla seu proprio scroll (ex.: listas virtualizadas). */
  scroll?: boolean;
  contentContainerStyle?: ViewStyle;
  /** Espaco extra no fim para nao esconder conteudo atras da tab bar. */
  bottomInset?: number;
}

export function Screen({ children, scroll = true, contentContainerStyle, bottomInset = spacing.giant }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: insets.top + spacing.sm,
    paddingBottom: bottomInset,
    paddingHorizontal: spacing.lg,
  };

  if (!scroll) {
    return <View style={[styles.root, padding, contentContainerStyle]}>{children}</View>;
  }

  return (
    <ScrollView
      contentContainerStyle={[padding, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      style={styles.root}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: palette.background,
    flex: 1,
  },
});
