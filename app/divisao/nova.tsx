import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Divider, Input, ListRow, Screen, SectionHeader } from '@/components/ui';
import { SPLIT_TEMPLATES, type SplitTemplate } from '@/data/splitTemplates';
import { useCreateSplit } from '@/hooks/useSplitData';
import { errorMessage, notify } from '@/lib/dialogs';
import { spacing } from '@/theme';

export default function NovaDivisaoScreen() {
  const [template, setTemplate] = useState<SplitTemplate>(SPLIT_TEMPLATES[0] as SplitTemplate);
  const [name, setName] = useState(SPLIT_TEMPLATES[0]?.name ?? '');
  const [description, setDescription] = useState('');
  const [dayNames, setDayNames] = useState<string[]>([...(SPLIT_TEMPLATES[0]?.dayNames ?? [])]);

  const createSplit = useCreateSplit();

  function selectTemplate(next: SplitTemplate) {
    setTemplate(next);
    setDayNames([...next.dayNames]);
    // Só sobrescreve o nome se o usuário ainda não digitou o dele.
    if (name.trim() === '' || SPLIT_TEMPLATES.some((item) => item.name === name)) {
      setName(next.name === 'Personalizado' ? '' : next.name);
    }
  }

  function updateDayName(index: number, value: string) {
    setDayNames((current) => current.map((day, position) => (position === index ? value : day)));
  }

  function addDay() {
    setDayNames((current) => [...current, `Treino ${current.length + 1}`]);
  }

  function removeDay(index: number) {
    setDayNames((current) => current.filter((_, position) => position !== index));
  }

  async function handleCreate() {
    try {
      const splitId = await createSplit.mutateAsync({
        name,
        description: description.trim() === '' ? null : description,
        dayNames,
        makeActive: true,
      });
      router.replace({ pathname: '/divisao/[id]', params: { id: splitId } });
    } catch (error) {
      notify('Não foi possível criar', errorMessage(error));
    }
  }

  const canCreate = name.trim() !== '' && dayNames.some((day) => day.trim() !== '');

  return (
    <Screen>
      <SectionHeader subtitle="Define quantos treinos o ciclo tem" title="Modelo" />
      <Card padding="none" style={styles.templates}>
        {SPLIT_TEMPLATES.map((item, index) => (
          <View key={item.id}>
            {index > 0 && <Divider spacingY="none" />}
            <ListRow
              onPress={() => selectTemplate(item)}
              selected={item.id === template.id}
              subtitle={item.description}
              title={item.name}
              value={`${item.dayNames.length} treino${item.dayNames.length > 1 ? 's' : ''}`}
            />
          </View>
        ))}
      </Card>

      <SectionHeader title="Identificação" />
      <View style={styles.form}>
        <Input
          autoCapitalize="sentences"
          label="Nome da divisão"
          onChangeText={setName}
          placeholder="Ex.: Push Pull Legs"
          value={name}
        />
        <Input
          autoCapitalize="sentences"
          label="Descrição (opcional)"
          onChangeText={setDescription}
          placeholder="Ex.: ciclo de 6 semanas"
          value={description}
        />
      </View>

      <SectionHeader subtitle="Os exercícios você escolhe depois" title="Treinos do ciclo" />
      <View style={styles.form}>
        {dayNames.map((day, index) => (
          <View key={`day-${index}`} style={styles.dayRow}>
            <View style={styles.dayInput}>
              <Input
                onChangeText={(value) => updateDayName(index, value)}
                placeholder={`Treino ${index + 1}`}
                value={day}
              />
            </View>
            {dayNames.length > 1 && (
              <Button label="Remover" onPress={() => removeDay(index)} size="sm" variant="ghost" />
            )}
          </View>
        ))}

        <Button label="Adicionar treino" onPress={addDay} size="sm" variant="secondary" />
      </View>

      <View style={styles.footer}>
        <Button
          disabled={!canCreate}
          fullWidth
          label="Criar divisão"
          loading={createSplit.isPending}
          onPress={() => void handleCreate()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  templates: {
    overflow: 'hidden',
  },
  form: {
    gap: spacing.lg,
  },
  dayRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dayInput: {
    flex: 1,
  },
  footer: {
    marginTop: spacing.xxxl,
  },
});
