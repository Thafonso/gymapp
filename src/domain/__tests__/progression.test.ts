import {
  accumulatedVolume,
  assessProgression,
  buildProgressionSeries,
  daysSinceLastExecution,
  executionFrequency,
  findPersonalRecords,
  MIN_DAYS_FOR_FREQUENCY,
  MIN_SESSIONS_FOR_TREND,
  summarizeSession,
  TREND_LABELS,
  type ExerciseSession,
} from '../progression';
import type { PerformedSet, SetType } from '../volume';

function workSet(weightKg: number, repetitions: number, setType: SetType = 'work'): PerformedSet {
  return { weightKg, repetitions, setType };
}

/** Sessao com `count` series iguais de trabalho. */
function session(date: string, weightKg: number, reps: number, count = 3): ExerciseSession {
  return {
    workoutId: `w-${date}`,
    date,
    sets: Array.from({ length: count }, () => workSet(weightKg, reps)),
  };
}

describe('summarizeSession', () => {
  it('resume carga, volume e repeticoes', () => {
    const metrics = summarizeSession({
      workoutId: 'w1',
      date: '2026-03-09',
      sets: [
        workSet(20, 12, 'warmup'),
        workSet(25, 10, 'feeder'),
        workSet(30, 10),
        workSet(30, 8, 'top'),
      ],
    });

    expect(metrics.workingSetCount).toBe(2);
    // 250 do feeder + 300 + 240; aquecimento fora.
    expect(metrics.volumeKg).toBe(790);
    expect(metrics.totalReps).toBe(28);
    expect(metrics.heaviestWeightKg).toBe(30);
    expect(metrics.bestOneRepMaxKg).toBeCloseTo(40, 5);
  });

  it('dobra o volume em exercicio unilateral', () => {
    const metrics = summarizeSession(session('2026-03-09', 30, 10, 1), { isUnilateral: true });
    expect(metrics.volumeKg).toBe(600);
  });

  it('nao estima 1RM sem serie de trabalho', () => {
    const metrics = summarizeSession({
      workoutId: 'w1',
      date: '2026-03-09',
      sets: [workSet(25, 10, 'feeder')],
    });
    expect(metrics.bestOneRepMaxKg).toBeNull();
    expect(metrics.volumeKg).toBe(250);
  });
});

describe('buildProgressionSeries', () => {
  it('ordena da sessao mais antiga para a mais recente', () => {
    const series = buildProgressionSeries([
      session('2026-03-16', 32.5, 10),
      session('2026-03-09', 30, 10),
      session('2026-03-23', 35, 10),
    ]);
    expect(series.map((m) => m.date)).toEqual(['2026-03-09', '2026-03-16', '2026-03-23']);
  });

  it('devolve vazio sem sessoes', () => {
    expect(buildProgressionSeries([])).toEqual([]);
  });
});

describe('findPersonalRecords', () => {
  const series = buildProgressionSeries([
    session('2026-03-02', 30, 8),
    session('2026-03-09', 35, 5),
    session('2026-03-16', 30, 12),
  ]);

  it('acha a maior carga', () => {
    expect(findPersonalRecords(series).heaviestWeight).toEqual({ value: 35, date: '2026-03-09' });
  });

  it('acha o melhor 1RM estimado, que nao e a maior carga', () => {
    // 30x12 estima 42 e 35x5 estima 40,8: a marca e do dia mais leve.
    const record = findPersonalRecords(series).bestOneRepMax;
    expect(record?.date).toBe('2026-03-16');
    expect(record?.value).toBeCloseTo(42, 5);
  });

  it('acha o maior volume de sessao', () => {
    // 30x12x3 = 1080 contra 720 e 525.
    expect(findPersonalRecords(series).bestSessionVolume).toEqual({
      value: 1080,
      date: '2026-03-16',
    });
  });

  it('mantem a data mais antiga quando houver empate', () => {
    const tied = buildProgressionSeries([
      session('2026-03-02', 30, 10),
      session('2026-03-09', 30, 10),
    ]);
    expect(findPersonalRecords(tied).heaviestWeight?.date).toBe('2026-03-02');
  });

  it('devolve null sem dados', () => {
    expect(findPersonalRecords([])).toEqual({
      heaviestWeight: null,
      bestOneRepMax: null,
      bestSessionVolume: null,
    });
  });
});

