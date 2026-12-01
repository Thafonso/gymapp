/**
 * Quais musculos um conjunto de exercicios trabalha (CLAUDE.md 3.5).
 *
 * Regra pura, sem UI nem banco: recebe exercicios e devolve o papel de cada
 * musculo. Primario sempre vence secundario — um musculo que e principal em
 * algum exercicio do treino nao e rebaixado por aparecer como auxiliar em
 * outro.
 */

import type { Exercise, MuscleGroup } from './exercise';

export type MuscleEmphasis = 'primary' | 'secondary';

/** Papel de cada musculo, indexado pelo slug. Ausente = nao trabalhado. */
export type MuscleHighlights = Readonly<Record<string, MuscleEmphasis>>;

export function highlightsForExercises(exercises: readonly Exercise[]): MuscleHighlights {
  const highlights: Record<string, MuscleEmphasis> = {};

  for (const exercise of exercises) {
    for (const muscle of exercise.secondaryMuscles) {
      if (highlights[muscle.slug] === undefined) {
        highlights[muscle.slug] = 'secondary';
      }
    }
  }

  // Primarios depois, para sobrescrever qualquer secundario.
  for (const exercise of exercises) {
    for (const muscle of exercise.primaryMuscles) {
      highlights[muscle.slug] = 'primary';
    }
  }

  return highlights;
}

export function highlightsForExercise(exercise: Exercise): MuscleHighlights {
  return highlightsForExercises([exercise]);
}

export interface MuscleWorkload {
  slug: string;
  name: string;
  /** Exercicios em que o musculo e o principal. */
  primaryCount: number;
  /** Exercicios em que ele e auxiliar. */
  secondaryCount: number;
}

/**
 * Quanto cada musculo aparece no conjunto, do mais trabalhado para o menos.
 * Secundario pesa menos que primario no desempate.
 */
export function summarizeMuscleWorkload(exercises: readonly Exercise[]): MuscleWorkload[] {
  const byslug = new Map<string, MuscleWorkload>();

  function ensure(muscle: MuscleGroup): MuscleWorkload {
    const existing = byslug.get(muscle.slug);
    if (existing !== undefined) {
      return existing;
    }
    const created: MuscleWorkload = {
      slug: muscle.slug,
      name: muscle.name,
      primaryCount: 0,
      secondaryCount: 0,
    };
    byslug.set(muscle.slug, created);
    return created;
  }

  for (const exercise of exercises) {
    for (const muscle of exercise.primaryMuscles) {
      ensure(muscle).primaryCount += 1;
    }
    for (const muscle of exercise.secondaryMuscles) {
      ensure(muscle).secondaryCount += 1;
    }
  }

  return [...byslug.values()].sort((a, b) => {
    const scoreA = a.primaryCount * 2 + a.secondaryCount;
    const scoreB = b.primaryCount * 2 + b.secondaryCount;
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

/** Contagem simples para a legenda do mapa. */
export function countEmphasis(highlights: MuscleHighlights): {
  primary: number;
  secondary: number;
} {
  let primary = 0;
  let secondary = 0;
  for (const emphasis of Object.values(highlights)) {
    if (emphasis === 'primary') {
      primary += 1;
    } else {
      secondary += 1;
    }
  }
  return { primary, secondary };
}
