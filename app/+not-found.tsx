import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen, Text } from '@/components/ui';
import { palette, spacing } from '@/theme';

export default function NotFoundScreen() {
  return (
    <Screen scroll={false}>
      <View style={styles.container}>
        <Text variant="title2">Tela não encontrada</Text>
        <Text color="secondary" style={styles.centered} variant="body">
          O endereço acessado não existe neste app.
        </Text>
        <Link href="/" style={styles.link}>
          <Text color="primary" variant="bodyMedium">
            Voltar para a Home
          </Text>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  link: {
    borderColor: palette.borderStrong,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
});
