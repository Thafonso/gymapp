import { StyleSheet, View } from 'react-native';

import { Badge, Button, Card, EmptyState, Screen, SectionHeader, Text } from '@/components/ui';
import { spacing } from '@/theme';

/** Modelos de divisao oferecidos ao criar um treino (CLAUDE.md 3.3). */
const SPLIT_TEMPLATES = [
  { name: 'Push / Pull / Legs', detail: '3 treinos por ciclo' },
  { name: 'ABC', detail: '3 treinos por ciclo' },
  { name: 'ABCD', detail: '4 treinos por ciclo' },
  { name: 'ABCDE', detail: '5 treinos por ciclo' },
  { name: 'Upper / Lower', detail: '2 treinos por ciclo' },
  { name: 'Personalizado', detail: 'Você define os treinos' },
] as const;

export default function TreinoScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Treino
        </Text>
        <Text variant="title1">Suas divisões</Text>
      </View>

      <EmptyState
        description="Crie uma divisão para começar a registrar séries, cargas, RPE e RIR. O app mostrará seu último desempenho em cada exercício."
        title="Nenhuma divisão criada"
      />

      <SectionHeader subtitle="Disponíveis na Fase 2" title="Modelos" />
      <View style={styles.list}>
        {SPLIT_TEMPLATES.map((template) => (
          <Card key={template.name} style={styles.row}>
            <View style={styles.rowText}>
              <Text variant="title3">{template.name}</Text>
              <Text color="secondary" variant="caption">
                {template.detail}
              </Text>
            </View>
            <Badge label="em breve" tone="neutral" />
          </Card>
        ))}
      </View>

      <View style={styles.footer}>
        <Button disabled fullWidth label="Criar divisão" variant="primary" />
        <Text color="tertiary" style={styles.footerNote} variant="caption">
          O cadastro de exercícios e o registro de séries entram na Fase 2.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  list: {
    gap: spacing.md,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  rowText: {
    flex: 1,
    gap: spacing.xxs,
  },
  footer: {
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
  footerNote: {
    textAlign: 'center',
  },
});
