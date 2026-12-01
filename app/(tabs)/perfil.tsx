import Constants from 'expo-constants';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge, Card, Chip, Divider, ListRow, Screen, SectionHeader, Text } from '@/components/ui';
import { weekdayLabel, type Weekday } from '@/domain/dates';
import { usePreferences, useSetPlannedWeekdays, useSetWeeklyGoal } from '@/hooks/usePreferences';
import { spacing } from '@/theme';

const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
const GOAL_OPTIONS = [2, 3, 4, 5, 6];

interface SettingRow {
  title: string;
  description: string;
  phase: string;
}

const INTEGRATIONS: SettingRow[] = [
  { title: 'Conta Polar', description: 'OAuth 2.0 via AccessLink', phase: 'Fase 5' },
  { title: 'Sincronização automática', description: 'Periodicidade e sincronização manual', phase: 'Fase 5' },
];

const PRIVACY: SettingRow[] = [
  { title: 'Consentimento de dados de saúde', description: 'Necessário para análise de recuperação', phase: 'Fase 5' },
  { title: 'Exportar meus dados', description: 'Treinos, sono e recuperação', phase: 'Fase 7' },
  { title: 'Excluir meus dados', description: 'Remoção definitiva do histórico', phase: 'Fase 7' },
];

export default function PerfilScreen() {
  const version = Constants.expoConfig?.version ?? '0.0.0';
  const { preferences } = usePreferences();
  const setWeeklyGoal = useSetWeeklyGoal();
  const setPlannedWeekdays = useSetPlannedWeekdays();

  function toggleWeekday(weekday: Weekday) {
    const current = preferences.plannedWeekdays;
    const next = current.includes(weekday)
      ? current.filter((day) => day !== weekday)
      : [...current, weekday];
    setPlannedWeekdays.mutate(next);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Perfil
        </Text>
        <Text variant="title1">Configurações</Text>
      </View>

      <SectionHeader subtitle="Base do cálculo de cumprimento" title="Meta semanal" />
      <Card style={styles.block}>
        <View style={styles.chips}>
          {GOAL_OPTIONS.map((goal) => (
            <Chip
              key={goal}
              label={`${goal}×`}
              onPress={() => setWeeklyGoal.mutate(goal)}
              selected={preferences.weeklyGoal === goal}
            />
          ))}
        </View>
        <Text color="tertiary" variant="caption">
          {`Meta atual: ${preferences.weeklyGoal} treinos por semana.`}
        </Text>
      </Card>

      <SectionHeader subtitle="Folga planejada não quebra a sequência" title="Dias planejados" />
      <Card style={styles.block}>
        <View style={styles.chips}>
          {WEEKDAYS.map((weekday) => (
            <Chip
              key={weekday}
              label={weekdayLabel(weekday)}
              onPress={() => toggleWeekday(weekday)}
              selected={preferences.plannedWeekdays.includes(weekday)}
            />
          ))}
        </View>
        <Text color="tertiary" variant="caption">
          {preferences.plannedWeekdays.length === 0
            ? 'Sem plano fixo: a sequência conta dias de calendário seguidos.'
            : `${preferences.plannedWeekdays.length} dia(s) por semana. Descansar nos outros dias não conta como falha.`}
        </Text>
      </Card>

      <SectionHeader title="Treino" />
      <Card padding="none" style={styles.list}>
        <ListRow
          onPress={() => router.push('/exercicios')}
          showChevron
          subtitle="Catálogo e exercícios criados por você"
          title="Exercícios"
        />
        <Divider spacingY="none" />
        <ListRow
          onPress={() => router.push('/mapa')}
          showChevron
          subtitle="Músculos e exercícios relacionados"
          title="Mapa muscular"
        />
        <Divider spacingY="none" />
        <ListRow
          onPress={() => router.push('/historico')}
          showChevron
          subtitle="Treinos concluídos"
          title="Histórico"
        />
      </Card>

      <SectionHeader title="Integrações" />
      <SettingList rows={INTEGRATIONS} />

      <SectionHeader title="Dados e privacidade" />
      <SettingList rows={PRIVACY} />

      <Text color="tertiary" style={styles.version} variant="caption">
        {`AesthOfGods ${version} · dados guardados apenas neste aparelho`}
      </Text>
    </Screen>
  );
}

function SettingList({ rows }: { rows: SettingRow[] }) {
  return (
    <Card padding="none" style={styles.list}>
      {rows.map((row, index) => (
        <View key={row.title}>
          {index > 0 && <Divider spacingY="none" />}
          <ListRow
            subtitle={row.description}
            title={row.title}
            trailing={<Badge label={row.phase} tone="neutral" />}
          />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  block: {
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  list: {
    overflow: 'hidden',
  },
  version: {
    marginTop: spacing.xxxl,
    textAlign: 'center',
  },
});
