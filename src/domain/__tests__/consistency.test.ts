import {
  calendarStreak,
  daysSinceLastWorkout,
  plannedStreak,
  summarizeRecentWeeks,
  summarizeWeek,
  trainingGaps,
  weeklyFrequency,
} from '../consistency';
import type { Weekday } from '../dates';

// Semana de referencia: 09/03/2026 e segunda-feira, 15/03 e domingo.
const MON = '2026-03-09';
const TUE = '2026-03-10';
const WED = '2026-03-11';
const THU = '2026-03-12';
const FRI = '2026-03-13';
const SUN = '2026-03-15';

const SEG_QUA_SEX: Weekday[] = [1, 3, 5];

describe('calendarStreak', () => {
  it('conta dias seguidos terminando hoje', () => {
    expect(calendarStreak([WED, THU, FRI], FRI)).toBe(3);
  });

  it('nao zera por ainda nao ter treinado hoje', () => {
    expect(calendarStreak([WED, THU], FRI)).toBe(2);
  });

  it('quebra com um dia de folga no meio', () => {
    expect(calendarStreak([MON, WED, THU, FRI], FRI)).toBe(3);
  });

  it('e zero sem treino nenhum', () => {
    expect(calendarStreak([], FRI)).toBe(0);
  });

  it('e zero quando o ultimo treino foi ha dois dias', () => {
    expect(calendarStreak([WED], FRI)).toBe(0);
  });
});

