import { CATALOG_EXERCISES, CATALOG_MUSCLES } from '@/data/catalog';
import { DRAWN_MUSCLE_SLUGS } from '@/components/muscle-map/paths';

import type { Exercise, MuscleGroup } from '../exercise';
import {
  countEmphasis,
  highlightsForExercise,
  highlightsForExercises,
  summarizeMuscleWorkload,
} from '../muscleMap';

function muscle(slug: string, name = slug): MuscleGroup {
  return { id: slug, slug, name, region: 'chest', bodyView: 'front' };
}

function exercise(
  name: string,
  primary: readonly string[],
  secondary: readonly string[] = [],
): Exercise {
  return {
    id: name,
    name,
    description: null,
    equipment: 'barbell',
    exerciseType: 'compound',
    isUnilateral: false,
    isCustom: false,
    primaryMuscles: primary.map((slug) => muscle(slug)),
    secondaryMuscles: secondary.map((slug) => muscle(slug)),
  };
}

const SUPINO = exercise('Supino', ['pectoralis_major'], ['anterior_deltoid', 'triceps_brachii']);
const TRICEPS = exercise('Tríceps na polia', ['triceps_brachii']);
const REMADA = exercise('Remada', ['latissimus_dorsi', 'rhomboids'], ['biceps_brachii']);

describe('highlightsForExercises', () => {
  it('marca primarios e secundarios', () => {
    expect(highlightsForExercise(SUPINO)).toEqual({
      pectoralis_major: 'primary',
      anterior_deltoid: 'secondary',
      triceps_brachii: 'secondary',
    });
  });

  /** O triceps e auxiliar no supino e principal no proprio exercicio dele. */
  it('primario vence secundario, em qualquer ordem', () => {
    expect(highlightsForExercises([SUPINO, TRICEPS]).triceps_brachii).toBe('primary');
    expect(highlightsForExercises([TRICEPS, SUPINO]).triceps_brachii).toBe('primary');
  });

  it('junta musculos de exercicios diferentes', () => {
    const highlights = highlightsForExercises([SUPINO, REMADA]);
    expect(highlights.pectoralis_major).toBe('primary');
    expect(highlights.latissimus_dorsi).toBe('primary');
    expect(highlights.biceps_brachii).toBe('secondary');
  });

  it('devolve vazio sem exercicios', () => {
    expect(highlightsForExercises([])).toEqual({});
  });

  it('nao inventa musculo que nao foi citado', () => {
    expect(highlightsForExercise(SUPINO).quadriceps).toBeUndefined();
  });
});

describe('countEmphasis', () => {
  it('conta por papel', () => {
    expect(countEmphasis(highlightsForExercise(SUPINO))).toEqual({ primary: 1, secondary: 2 });
  });

  it('conta zero sem destaque', () => {
    expect(countEmphasis({})).toEqual({ primary: 0, secondary: 0 });
  });
});

describe('summarizeMuscleWorkload', () => {
  it('ordena pelo mais trabalhado, com primario pesando mais', () => {
    const workload = summarizeMuscleWorkload([SUPINO, TRICEPS]);
    expect(workload[0]?.slug).toBe('triceps_brachii');
    expect(workload[0]).toMatchObject({ primaryCount: 1, secondaryCount: 1 });
    expect(workload[1]?.slug).toBe('pectoralis_major');
  });

  it('soma as aparicoes do mesmo musculo', () => {
    const workload = summarizeMuscleWorkload([SUPINO, SUPINO]);
    const pec = workload.find((item) => item.slug === 'pectoralis_major');
    expect(pec?.primaryCount).toBe(2);
  });

  it('devolve vazio sem exercicios', () => {
    expect(summarizeMuscleWorkload([])).toEqual([]);
  });
});

describe('cobertura do desenho', () => {
  it('todo musculo do catalogo tem um path no mapa', () => {
    const missing = CATALOG_MUSCLES.map((m) => m.slug).filter(
      (slug) => !DRAWN_MUSCLE_SLUGS.includes(slug),
    );
    expect(missing).toEqual([]);
  });

  it('todo path do mapa corresponde a um musculo do catalogo', () => {
    const catalog = new Set(CATALOG_MUSCLES.map((m) => m.slug));
    const unknown = DRAWN_MUSCLE_SLUGS.filter((slug) => !catalog.has(slug));
    expect(unknown).toEqual([]);
  });

  it('todo exercicio do catalogo destaca pelo menos um musculo desenhado', () => {
    const drawn = new Set(DRAWN_MUSCLE_SLUGS);
    const orphans = CATALOG_EXERCISES.filter(
      (item) => !item.primary.some((slug) => drawn.has(slug)),
    ).map((item) => item.slug);
    expect(orphans).toEqual([]);
  });
});
