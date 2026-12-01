import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BarChart, LineChart } from '@/components/charts';
import {
  Badge,
  Card,
  Divider,
  EmptyState,
  Screen,
  SectionHeader,
  SegmentedControl,
  StatCard,
  Text,
} from '@/components/ui';
import { relativeDayLabel, toDateKey } from '@/domain/dates';
import { PERIOD_OPTIONS, resolvePeriodRange, type PeriodKey } from '@/domain/period';
import {
  accumulatedVolume,
  assessProgression,
  buildProgressionSeries,
  daysSinceLastExecution,
  executionFrequency,
  findPersonalRecords,
  TREND_LABELS,
  type ProgressionTrend,
} from '@/domain/progression';
import { formatRepsSequence, formatVolume, formatWeight } from '@/domain/volume';
import { useExerciseHistory } from '@/hooks/useProgressionData';
import { palette, spacing } from '@/theme';

const TREND_TONES: Record<ProgressionTrend, 'success' | 'neutral' | 'danger' | 'warning'> = {
  progressing: 'success',
  holding: 'neutral',
  regressing: 'danger',
  insufficient: 'warning',
};

export default function ExercicioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const today = toDateKey(new Date());

  const [period, setPeriod] = useState<PeriodKey>('90d');

  const periodOptions = useMemo(
    () => PERIOD_OPTIONS.filter((option) => option.days !== null).map(({ key, label }) => ({
      value: key,
      label,
    })),
    [],
  );

  const range = useMemo(() => resolvePeriodRange(period), [period]);
  const filter = useMemo(
    () => (range === null ? {} : { from: toDateKey(range.from), to: toDateKey(range.to) }),
    [range],
  );

  const { data: history, isLoading } = useExerciseHistory(id, filter);

  useEffect(() => {
    if (history !== null && history !== undefined) {
      navigation.setOptions({ title: history.name });
    }
  }, [history, navigation]);

  const series = useMemo(
    () =>
      history === null || history === undefined
        ? []
        : buildProgressionSeries(history.sessions, { isUnilateral: history.isUnilateral }),
    [history],
  );

  const assessment = useMemo(() => assessProgression(series), [series]);
  const records = useMemo(() => findPersonalRecords(series), [series]);

  if (isLoading) {
    return (
      <Screen>
        <Text color="secondary">Carregando…</Text>
      </Screen>
    );
  }

  if (history === null || history === undefined) {
    return (
      <Screen>
        <EmptyState description="Este exercício não existe mais." title="Não encontrado" />
      </Screen>
    );
  }

  const oneRepMaxPoints = series
    .filter((metrics) => metrics.bestOneRepMaxKg !== null)
    .map((metrics) => ({
      label: relativeDayLabel(metrics.date, today),
      value: metrics.bestOneRepMaxKg as number,
    }));

  const volumeBars = series.slice(-8).map((metrics) => ({
    label: relativeDayLabel(metrics.date, today),
    value: metrics.volumeKg,
  }));

  const frequency = executionFrequency(series, today);
  const sinceLast = daysSinceLastExecution(series, today);

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          {history.isUnilateral ? 'Exercício unilateral' : 'Exercício'}
        </Text>
        <Text variant="title1">{history.name}</Text>
      </View>

      <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />

      {series.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <EmptyState
            description="Nenhuma sessão com este exercício no período selecionado."
            title="Sem registros"
          />
        </View>
      ) : (
        <>
          <SectionHeader subtitle="Carga e repetições juntas" title="Tendência" />
          <Card style={styles.trendCard} variant="elevated">
            <View style={styles.trendTop}>
              <Badge label={TREND_LABELS[assessment.trend]} tone={TREND_TONES[assessment.trend]} />
              {assessment.oneRepMaxChangePct !== null && (
                <Text
                  color={assessment.oneRepMaxChangePct >= 0 ? 'success' : 'danger'}
                  tabular
                  variant="bodyMedium"
                >
                  {`${assessment.oneRepMaxChangePct >= 0 ? '+' : ''}${assessment.oneRepMaxChangePct.toLocaleString(
                    'pt-BR',
                    { maximumFractionDigits: 1 },
                  )}%`}
                </Text>
              )}
            </View>
            <Text color="secondary" variant="caption">
              {assessment.reason}
            </Text>
            {assessment.volumeChangePct !== null && (
              <Text color="tertiary" variant="caption">
                {`Volume por sessão: ${assessment.volumeChangePct >= 0 ? '+' : ''}${assessment.volumeChangePct.toLocaleString(
                  'pt-BR',
                  { maximumFractionDigits: 1 },
                )}% · ${assessment.sessionsCompared} sessões comparadas`}
              </Text>
            )}
          </Card>

          <SectionHeader subtitle="Estimativa de Epley" title="1RM estimado" />
          {oneRepMaxPoints.length >= 2 ? (
            <Card>
              <LineChart
                caption="kg"
                formatValue={(value) => formatWeight(value)}
                points={oneRepMaxPoints}
              />
            </Card>
          ) : (
            <Card variant="outlined">
              <Text color="secondary" variant="caption">
                São necessárias ao menos duas sessões com carga e repetições registradas.
              </Text>
            </Card>
          )}

          <SectionHeader subtitle="Últimas sessões" title="Volume por sessão" />
          <Card>
            <BarChart bars={volumeBars} formatValue={(value) => formatVolume(value)} />
          </Card>

          <SectionHeader title="Recordes pessoais" />
          <Card padding="none" style={styles.records}>
            <RecordRow
              date={records.heaviestWeight?.date}
              label="Maior carga"
              today={today}
              value={
                records.heaviestWeight === null
                  ? undefined
                  : `${formatWeight(records.heaviestWeight.value)} kg`
              }
            />
            <Divider spacingY="none" />
            <RecordRow
              date={records.bestOneRepMax?.date}
              label="Melhor 1RM estimado"
              today={today}
              value={
                records.bestOneRepMax === null
                  ? undefined
                  : `${formatWeight(records.bestOneRepMax.value)} kg`
              }
            />
            <Divider spacingY="none" />
            <RecordRow
              date={records.bestSessionVolume?.date}
              label="Maior volume numa sessão"
              today={today}
              value={
                records.bestSessionVolume === null
                  ? undefined
                  : formatVolume(records.bestSessionVolume.value)
              }
            />
          </Card>

          <SectionHeader title="No período" />
          <View style={styles.grid}>
            <StatCard hint="Sessões registradas" label="Execuções" value={String(series.length)} />
            <StatCard
              hint={frequency === null ? 'A partir de 7 dias de histórico' : 'Média'}
              label="Frequência"
              unit="por semana"
              value={
                frequency === null
                  ? undefined
                  : frequency.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
              }
            />
          </View>
          <View style={styles.grid}>
            <StatCard
              hint="Soma do período"
              label="Volume acumulado"
              value={formatVolume(accumulatedVolume(series))}
            />
            <StatCard
              hint="Desde a última execução"
              label="Descanso"
              unit="dias"
              value={sinceLast === null ? undefined : String(sinceLast)}
            />
          </View>

          <SectionHeader title="Sessões" />
          <Card padding="none" style={styles.records}>
            {[...series].reverse().map((metrics, index) => {
              const sessionSets =
                history.sessions.find((item) => item.workoutId === metrics.workoutId)?.sets ?? [];
              return (
                <View key={metrics.workoutId}>
                  {index > 0 && <Divider spacingY="none" />}
                  <View style={styles.sessionRow}>
                    <View style={styles.sessionTexts}>
                      <Text tabular variant="bodyMedium">
                        {metrics.heaviestWeightKg === null
                          ? '—'
                          : `${formatWeight(metrics.heaviestWeightKg)} kg`}
                      </Text>
                      <Text color="secondary" tabular variant="caption">
                        {formatRepsSequence(sessionSets)}
                      </Text>
                    </View>
                    <View style={styles.sessionMeta}>
                      <Text color="tertiary" tabular variant="caption">
                        {relativeDayLabel(metrics.date, today)}
                      </Text>
                      <Text color="tertiary" tabular variant="caption">
                        {formatVolume(metrics.volumeKg)}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </Card>

          <Card style={styles.note} variant="outlined">
            <Text color="secondary" variant="caption">
              A tendência olha carga e repetições juntas, pelo 1RM estimado, e usa o volume como
              segundo sinal. Subir a carga cortando repetições não aparece aqui como evolução.
            </Text>
          </Card>
        </>
      )}
    </Screen>
  );
}

function RecordRow({
  label,
  value,
  date,
  today,
}: {
  label: string;
  value: string | undefined;
  date: string | undefined;
  today: string;
}) {
  return (
    <View style={styles.recordRow}>
      <View style={styles.recordTexts}>
        <Text variant="bodyMedium">{label}</Text>
        {date !== undefined && (
          <Text color="tertiary" variant="caption">
            {relativeDayLabel(date, today)}
          </Text>
        )}
      </View>
      <Text color={value === undefined ? 'tertiary' : 'default'} tabular variant="title3">
        {value ?? '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  emptyWrapper: {
    marginTop: spacing.xl,
  },
  trendCard: {
    gap: spacing.sm,
  },
  trendTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  records: {
    overflow: 'hidden',
  },
  recordRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  recordTexts: {
    flex: 1,
    gap: spacing.xxs,
  },
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sessionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sessionTexts: {
    flex: 1,
    gap: spacing.xxs,
  },
  sessionMeta: {
    alignItems: 'flex-end',
    gap: spacing.xxs,
  },
  note: {
    borderColor: palette.border,
    marginTop: spacing.xxl,
  },
});
