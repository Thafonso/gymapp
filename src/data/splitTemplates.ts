/**
 * Modelos de divisao oferecidos ao criar um treino (CLAUDE.md 3.3).
 *
 * Definem apenas a estrutura de dias. Os exercicios de cada dia sao
 * escolhidos pelo usuario: nada e pre-preenchido como se fosse decisao dele.
 */

export interface SplitTemplate {
  id: string;
  name: string;
  description: string;
  dayNames: readonly string[];
}

export const SPLIT_TEMPLATES: readonly SplitTemplate[] = [
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    description: 'Empurrar, puxar e pernas',
    dayNames: ['Push', 'Pull', 'Legs'],
  },
  {
    id: 'abc',
    name: 'ABC',
    description: 'Três treinos por ciclo',
    dayNames: ['A', 'B', 'C'],
  },
  {
    id: 'abcd',
    name: 'ABCD',
    description: 'Quatro treinos por ciclo',
    dayNames: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'abcde',
    name: 'ABCDE',
    description: 'Cinco treinos por ciclo',
    dayNames: ['A', 'B', 'C', 'D', 'E'],
  },
  {
    id: 'upper_lower',
    name: 'Upper / Lower',
    description: 'Superiores e inferiores',
    dayNames: ['Upper', 'Lower'],
  },
  {
    id: 'custom',
    name: 'Personalizado',
    description: 'Você define os treinos',
    dayNames: ['Treino 1'],
  },
] as const;

export function findSplitTemplate(id: string): SplitTemplate | undefined {
  return SPLIT_TEMPLATES.find((template) => template.id === id);
}
