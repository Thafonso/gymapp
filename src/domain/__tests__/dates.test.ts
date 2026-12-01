import {
  addDays,
  daysBetween,
  eachDay,
  endOfWeek,
  fromDateKey,
  isDateKey,
  relativeDayLabel,
  startOfWeek,
  toDateKey,
  weekdayLabel,
  weekdayOf,
} from '../dates';

describe('toDateKey / fromDateKey', () => {
  it('usa o dia local, nao UTC', () => {
    // 23h locais nao pode virar o dia seguinte.
    expect(toDateKey(new Date(2026, 2, 13, 23, 30))).toBe('2026-03-13');
    expect(toDateKey(new Date(2026, 2, 13, 0, 5))).toBe('2026-03-13');
  });

  it('faz o caminho de volta', () => {
    const date = fromDateKey('2026-03-13');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(2);
    expect(date.getDate()).toBe(13);
    expect(toDateKey(date)).toBe('2026-03-13');
  });

  it('rejeita formato invalido', () => {
    expect(() => fromDateKey('13/03/2026')).toThrow('Data invalida');
    expect(() => fromDateKey('2026-3-13')).toThrow('Data invalida');
  });

  it('rejeita data que nao existe', () => {
    expect(() => fromDateKey('2026-02-30')).toThrow('Data inexistente');
    expect(() => fromDateKey('2026-13-01')).toThrow('Data inexistente');
  });

  it('isDateKey separa valido de invalido', () => {
    expect(isDateKey('2026-03-13')).toBe(true);
    expect(isDateKey('2026-02-29')).toBe(false);
    expect(isDateKey('ontem')).toBe(false);
  });

  it('aceita 29 de fevereiro em ano bissexto', () => {
    expect(isDateKey('2028-02-29')).toBe(true);
  });
});

describe('addDays / daysBetween', () => {
  it('atravessa a virada de mes', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
  });

  it('atravessa a virada de ano', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('conta a diferenca com sinal', () => {
    expect(daysBetween('2026-03-01', '2026-03-13')).toBe(12);
    expect(daysBetween('2026-03-13', '2026-03-01')).toBe(-12);
    expect(daysBetween('2026-03-13', '2026-03-13')).toBe(0);
  });

  it('conta corretamente passando por fevereiro', () => {
    expect(daysBetween('2026-02-01', '2026-03-01')).toBe(28);
    expect(daysBetween('2028-02-01', '2028-03-01')).toBe(29);
  });
});

describe('semana', () => {
  it('comeca na segunda-feira', () => {
    expect(startOfWeek('2026-03-13')).toBe('2026-03-09');
    expect(endOfWeek('2026-03-13')).toBe('2026-03-15');
  });

  it('trata domingo como fim da semana corrente', () => {
    expect(startOfWeek('2026-03-15')).toBe('2026-03-09');
    expect(endOfWeek('2026-03-15')).toBe('2026-03-15');
  });

  it('segunda-feira e o proprio inicio', () => {
    expect(startOfWeek('2026-03-09')).toBe('2026-03-09');
  });
});

describe('weekdayOf', () => {
  it('devolve o dia da semana no padrao do Date', () => {
    expect(weekdayOf('2026-03-09')).toBe(1);
    expect(weekdayOf('2026-03-15')).toBe(0);
  });

  it('tem rotulo para todos os dias', () => {
    expect(weekdayLabel(1)).toBe('Seg');
    expect(weekdayLabel(0)).toBe('Dom');
    expect(weekdayLabel(6)).toBe('Sáb');
  });
});

describe('eachDay', () => {
  it('inclui as duas pontas', () => {
    expect(eachDay('2026-03-09', '2026-03-12')).toEqual([
      '2026-03-09',
      '2026-03-10',
      '2026-03-11',
      '2026-03-12',
    ]);
  });

  it('devolve um unico dia quando as pontas sao iguais', () => {
    expect(eachDay('2026-03-09', '2026-03-09')).toEqual(['2026-03-09']);
  });

  it('devolve vazio quando o intervalo esta invertido', () => {
    expect(eachDay('2026-03-12', '2026-03-09')).toEqual([]);
  });
});

describe('relativeDayLabel', () => {
  it('nomeia hoje e ontem', () => {
    expect(relativeDayLabel('2026-03-13', '2026-03-13')).toBe('hoje');
    expect(relativeDayLabel('2026-03-12', '2026-03-13')).toBe('ontem');
  });

  it('usa dia/mes para datas mais antigas', () => {
    expect(relativeDayLabel('2026-03-09', '2026-03-13')).toBe('09/03');
  });
});
