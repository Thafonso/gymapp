import {
  bestSet,
  estimateOneRepMax,
  formatRepsSequence,
  formatVolume,
  formatWeight,
  heaviestWeight,
  percentChange,
  setOneRepMax,
  setVolume,
  totalRepetitions,
  totalVolume,
  workingSets,
  type PerformedSet,
} from '../volume';

function set(weightKg: number | null, repetitions: number | null, isWarmup = false): PerformedSet {
  return { weightKg, repetitions, isWarmup };
}

/** Exemplo do claude.md: supino reto, 30 kg, 10 / 10 / 8. */
const SUPINO: PerformedSet[] = [set(30, 10), set(30, 10), set(30, 8)];

describe('setVolume', () => {
  it('multiplica carga por repeticoes', () => {
    expect(setVolume(set(30, 10))).toBe(300);
  });

  it('ignora aquecimento por padrao', () => {
    expect(setVolume(set(20, 12, true))).toBe(0);
    expect(setVolume(set(20, 12, true), { includeWarmup: true })).toBe(240);
  });

  it('dobra o volume em exercicio unilateral', () => {
    // 30 kg de cada lado, 10 reps de cada lado.
    expect(setVolume(set(30, 10), { isUnilateral: true })).toBe(600);
  });

  it('vale zero quando a serie esta incompleta', () => {
    expect(setVolume(set(null, 10))).toBe(0);
    expect(setVolume(set(30, null))).toBe(0);
  });

  it('vale zero com valores negativos', () => {
    expect(setVolume(set(-30, 10))).toBe(0);
    expect(setVolume(set(30, -10))).toBe(0);
  });

  it('aceita peso corporal registrado como zero', () => {
    expect(setVolume(set(0, 15))).toBe(0);
  });
});

describe('totalVolume', () => {
  it('soma as series de trabalho', () => {
    expect(totalVolume(SUPINO)).toBe(840);
  });

  it('nao conta o aquecimento', () => {
    expect(totalVolume([set(20, 15, true), ...SUPINO])).toBe(840);
  });

  it('e zero sem series', () => {
    expect(totalVolume([])).toBe(0);
  });

  it('considera carga fracionada', () => {
    expect(totalVolume([set(27.5, 8)])).toBeCloseTo(220, 5);
  });
});

describe('totalRepetitions / workingSets', () => {
  it('soma repeticoes de trabalho', () => {
    expect(totalRepetitions(SUPINO)).toBe(28);
    expect(totalRepetitions([set(20, 15, true), ...SUPINO])).toBe(28);
  });

  it('descarta series incompletas e aquecimento', () => {
    expect(workingSets([set(20, 10, true), set(null, 10), set(30, 8)])).toHaveLength(1);
  });
});

describe('estimateOneRepMax', () => {
  it('usa Epley', () => {
    expect(estimateOneRepMax(100, 10)).toBeCloseTo(133.333, 3);
  });

  it('devolve a propria carga com uma repeticao', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
  });

  it('recusa acima de 12 repeticoes, onde a formula perde sentido', () => {
    expect(estimateOneRepMax(60, 13)).toBeNull();
    expect(estimateOneRepMax(60, 12)).not.toBeNull();
  });

  it('recusa entradas invalidas', () => {
    expect(estimateOneRepMax(0, 10)).toBeNull();
    expect(estimateOneRepMax(-50, 10)).toBeNull();
    expect(estimateOneRepMax(50, 0)).toBeNull();
    expect(estimateOneRepMax(Number.NaN, 5)).toBeNull();
  });

  it('nao estima para serie de aquecimento', () => {
    expect(setOneRepMax(set(100, 5, true))).toBeNull();
  });
});

describe('bestSet', () => {
  it('escolhe pela estimativa de 1RM, nao so pela carga', () => {
    // 100x5 estima 116,7 e 105x2 estima 112 — a primeira vence.
    const best = bestSet([set(105, 2), set(100, 5)]);
    expect(best).toEqual(set(100, 5));
  });

  it('ignora aquecimento e series incompletas', () => {
    expect(bestSet([set(200, 5, true), set(null, 10)])).toBeNull();
  });

  it('devolve null sem series', () => {
    expect(bestSet([])).toBeNull();
  });
});

describe('heaviestWeight', () => {
  it('pega a maior carga de trabalho', () => {
    expect(heaviestWeight([set(30, 10), set(35, 6), set(40, 12, true)])).toBe(35);
  });

  it('devolve null quando nao ha serie valida', () => {
    expect(heaviestWeight([set(null, 10)])).toBeNull();
  });
});

describe('percentChange', () => {
  it('calcula aumento e queda', () => {
    expect(percentChange(30, 32.5)).toBeCloseTo(8.333, 3);
    expect(percentChange(30, 27)).toBeCloseTo(-10, 5);
  });

  it('evita divisao por zero', () => {
    expect(percentChange(0, 10)).toBeNull();
  });
});

describe('formatacao', () => {
  it('mostra carga sem casas desnecessarias', () => {
    expect(formatWeight(30)).toBe('30');
    expect(formatWeight(27.5)).toBe('27,5');
    expect(formatWeight(null)).toBe('—');
  });

  it('abrevia volume grande em toneladas', () => {
    expect(formatVolume(840)).toBe('840 kg');
    expect(formatVolume(12_400)).toBe('12,4 t');
    expect(formatVolume(0)).toBe('0');
  });

  it('monta a sequencia de repeticoes do claude.md', () => {
    expect(formatRepsSequence(SUPINO)).toBe('10 / 10 / 8');
  });

  it('marca repeticao ausente e ignora aquecimento', () => {
    expect(formatRepsSequence([set(20, 12, true), set(30, 10), set(30, null)])).toBe('10 / —');
  });

  it('devolve travessao sem series', () => {
    expect(formatRepsSequence([])).toBe('—');
  });
});
