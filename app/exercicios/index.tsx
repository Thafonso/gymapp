import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, Chip, Divider, Input, ListRow, Text } from '@/components/ui';
import {
  describePrimaryMuscles,
  EQUIPMENT_LABELS,
  REGION_LABELS,
  type AnatomicalRegion,
} from '@/domain/exercise';
import { useExercises } from '@/hooks/useExerciseData';
import { palette, spacing } from '@/theme';

const REGIONS = Object.keys(REGION_LABELS) as AnatomicalRegion[];

export default function ExerciciosScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<AnatomicalRegion | null>(null);

  const filter = useMemo(
    () => ({
      ...(search.trim() === '' ? {} : { search }),
      ...(region === null ? {} : { region }),
    }),
    [search, region],
  );

  const { data: exercises, isLoading } = useExercises(filter);

  return (
    <View style={styles.root}>
      <View style={styles.controls}>
        <Input
          autoCorrect={false}
          onChangeText={setSearch}
          placeholder="Buscar exercício"
          value={search}
        />

        <FlatList
          contentContainerStyle={styles.chips}
          data={[null, ...REGIONS]}
          horizontal
          keyExtractor={(item) => item ?? 'all'}
          renderItem={({ item }) => (
            <Chip
              label={item === null ? 'Todos' : REGION_LABELS[item]}
              onPress={() => setRegion(item)}
              selected={region === item}
            />
          )}
          showsHorizontalScrollIndicator={false}
        />

        <Text color="tertiary" variant="caption">
          {exercises === undefined
            ? ' '
            : `${exercises.length} exercício${exercises.length === 1 ? '' : 's'}`}
        </Text>
      </View>

      <FlatList
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.huge }]}
        data={exercises ?? []}
        ItemSeparatorComponent={() => <Divider spacingY="none" />}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(exercise) => exercise.id}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text color="secondary" variant="body">
              {isLoading ? 'Carregando…' : 'Nenhum exercício encontrado.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ListRow
            subtitle={describePrimaryMuscles(item)}
            title={item.name}
            trailing={item.isCustom ? <Badge label="meu" tone="primary" /> : undefined}
            value={EQUIPMENT_LABELS[item.equipment]}
          />
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button
          fullWidth
          label="Criar exercício"
          onPress={() => router.push('/exercicios/novo')}
          variant="secondary"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: palette.background,
    flex: 1,
  },
  controls: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  chips: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  list: {
    paddingTop: spacing.sm,
  },
  empty: {
    alignItems: 'center',
    padding: spacing.huge,
  },
  footer: {
    backgroundColor: palette.background,
    borderTopColor: palette.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
});
