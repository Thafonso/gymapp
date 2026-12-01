import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Chip, Input, Screen, SectionHeader, Text } from '@/components/ui';
import {
  EQUIPMENT_LABELS,
  EXERCISE_TYPE_LABELS,
  REGION_LABELS,
  type AnatomicalRegion,
  type Equipment,
  type ExerciseType,
  type MuscleGroup,
} from '@/domain/exercise';
import { useCreateExercise, useMuscleGroups } from '@/hooks/useExerciseData';
import { errorMessage, notify } from '@/lib/dialogs';
import { spacing } from '@/theme';

const EQUIPMENTS = Object.keys(EQUIPMENT_LABELS) as Equipment[];
const TYPES = Object.keys(EXERCISE_TYPE_LABELS) as ExerciseType[];

export default function NovoExercicioScreen() {
  const [name, setName] = useState('');
  const [equipment, setEquipment] = useState<Equipment>('barbell');
  const [exerciseType, setExerciseType] = useState<ExerciseType>('compound');
  const [isUnilateral, setIsUnilateral] = useState(false);
  const [primaryIds, setPrimaryIds] = useState<string[]>([]);
  const [secondaryIds, setSecondaryIds] = useState<string[]>([]);

  const { data: muscles } = useMuscleGroups();
  const createExercise = useCreateExercise();

  const byRegion = useMemo(() => groupByRegion(muscles ?? []), [muscles]);

  function togglePrimary(id: string) {
    setPrimaryIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
    setSecondaryIds((current) => current.filter((item) => item !== id));
  }

  function toggleSecondary(id: string) {
    if (primaryIds.includes(id)) {
      return;
    }
    setSecondaryIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function handleCreate() {
    try {
      await createExercise.mutateAsync({
        name,
        equipment,
        exerciseType,
        isUnilateral,
        primaryMuscleIds: primaryIds,
        secondaryMuscleIds: secondaryIds,
      });
      router.back();
    } catch (error) {
      notify('Não foi possível criar', errorMessage(error));
    }
  }

  const canCreate = name.trim() !== '' && primaryIds.length > 0;

  return (
    <Screen>
      <Input
        autoCapitalize="sentences"
        label="Nome"
        onChangeText={setName}
        placeholder="Ex.: Supino inclinado na máquina"
        value={name}
      />

      <SectionHeader title="Equipamento" />
      <View style={styles.chips}>
        {EQUIPMENTS.map((item) => (
          <Chip
            key={item}
            label={EQUIPMENT_LABELS[item]}
            onPress={() => setEquipment(item)}
            selected={equipment === item}
          />
        ))}
      </View>

      <SectionHeader title="Tipo" />
      <View style={styles.chips}>
        {TYPES.map((item) => (
          <Chip
            key={item}
            label={EXERCISE_TYPE_LABELS[item]}
            onPress={() => setExerciseType(item)}
            selected={exerciseType === item}
          />
        ))}
      </View>

      <SectionHeader subtitle="Carga registrada por lado" title="Unilateral" />
      <View style={styles.chips}>
        <Chip label="Não" onPress={() => setIsUnilateral(false)} selected={!isUnilateral} />
        <Chip label="Sim" onPress={() => setIsUnilateral(true)} selected={isUnilateral} />
      </View>

      <SectionHeader subtitle="Pelo menos um" title="Músculos primários" />
      <MuscleSelector groups={byRegion} onToggle={togglePrimary} selectedIds={primaryIds} />

      <SectionHeader subtitle="Opcional" title="Músculos secundários" />
      <MuscleSelector
        disabledIds={primaryIds}
        groups={byRegion}
        onToggle={toggleSecondary}
        selectedIds={secondaryIds}
      />

      <View style={styles.footer}>
        <Button
          disabled={!canCreate}
          fullWidth
          label="Criar exercício"
          loading={createExercise.isPending}
          onPress={() => void handleCreate()}
        />
      </View>
    </Screen>
  );
}

function MuscleSelector({
  groups,
  selectedIds,
  disabledIds = [],
  onToggle,
}: {
  groups: [AnatomicalRegion, MuscleGroup[]][];
  selectedIds: string[];
  disabledIds?: string[];
  onToggle: (id: string) => void;
}) {
  if (groups.length === 0) {
    return (
      <Text color="secondary" variant="caption">
        Carregando músculos…
      </Text>
    );
  }

  return (
    <Card style={styles.selector}>
      {groups.map(([region, items]) => (
        <View key={region} style={styles.regionBlock}>
          <Text color="tertiary" variant="label">
            {REGION_LABELS[region]}
          </Text>
          <View style={styles.chips}>
            {items.map((muscle) => (
              <Chip
                disabled={disabledIds.includes(muscle.id)}
                key={muscle.id}
                label={muscle.name}
                onPress={() => onToggle(muscle.id)}
                selected={selectedIds.includes(muscle.id)}
              />
            ))}
          </View>
        </View>
      ))}
    </Card>
  );
}

function groupByRegion(muscles: MuscleGroup[]): [AnatomicalRegion, MuscleGroup[]][] {
  const grouped = new Map<AnatomicalRegion, MuscleGroup[]>();
  for (const muscle of muscles) {
    const list = grouped.get(muscle.region);
    if (list === undefined) {
      grouped.set(muscle.region, [muscle]);
    } else {
      list.push(muscle);
    }
  }

  const order = Object.keys(REGION_LABELS) as AnatomicalRegion[];
  return order
    .filter((region) => grouped.has(region))
    .map((region) => [region, grouped.get(region) ?? []]);
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  selector: {
    gap: spacing.lg,
  },
  regionBlock: {
    gap: spacing.sm,
  },
  footer: {
    marginTop: spacing.xxxl,
  },
});
