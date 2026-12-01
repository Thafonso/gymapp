import Constants from 'expo-constants';
import { StyleSheet, View } from 'react-native';

import { Badge, Card, Divider, Screen, SectionHeader, Text } from '@/components/ui';
import { spacing } from '@/theme';

interface SettingRow {
  title: string;
  description: string;
  phase: string;
}

const GOALS: SettingRow[] = [
  { title: 'Meta semanal de treinos', description: 'Base do cálculo de consistência', phase: 'Fase 2' },
  { title: 'Dias planejados de treino', description: 'Descanso planejado não conta como falha', phase: 'Fase 2' },
];

const INTEGRATIONS: SettingRow[] = [
  { title: 'Conta Polar', description: 'OAuth 2.0 via AccessLink', phase: 'Fase 5' },
  { title: 'Sincronização automática', description: 'Periodicidade e sincronização manual', phase: 'Fase 5' },
];

const PRIVACY: SettingRow[] = [
  { title: 'Consentimento de dados de saúde', description: 'Necessário para análise de recuperação', phase: 'Fase 5' },
  { title: 'Exportar meus dados', description: 'Treinos, sono e recuperação', phase: 'Fase 7' },
  { title: 'Excluir meus dados', description: 'Remoção definitiva da conta e do histórico', phase: 'Fase 7' },
];

function SettingList({ rows }: { rows: SettingRow[] }) {
  return (
    <Card padding="none" style={styles.card}>
      {rows.map((row, index) => (
        <View key={row.title}>
          {index > 0 && <Divider spacingY="none" />}
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text variant="bodyMedium">{row.title}</Text>
              <Text color="secondary" variant="caption">
                {row.description}
              </Text>
            </View>
            <Badge label={row.phase} tone="neutral" />
          </View>
        </View>
      ))}
    </Card>
  );
}

export default function PerfilScreen() {
  const version = Constants.expoConfig?.version ?? '0.0.0';

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Perfil
        </Text>
        <Text variant="title1">Configurações</Text>
      </View>

      <SectionHeader title="Metas" />
      <SettingList rows={GOALS} />

      <SectionHeader title="Integrações" />
      <SettingList rows={INTEGRATIONS} />

      <SectionHeader title="Dados e privacidade" />
      <SettingList rows={PRIVACY} />

      <Text color="tertiary" style={styles.version} variant="caption">
        {`AesthOfGods ${version}`}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  card: {
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  rowText: {
    flex: 1,
    gap: spacing.xxs,
  },
  version: {
    marginTop: spacing.xxxl,
    textAlign: 'center',
  },
});
