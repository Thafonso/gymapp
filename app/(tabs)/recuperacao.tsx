import { StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Screen, SectionHeader, StatCard, Text } from '@/components/ui';
import { spacing } from '@/theme';

/**
 * Recuperacao (CLAUDE.md 3.6 e 4). Fase 1 apenas prepara a tela; a conexao
 * OAuth com a Polar e a sincronizacao entram na Fase 5.
 */
export default function RecuperacaoScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Recuperação
        </Text>
        <Text variant="title1">Sono e prontidão</Text>
      </View>

      <Card style={styles.connectCard} variant="elevated">
        <View style={styles.connectTop}>
          <Text variant="title3">Polar</Text>
          <Badge label="desconectado" tone="warning" />
        </View>
        <Text color="secondary" variant="caption">
          A integração usa a API oficial Polar AccessLink com OAuth 2.0. Os tokens ficam apenas no backend e você pode
          desconectar a conta a qualquer momento.
        </Text>
        <Button disabled fullWidth label="Conectar conta Polar" variant="secondary" />
        <Text color="tertiary" variant="caption">
          Última sincronização: nunca
        </Text>
      </Card>

      <SectionHeader subtitle="Somente o que o dispositivo disponibilizar" title="Indicadores" />
      <View style={styles.grid}>
        <StatCard hint="Média do período" label="Duração do sono" value={undefined} />
        <StatCard hint="Quando disponível" label="Qualidade do sono" value={undefined} />
      </View>
      <View style={styles.grid}>
        <StatCard hint="Em repouso" label="Frequência cardíaca" value={undefined} />
        <StatCard hint="Entre treinos" label="Tempo de recuperação" value={undefined} />
      </View>

      <Card style={styles.disclaimer} variant="outlined">
        <Text color="secondary" variant="caption">
          As estimativas de recuperação e desempenho são aproximações baseadas no seu histórico. Não substituem avaliação
          médica nem autorizam treinar por si só.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  connectCard: {
    gap: spacing.md,
  },
  connectTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  disclaimer: {
    marginTop: spacing.xl,
  },
});
