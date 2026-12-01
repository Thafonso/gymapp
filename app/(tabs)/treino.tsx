import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  ListRow,
  Screen,
  SectionHeader,
  Text,
} from '@/components/ui';
import { useSplits } from '@/hooks/useSplitData';
import { useActiveWorkout, useStartWorkout } from '@/hooks/useWorkoutData';
import { errorMessage, notify } from '@/lib/dialogs';
import { spacing } from '@/theme';

export default function TreinoScreen() {
  const { data: splits, isLoading } = useSplits();
  const { data: activeWorkout } = useActiveWorkout();
  const startWorkout = useStartWorkout();

  function startFreeWorkout() {
    if (activeWorkout !== null && activeWorkout !== undefined) {
      router.push('/sessao/ativo');
      return;
    }

    startWorkout.mutate(
      { name: 'Treino livre' },
      {
        onSuccess: () => router.push('/sessao/ativo'),
        onError: (error) => notify('Não foi possível iniciar', errorMessage(error)),
      },
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Treino
        </Text>
        <Text variant="title1">Suas divisões</Text>
      </View>

      {activeWorkout !== null && activeWorkout !== undefined && (
        <Card style={styles.activeCard} variant="elevated">
          <View style={styles.activeTop}>
            <Text variant="title3">{activeWorkout.name ?? 'Treino livre'}</Text>
            <Badge label="em andamento" tone="warning" />
          </View>
          <Text color="secondary" variant="caption">
            {`${activeWorkout.exercises.length} exercício(s) na sessão.`}
          </Text>
          <Button
            fullWidth
            haptic
            label="Continuar treino"
            onPress={() => router.push('/sessao/ativo')}
          />
        </Card>
      )}

      {splits === undefined || splits.length === 0 ? (
        <EmptyState
          actionLabel="Criar divisão"
          description={
            isLoading
              ? 'Carregando…'
              : 'Crie uma divisão para registrar séries, cargas, RPE e RIR. O app mostra seu último desempenho em cada exercício.'
          }
          onAction={() => router.push('/divisao/nova')}
          title="Nenhuma divisão criada"
        />
      ) : (
        <Card padding="none" style={styles.list}>
          {splits.map((split, index) => (
            <View key={split.id}>
              {index > 0 && <Divider spacingY="none" />}
              <ListRow
                onPress={() => router.push({ pathname: '/divisao/[id]', params: { id: split.id } })}
                showChevron
                subtitle={`${split.dayCount} treino(s) · ${split.exerciseCount} exercício(s)`}
                title={split.name}
                trailing={split.isActive ? <Badge label="ativa" tone="primary" /> : undefined}
              />
            </View>
          ))}
        </Card>
      )}

      <SectionHeader title="Atalhos" />
      <View style={styles.actions}>
        <Button
          fullWidth
          label="Nova divisão"
          onPress={() => router.push('/divisao/nova')}
          variant="secondary"
        />
        <Button
          fullWidth
          label="Treino livre"
          onPress={startFreeWorkout}
          variant="secondary"
        />
        <Button
          fullWidth
          label="Mapa muscular"
          onPress={() => router.push('/mapa')}
          variant="secondary"
        />
        <Button
          fullWidth
          label="Catálogo de exercícios"
          onPress={() => router.push('/exercicios')}
          variant="ghost"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  activeCard: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  activeTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  list: {
    overflow: 'hidden',
  },
  actions: {
    gap: spacing.md,
  },
});