describe('assessProgression', () => {
  it('exige um minimo de sessoes', () => {
    const series = buildProgressionSeries([
      session('2026-03-02', 30, 10),
      session('2026-03-09', 32.5, 10),
      session('2026-03-16', 35, 10),
    ]);
    const assessment = assessProgression(series);

    expect(series.length).toBeLessThan(MIN_SESSIONS_FOR_TREND);
    expect(assessment.trend).toBe('insufficient');
    expect(assessment.oneRepMaxChangePct).toBeNull();
  });

  it('reconhece evolucao quando carga e repeticoes melhoram', () => {
    const series = buildProgressionSeries([
      session('2026-03-02', 30, 10),
      session('2026-03-09', 30, 10),
      session('2026-03-16', 32.5, 10),
      session('2026-03-23', 35, 10),
    ]);
    const assessment = assessProgression(series);

    expect(assessment.trend).toBe('progressing');
    expect(assessment.oneRepMaxChangePct).toBeGreaterThan(0);
  });

  /** A regra do claude.md: carga sozinha nao decide. */
  it('nao chama de evolucao carga maior com repeticoes bem menores', () => {
    const series = buildProgressionSeries([
      session('2026-03-02', 30, 10), // 1RM estimado 40
      session('2026-03-09', 30, 10),
      session('2026-03-16', 35, 4), // 1RM estimado 39,7 — apesar de +5 kg
      session('2026-03-23', 35, 4),
    ]);
    const assessment = assessProgression(series);

    expect(assessment.trend).not.toBe('progressing');
    expect(assessment.oneRepMaxChangePct).toBeLessThan(0);
  });

  it('detecta queda quando as repeticoes despencam na mesma carga', () => {
    const series = buildProgressionSeries([
      session('2026-03-02', 30, 10),
      session('2026-03-09', 30, 10),
      session('2026-03-16', 30, 6),
      session('2026-03-23', 30, 6),
    ]);
    const assessment = assessProgression(series);

    expect(assessment.trend).toBe('regressing');
    expect(assessment.oneRepMaxChangePct).toBeLessThan(-2.5);
  });

  it('considera evolucao quando a forca para mas o volume sobe', () => {
    const series = buildProgressionSeries([
      session('2026-03-02', 30, 10, 3),
      session('2026-03-09', 30, 10, 3),
      session('2026-03-16', 30, 10, 4),
      session('2026-03-23', 30, 10, 4),
    ]);
    const assessment = assessProgression(series);

    expect(assessment.trend).toBe('progressing');
    expect(assessment.oneRepMaxChangePct).toBeCloseTo(0, 5);
    expect(assessment.volumeChangePct).toBeCloseTo(33.33, 1);
    expect(assessment.reason).toContain('volume');
  });

  it('chama de estavel quando nada muda', () => {
    const series = buildProgressionSeries([
      session('2026-03-02', 30, 10),
      session('2026-03-09', 30, 10),
      session('2026-03-16', 30, 10),
      session('2026-03-23', 30, 10),
    ]);
    const assessment = assessProgression(series);

    expect(assessment.trend).toBe('holding');
    expect(assessment.oneRepMaxChangePct).toBeCloseTo(0, 5);
  });

  it('nao se deixa levar por uma unica sessao fora da curva', () => {
    // Seis sessoes estaveis e um pico isolado no fim.
    const series = buildProgressionSeries([
      session('2026-02-02', 30, 10),
      session('2026-02-09', 30, 10),
      session('2026-02-16', 30, 10),
      session('2026-02-23', 30, 10),
      session('2026-03-02', 30, 10),
      session('2026-03-09', 40, 10),
    ]);
    const assessment = assessProgression(series);

    // O bloco de tres sessoes dilui o pico: +11% viraria evolucao sozinho.
    expect(assessment.oneRepMaxChangePct).toBeLessThan(12);
    expect(assessment.sessionsCompared).toBe(6);
  });

  it('avisa quando nao ha carga registrada', () => {
    const series = buildProgressionSeries([
      { workoutId: 'a', date: '2026-03-02', sets: [{ weightKg: null, repetitions: null, setType: 'work' }] },
      { workoutId: 'b', date: '2026-03-09', sets: [{ weightKg: null, repetitions: null, setType: 'work' }] },
      { workoutId: 'c', date: '2026-03-16', sets: [{ weightKg: null, repetitions: null, setType: 'work' }] },
      { workoutId: 'd', date: '2026-03-23', sets: [{ weightKg: null, repetitions: null, setType: 'work' }] },
    ]);
    const assessment = assessProgression(series);

    expect(assessment.trend).toBe('insufficient');
    expect(assessment.reason).toContain('carga');
  });

  it('tem rotulo para toda tendencia', () => {
    for (const trend of ['progressing', 'holding', 'regressing', 'insufficient'] as const) {
      expect(TREND_LABELS[trend]).toBeTruthy();
    }
  });
});

describe('frequencia e acumulado', () => {
  const series = buildProgressionSeries([
    session('2026-03-02', 30, 10, 1),
    session('2026-03-09', 30, 10, 1),
    session('2026-03-16', 30, 10, 1),
  ]);

  it('calcula execucoes por semana', () => {
    // Tres execucoes em 15 dias (02 a 16).
    expect(executionFrequency(series, '2026-03-16')).toBeCloseTo((3 / 15) * 7, 5);
  });

  it('devolve null sem sessoes', () => {
    expect(executionFrequency([], '2026-03-16')).toBeNull();
    expect(daysSinceLastExecution([], '2026-03-16')).toBeNull();
  });

  it('nao extrapola com menos de uma semana de historico', () => {
    // Quatro sessoes no mesmo dia nao sao "28 por semana".
    const sameDay = buildProgressionSeries([
      { workoutId: 'a', date: '2026-03-16', sets: [workSet(30, 10)] },
      { workoutId: 'b', date: '2026-03-16', sets: [workSet(30, 10)] },
    ]);
    expect(executionFrequency(sameDay, '2026-03-16')).toBeNull();
    expect(MIN_DAYS_FOR_FREQUENCY).toBe(7);
  });

  it('passa a calcular a partir de uma semana coberta', () => {
    const week = buildProgressionSeries([
      { workoutId: 'a', date: '2026-03-10', sets: [workSet(30, 10)] },
      { workoutId: 'b', date: '2026-03-13', sets: [workSet(30, 10)] },
    ]);
    expect(executionFrequency(week, '2026-03-16')).toBeCloseTo((2 / 7) * 7, 5);
  });

  it('conta dias desde a ultima execucao', () => {
    expect(daysSinceLastExecution(series, '2026-03-20')).toBe(4);
    expect(daysSinceLastExecution(series, '2026-03-16')).toBe(0);
  });

  it('soma o volume acumulado', () => {
    expect(accumulatedVolume(series)).toBe(900);
  });

  it('acumulado e zero sem sessoes', () => {
    expect(accumulatedVolume([])).toBe(0);
  });
});