describe('plannedStreak', () => {
  it('nao quebra em folga planejada', () => {
    // Treinou seg, qua e sex; terca, quinta e sabado sao folga prevista.
    const streak = plannedStreak({
      trainedDates: [MON, WED, FRI],
      plannedWeekdays: SEG_QUA_SEX,
      today: FRI,
    });
    expect(streak).toBe(3);
  });

  it('quebra quando falta um dia planejado', () => {
    // Faltou na quarta, que era dia de treino.
    const streak = plannedStreak({
      trainedDates: [MON, FRI],
      plannedWeekdays: SEG_QUA_SEX,
      today: FRI,
    });
    expect(streak).toBe(1);
  });

  it('conta treino extra em dia nao planejado', () => {
    const streak = plannedStreak({
      trainedDates: [MON, TUE, WED, FRI],
      plannedWeekdays: SEG_QUA_SEX,
      today: FRI,
    });
    expect(streak).toBe(4);
  });

  it('nao quebra por hoje ainda estar em aberto', () => {
    // Hoje e sexta (planejada) e ainda nao treinou: seg e qua seguem valendo.
    const streak = plannedStreak({
      trainedDates: [MON, WED],
      plannedWeekdays: SEG_QUA_SEX,
      today: FRI,
    });
    expect(streak).toBe(2);
  });

  it('cai na sequencia de calendario sem plano definido', () => {
    const dates = [WED, THU, FRI];
    expect(plannedStreak({ trainedDates: dates, plannedWeekdays: [], today: FRI })).toBe(
      calendarStreak(dates, FRI),
    );
  });

  it('e zero sem treinos', () => {
    expect(plannedStreak({ trainedDates: [], plannedWeekdays: SEG_QUA_SEX, today: FRI })).toBe(0);
  });

  it('nao entra em laco infinito treinando todo dia', () => {
    const everyDay: string[] = [];
    for (let i = 0; i < 400; i += 1) {
      const date = new Date(2026, 2, 13);
      date.setDate(date.getDate() - i);
      everyDay.push(
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
          date.getDate(),
        ).padStart(2, '0')}`,
      );
    }
    const streak = plannedStreak({
      trainedDates: everyDay,
      plannedWeekdays: SEG_QUA_SEX,
      today: FRI,
    });
    expect(streak).toBe(400);
  });
});

describe('summarizeWeek', () => {
  it('conta treinos da semana corrente', () => {
    const summary = summarizeWeek([MON, WED, FRI], SEG_QUA_SEX, FRI);
    expect(summary.weekStart).toBe(MON);
    expect(summary.weekEnd).toBe(SUN);
    expect(summary.trainedCount).toBe(3);
    expect(summary.plannedCount).toBe(3);
    expect(summary.completion).toBe(1);
  });

  it('usa a meta semanal quando informada, no lugar dos dias planejados', () => {
    const summary = summarizeWeek([MON, WED], SEG_QUA_SEX, FRI, 4);
    expect(summary.plannedCount).toBe(4);
    expect(summary.completion).toBe(0.5);
  });

  it('limita o cumprimento a 100% mesmo treinando a mais', () => {
    const summary = summarizeWeek([MON, TUE, WED, THU, FRI], SEG_QUA_SEX, FRI);
    expect(summary.completion).toBe(1);
  });

  it('nao conta treino de outra semana', () => {
    const summary = summarizeWeek(['2026-03-08', MON], SEG_QUA_SEX, FRI);
    expect(summary.trainedCount).toBe(1);
  });

  it('devolve 0 sem plano nem meta', () => {
    const summary = summarizeWeek([MON], [], FRI);
    expect(summary.plannedCount).toBe(0);
    expect(summary.completion).toBe(0);
  });
});

describe('summarizeRecentWeeks', () => {
  it('devolve da mais antiga para a mais recente', () => {
    const summaries = summarizeRecentWeeks([MON, WED], SEG_QUA_SEX, FRI, 3);
    expect(summaries).toHaveLength(3);
    expect(summaries[0]?.weekStart).toBe('2026-02-23');
    expect(summaries[2]?.weekStart).toBe(MON);
    expect(summaries[2]?.trainedCount).toBe(2);
  });

  it('devolve vazio pedindo zero semanas', () => {
    expect(summarizeRecentWeeks([MON], SEG_QUA_SEX, FRI, 0)).toEqual([]);
  });
});

describe('weeklyFrequency', () => {
  it('calcula treinos por semana no intervalo', () => {
    expect(weeklyFrequency([MON, WED, FRI], MON, SUN)).toBeCloseTo(3, 5);
  });

  it('extrapola intervalos menores que uma semana', () => {
    // 2 treinos em 2 dias equivalem a 7 por semana.
    expect(weeklyFrequency([MON, TUE], MON, TUE)).toBeCloseTo(7, 5);
  });

  it('devolve null com intervalo invertido', () => {
    expect(weeklyFrequency([MON], SUN, MON)).toBeNull();
  });
});

describe('trainingGaps', () => {
  it('encontra periodos sem treinar', () => {
    const gaps = trainingGaps(['2026-03-01', '2026-03-10'], '2026-03-11');
    expect(gaps).toEqual([{ from: '2026-03-02', to: '2026-03-09', days: 8 }]);
  });

  it('ignora folgas curtas', () => {
    expect(trainingGaps([MON, WED, FRI], FRI)).toEqual([]);
  });

  it('considera o periodo aberto ate hoje', () => {
    const gaps = trainingGaps(['2026-03-01'], '2026-03-10');
    expect(gaps).toHaveLength(1);
    expect(gaps[0]?.days).toBe(8);
  });

  it('devolve vazio sem treinos', () => {
    expect(trainingGaps([], FRI)).toEqual([]);
  });

  it('respeita o minimo configurado', () => {
    expect(trainingGaps([MON, THU], THU, 2)).toEqual([
      { from: TUE, to: WED, days: 2 },
    ]);
  });
});

describe('daysSinceLastWorkout', () => {
  it('conta a partir do treino mais recente', () => {
    expect(daysSinceLastWorkout([MON, WED], FRI)).toBe(2);
  });

  it('e zero tendo treinado hoje', () => {
    expect(daysSinceLastWorkout([FRI], FRI)).toBe(0);
  });

  it('e null sem historico', () => {
    expect(daysSinceLastWorkout([], FRI)).toBeNull();
  });
});
