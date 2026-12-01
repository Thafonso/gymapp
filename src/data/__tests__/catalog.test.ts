import { CATALOG_EXERCISES, CATALOG_MUSCLES, catalogExerciseId } from '../catalog';

const muscleSlugs = new Set(CATALOG_MUSCLES.map((muscle) => muscle.slug));

describe('catalogo de musculos', () => {
  it('nao tem slug repetido', () => {
    expect(muscleSlugs.size).toBe(CATALOG_MUSCLES.length);
  });

  it('nao tem nome repetido', () => {
    const names = new Set(CATALOG_MUSCLES.map((muscle) => muscle.name));
    expect(names.size).toBe(CATALOG_MUSCLES.length);
  });

  it('usa slug em snake_case', () => {
    for (const muscle of CATALOG_MUSCLES) {
      expect(muscle.slug).toMatch(/^[a-z][a-z0-9_]*$/);
    }
  });
});

describe('catalogo de exercicios', () => {
  it('nao tem slug repetido', () => {
    const slugs = new Set(CATALOG_EXERCISES.map((exercise) => exercise.slug));
    expect(slugs.size).toBe(CATALOG_EXERCISES.length);
  });

  it('nao tem nome repetido, ignorando maiusculas', () => {
    const names = new Set(CATALOG_EXERCISES.map((exercise) => exercise.name.toLocaleLowerCase('pt-BR')));
    expect(names.size).toBe(CATALOG_EXERCISES.length);
  });

  it('referencia apenas musculos existentes', () => {
    const unknown: string[] = [];
    for (const exercise of CATALOG_EXERCISES) {
      for (const slug of [...exercise.primary, ...(exercise.secondary ?? [])]) {
        if (!muscleSlugs.has(slug)) {
          unknown.push(`${exercise.slug} -> ${slug}`);
        }
      }
    }
    expect(unknown).toEqual([]);
  });

  it('tem pelo menos um musculo primario', () => {
    for (const exercise of CATALOG_EXERCISES) {
      expect(exercise.primary.length).toBeGreaterThan(0);
    }
  });

  it('nao repete um musculo entre primario e secundario', () => {
    for (const exercise of CATALOG_EXERCISES) {
      const overlap = (exercise.secondary ?? []).filter((slug) => exercise.primary.includes(slug));
      expect(overlap).toEqual([]);
    }
  });

  it('nao repete o mesmo musculo dentro da mesma lista', () => {
    for (const exercise of CATALOG_EXERCISES) {
      expect(new Set(exercise.primary).size).toBe(exercise.primary.length);
      const secondary = exercise.secondary ?? [];
      expect(new Set(secondary).size).toBe(secondary.length);
    }
  });

  it('gera id de catalogo distinguivel', () => {
    expect(catalogExerciseId('supino_reto_barra')).toBe('cat_supino_reto_barra');
  });

  it('cobre todas as regioes anatomicas principais', () => {
    const regionsBySlug = new Map(CATALOG_MUSCLES.map((muscle) => [muscle.slug, muscle.region]));
    const covered = new Set(
      CATALOG_EXERCISES.flatMap((exercise) => exercise.primary.map((slug) => regionsBySlug.get(slug))),
    );

    for (const region of ['chest', 'back', 'shoulders', 'arms', 'core', 'glutes', 'thighs', 'calves']) {
      expect(covered).toContain(region);
    }
  });
});
