import {
  bestSet,
  countsForVolume,
  countWorkingSets,
  estimateOneRepMax,
  formatRepsSequence,
  formatVolume,
  formatWeight,
  heaviestWeight,
  isWorkingSet,
  percentChange,
  SET_TYPE_LABELS,
  SET_TYPE_PRESCRIBED_RIR,
  SET_TYPE_SHORT_LABELS,
  SET_TYPES,
  setOneRepMax,
  setVolume,
  totalRepetitions,
  totalVolume,
  workingSets,
  type PerformedSet,
  type SetType,
} from '../volume';

function set(
  weightKg: number | null,
  repetitions: number | null,
  setType: SetType = 'work',
): PerformedSet {
  return { weightKg, repetitions, setType };
}

/** Exemplo do claude.md: supino reto, 30 kg, 10 / 10 / 8. */
const SUPINO: PerformedSet[] = [set(30, 10), set(30, 10), set(30, 8)];

/** Como o protocolo monta um exercicio: 2 feeders, 1 workset, 1 topset. */
const PROTOCOLO: PerformedSet[] = [
  set(20, 10, 'warmup'),
  set(25, 10, 'feeder'),
  set(27.5, 10, 'feeder'),
  set(30, 10, 'work'),
  set(32.5, 8, 'top'),
];

describe('classificacao dos tipos de serie', () => {
  it('aquecimento nao conta volume; feeder conta', () => {
    expect(countsForVolume('warmup')).toBe(false);
    expect(countsForVolume('feeder')).toBe(true);
    expect(countsForVolume('work')).toBe(true);
    expect(countsForVolume('top')).toBe(true);
  });

  it('so work e top sao serie de trabalho', () => {
    expect(isWorkingSet('warmup')).toBe(false);
    expect(isWorkingSet('feeder')).toBe(false);
    expect(isWorkingSet('work')).toBe(true);
    expect(isWorkingSet('top')).toBe(true);
  });

  it('todo tipo tem rotulo longo e curto', () => {
    for (const type of SET_TYPES) {
      expect(SET_TYPE_LABELS[type]).toBeTruthy();
      expect(SET_TYPE_SHORT_LABELS[type]).toBeTruthy();
    }
  });

  it('prescreve RIR apenas para work e top', () => {
    expect(SET_TYPE_PRESCRIBED_RIR.warmup).toBeNull();
    expect(SET_TYPE_PRESCRIBED_RIR.feeder).toBeNull();
    expect(SET_TYPE_PRESCRIBED_RIR.work).toBe('1 a 2 RIR');
    expect(SET_TYPE_PRESCRIBED_RIR.top).toBe('0 RIR');
  });
});

describe('setVolume', () => {
  it('multiplica carga por repeticoes', () => {
    expect(setVolume(set(30, 10))).toBe(300);
  });

  it('ignora aquecimento por padrao', () => {
    expect(setVolume(set(20, 12, 'warmup'))).toBe(0);
    expect(setVolume(set(20, 12, 'warmup'), { includeWarmup: true })).toBe(240);
  });

  it('conta feeder, que move carga de verdade', () => {
    expect(setVolume(set(25, 10, 'feeder'))).toBe(250);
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

  it('nao conta o aquecimento, mas conta os feeders', () => {
    // 250 + 275 + 300 + 260, sem os 200 do aquecimento.
    expect(totalVolume(PROTOCOLO)).toBe(1085);
  });

  it('e zero sem series', () => {
    expect(totalVolume([])).toBe(0);
  });

  it('considera carga fracionada', () => {
    expect(totalVolume([set(27.5, 8)])).toBeCloseTo(220, 5);
  });
});

describe('contagem de series', () => {
  it('conta apenas work e top como trabalho', () => {
    expect(countWorkingSets(PROTOCOLO)).toBe(2);
    expect(countWorkingSets(SUPINO)).toBe(3);
  });

  it('workingSets descarta feeder, aquecimento e serie incompleta', () => {
    expect(workingSets([...PROTOCOLO, set(null, 10, 'work')])).toHaveLength(2);
  });
});

describe('totalRepetitions', () => {
  it('soma repeticoes sem o aquecimento', () => {
    expect(totalRepetitions(SUPINO)).toBe(28);
    expect(totalRepetitions(PROTOCOLO)).toBe(38);
  });

  it('inclui o aquecimento quando pedido', () => {
    expect(totalRepetitions(PROTOCOLO, { includeWarmup: true })).toBe(48);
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

  it('nao estima a partir de aquecimento nem de feeder', () => {
    // Feeder e proposital longe da falha: estimar 1RM dali subestima a forca.
    expect(setOneRepMax(set(100, 5, 'warmup'))).toBeNull();
    expect(setOneRepMax(set(100, 5, 'feeder'))).toBeNull();
    expect(setOneRepMax(set(100, 5, 'work'))).not.toBeNull();
  });
});

describe('bestSet', () => {
  it('escolhe pela estimativa de 1RM, nao so pela carga', () => {
    // 100x5 estima 116,7 e 105x2 estima 112 — a primeira vence.
    const best = bestSet([set(105, 2), set(100, 5)]);
    expect(best).toEqual(set(100, 5));
  });

  it('ignora feeder mesmo com carga alta', () => {
    expect(bestSet([set(200, 5, 'feeder'), set(100, 5, 'work')])).toEqual(set(100, 5, 'work'));
  });

  it('devolve null sem serie de trabalho valida', () => {
    expect(bestSet([set(200, 5, 'warmup'), set(null, 10)])).toBeNull();
  });

  it('devolve null sem series', () => {
    expect(bestSet([])).toBeNull();
  });
});

describe('heaviestWeight', () => {
  it('pega a maior carga de trabalho', () => {
    expect(heaviestWeight([set(30, 10), set(35, 6), set(40, 12, 'warmup')])).toBe(35);
  });

  it('ignora feeder', () => {
    expect(heaviestWeight(PROTOCOLO)).toBe(32.5);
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

  it('inclui feeder e exclui aquecimento na sequencia', () => {
    expect(formatRepsSequence(PROTOCOLO)).toBe('10 / 10 / 10 / 8');
  });

  it('marca repeticao ausente', () => {
    expect(formatRepsSequence([set(20, 12, 'warmup'), set(30, 10), set(30, null)])).toBe('10 / —');
  });

  it('devolve travessao sem series', () => {
    expect(formatRepsSequence([])).toBe('—');
  });
});
