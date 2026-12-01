import {
  countDaysInRange,
  DEFAULT_PERIOD,
  endOfDay,
  getPeriodOption,
  PERIOD_OPTIONS,
  resolvePeriodRange,
  startOfDay,
  type PeriodKey,
} from '../period';

const REFERENCE = new Date(2026, 2, 15, 14, 30, 0); // 15/03/2026, horario local

describe('getPeriodOption', () => {
  it('retorna a opcao correspondente', () => {
    expect(getPeriodOption('30d')).toEqual({ key: '30d', label: '30 dias', days: 30 });
  });

  it('falha para periodo desconhecido', () => {
    expect(() => getPeriodOption('99d' as PeriodKey)).toThrow('Periodo desconhecido: 99d');
  });

  it('cobre todas as opcoes declaradas', () => {
    for (const option of PERIOD_OPTIONS) {
      expect(getPeriodOption(option.key)).toBe(option);
    }
  });
});

describe('resolvePeriodRange', () => {
  it('inclui o dia de referencia na janela', () => {
    const range = resolvePeriodRange('7d', REFERENCE);
    expect(range).not.toBeNull();
    expect(range?.from).toEqual(new Date(2026, 2, 9, 0, 0, 0, 0));
    expect(range?.to).toEqual(new Date(2026, 2, 15, 23, 59, 59, 999));
  });

  it('cobre exatamente o numero de dias da opcao', () => {
    for (const option of PERIOD_OPTIONS) {
      const range = resolvePeriodRange(option.key, REFERENCE);
      if (option.days === null) {
        expect(range).toBeNull();
      } else {
        expect(range).not.toBeNull();
        expect(countDaysInRange(range!)).toBe(option.days);
      }
    }
  });

  it('retorna null para periodo personalizado', () => {
    expect(resolvePeriodRange('custom', REFERENCE)).toBeNull();
  });

  it('nao muta a data de referencia', () => {
    const reference = new Date(REFERENCE.getTime());
    resolvePeriodRange('90d', reference);
    expect(reference.getTime()).toBe(REFERENCE.getTime());
  });

  it('atravessa a virada de mes e de ano', () => {
    const range = resolvePeriodRange('7d', new Date(2027, 0, 3, 8, 0, 0));
    expect(range?.from).toEqual(new Date(2026, 11, 28, 0, 0, 0, 0));
  });
});

describe('startOfDay / endOfDay', () => {
  it('zera e satura o horario sem mudar o dia', () => {
    expect(startOfDay(REFERENCE)).toEqual(new Date(2026, 2, 15, 0, 0, 0, 0));
    expect(endOfDay(REFERENCE)).toEqual(new Date(2026, 2, 15, 23, 59, 59, 999));
  });
});

describe('countDaysInRange', () => {
  it('conta um unico dia como 1', () => {
    expect(countDaysInRange({ from: startOfDay(REFERENCE), to: endOfDay(REFERENCE) })).toBe(1);
  });
});

describe('DEFAULT_PERIOD', () => {
  it('e uma opcao valida', () => {
    expect(() => getPeriodOption(DEFAULT_PERIOD)).not.toThrow();
  });
});
