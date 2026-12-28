// The liturgical day in Brazil: season, celebration and colour, computed from the date.
// Covers the seasons, the solemnities and the feasts. Memorials keep the colour of the season,
// and the celebrations proper to a diocese or a parish are not here.
// Days are "YYYY-MM-DD" keys, as in life-plan.ts.

export type LiturgicalColor = 'green' | 'purple' | 'white' | 'red' | 'rose';

export type LiturgicalDay = {
  season: string;
  /** The solemnity, feast or special day, when there is one. */
  celebration: string | null;
  color: LiturgicalColor;
};

type Celebration = { title: string; color: LiturgicalColor };

const pad = (value: number) => String(value).padStart(2, '0');
const keyOf = (year: number, monthAndDay: string) => `${year}-${monthAndDay}`;
// The arithmetic runs in UTC, where every day has 24 hours.
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const weekday = (day: string) => toDate(day).getUTCDay();

function shift(day: string, amount: number): string {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

const sundayOnOrAfter = (day: string) => shift(day, (7 - weekday(day)) % 7);

/** Easter Sunday in the Gregorian calendar (Meeus/Jones/Butcher). */
export function easterOf(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const date = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${pad(month)}-${pad(date)}`;
}

/** Feasts of saints. They give way to Sundays, Holy Week and the Easter octave. */
const FEASTS: Record<string, Celebration> = {
  '01-25': { title: 'Conversão de São Paulo', color: 'white' },
  '02-22': { title: 'Cátedra de São Pedro', color: 'white' },
  '04-25': { title: 'São Marcos, evangelista', color: 'red' },
  '05-03': { title: 'São Filipe e São Tiago, apóstolos', color: 'red' },
  '05-14': { title: 'São Matias, apóstolo', color: 'red' },
  '05-31': { title: 'Visitação de Nossa Senhora', color: 'white' },
  '07-03': { title: 'São Tomé, apóstolo', color: 'red' },
  '07-16': { title: 'Nossa Senhora do Carmo', color: 'white' },
  '07-22': { title: 'Santa Maria Madalena', color: 'white' },
  '07-25': { title: 'São Tiago, apóstolo', color: 'red' },
  '08-10': { title: 'São Lourenço, mártir', color: 'red' },
  '08-23': { title: 'Santa Rosa de Lima', color: 'white' },
  '08-24': { title: 'São Bartolomeu, apóstolo', color: 'red' },
  '09-08': { title: 'Natividade de Nossa Senhora', color: 'white' },
  '09-21': { title: 'São Mateus, apóstolo e evangelista', color: 'red' },
  '09-29': { title: 'São Miguel, São Gabriel e São Rafael, arcanjos', color: 'white' },
  '10-18': { title: 'São Lucas, evangelista', color: 'red' },
  '10-28': { title: 'São Simão e São Judas Tadeu, apóstolos', color: 'red' },
  '11-30': { title: 'Santo André, apóstolo', color: 'red' },
  '12-12': { title: 'Nossa Senhora de Guadalupe', color: 'white' },
  '12-26': { title: 'Santo Estêvão, primeiro mártir', color: 'red' },
  '12-27': { title: 'São João, apóstolo e evangelista', color: 'white' },
  '12-28': { title: 'Santos Inocentes, mártires', color: 'red' },
};

/** Feasts of the Lord and other days that take the place of a Sunday in Ordinary Time. */
const FEASTS_OVER_SUNDAY: Record<string, Celebration> = {
  '02-02': { title: 'Apresentação do Senhor', color: 'white' },
  '08-06': { title: 'Transfiguração do Senhor', color: 'white' },
  '09-14': { title: 'Exaltação da Santa Cruz', color: 'red' },
  '11-02': { title: 'Comemoração dos Fiéis Defuntos', color: 'purple' },
  '11-09': { title: 'Dedicação da Basílica do Latrão', color: 'white' },
};

type LiturgicalYear = {
  baptism: string;
  ashWednesday: string;
  easter: string;
  pentecost: string;
  advent: string;
  solemnities: Map<string, Celebration>;
};

const cache = new Map<number, LiturgicalYear>();

function yearOf(year: number): LiturgicalYear {
  const cached = cache.get(year);

  if (cached) {
    return cached;
  }

  const easter = easterOf(year);
  const palmSunday = shift(easter, -7);
  const advent = shift(sundayOnOrAfter(keyOf(year, '12-18')), -21);
  const epiphany = sundayOnOrAfter(keyOf(year, '01-02'));
  // When Epiphany falls on the 7th or 8th, the Baptism is on the next day.
  const baptism = shift(epiphany, epiphany >= keyOf(year, '01-07') ? 1 : 7);

  // Saint Joseph and the Annunciation leave the Sundays of Lent, Holy Week and the Easter octave.
  let joseph = keyOf(year, '03-19');
  if (joseph >= palmSunday) {
    joseph = shift(palmSunday, -1);
  } else if (weekday(joseph) === 0) {
    joseph = shift(joseph, 1);
  }

  let annunciation = keyOf(year, '03-25');
  if (annunciation >= palmSunday && annunciation <= shift(easter, 7)) {
    annunciation = shift(easter, 8);
  } else if (weekday(annunciation) === 0) {
    annunciation = shift(annunciation, 1);
  }

  // In Brazil these three move to a Sunday. All Saints stays on a Saturday, because the next day
  // belongs to the faithful departed.
  const allSaints = keyOf(year, '11-01');
  const christmas = keyOf(year, '12-25');
  const holyFamily =
    weekday(christmas) === 0 ? keyOf(year, '12-30') : sundayOnOrAfter(keyOf(year, '12-26'));

  const solemnities = new Map<string, Celebration>([
    [keyOf(year, '01-01'), { title: 'Santa Maria, Mãe de Deus', color: 'white' }],
    [epiphany, { title: 'Epifania do Senhor', color: 'white' }],
    [baptism, { title: 'Batismo do Senhor', color: 'white' }],
    [joseph, { title: 'São José, esposo de Nossa Senhora', color: 'white' }],
    [annunciation, { title: 'Anunciação do Senhor', color: 'white' }],
    [keyOf(year, '06-24'), { title: 'Nascimento de São João Batista', color: 'white' }],
    [
      sundayOnOrAfter(keyOf(year, '06-28')),
      { title: 'São Pedro e São Paulo, apóstolos', color: 'red' },
    ],
    [
      sundayOnOrAfter(keyOf(year, '08-15')),
      { title: 'Assunção de Nossa Senhora', color: 'white' },
    ],
    [keyOf(year, '10-12'), { title: 'Nossa Senhora Aparecida', color: 'white' }],
    [
      weekday(allSaints) === 6 ? allSaints : sundayOnOrAfter(allSaints),
      { title: 'Todos os Santos', color: 'white' },
    ],
    [shift(advent, -7), { title: 'Cristo Rei do Universo', color: 'white' }],
    [keyOf(year, '12-08'), { title: 'Imaculada Conceição de Nossa Senhora', color: 'white' }],
    [christmas, { title: 'Natal do Senhor', color: 'white' }],
    [holyFamily, { title: 'Sagrada Família', color: 'white' }],
    // The days that follow Easter come last, to win over a fixed date.
    [shift(easter, -46), { title: 'Quarta-feira de Cinzas', color: 'purple' }],
    [shift(easter, -21), { title: 'Domingo Laetare', color: 'rose' }],
    [palmSunday, { title: 'Domingo de Ramos', color: 'red' }],
    [shift(easter, -3), { title: 'Quinta-feira Santa', color: 'white' }],
    [shift(easter, -2), { title: 'Sexta-feira da Paixão', color: 'red' }],
    [shift(easter, -1), { title: 'Sábado Santo', color: 'purple' }],
    [easter, { title: 'Páscoa da Ressurreição', color: 'white' }],
    [shift(easter, 42), { title: 'Ascensão do Senhor', color: 'white' }],
    [shift(easter, 49), { title: 'Pentecostes', color: 'red' }],
    [shift(easter, 56), { title: 'Santíssima Trindade', color: 'white' }],
    [shift(easter, 60), { title: 'Corpus Christi', color: 'white' }],
    [shift(easter, 68), { title: 'Sagrado Coração de Jesus', color: 'white' }],
    [shift(advent, 14), { title: 'Domingo Gaudete', color: 'rose' }],
  ]);

  const result = {
    baptism,
    ashWednesday: shift(easter, -46),
    easter,
    pentecost: shift(easter, 49),
    advent,
    solemnities,
  };
  cache.set(year, result);
  return result;
}

function seasonOf(day: string, year: LiturgicalYear): { season: string; color: LiturgicalColor } {
  if (day <= year.baptism || day.slice(5) >= '12-25') {
    return { season: 'Tempo do Natal', color: 'white' };
  }

  if (day >= year.advent) {
    return { season: 'Tempo do Advento', color: 'purple' };
  }

  if (day >= year.ashWednesday && day < year.easter) {
    return day >= shift(year.easter, -7)
      ? { season: 'Semana Santa', color: 'purple' }
      : { season: 'Tempo da Quaresma', color: 'purple' };
  }

  if (day >= year.easter && day <= year.pentecost) {
    return { season: 'Tempo Pascal', color: 'white' };
  }

  return { season: 'Tempo Comum', color: 'green' };
}

export function getLiturgicalDay(day: string): LiturgicalDay {
  const year = yearOf(Number(day.slice(0, 4)));
  const { season, color } = seasonOf(day, year);
  const isHolyWeekOrOctave = day >= shift(year.easter, -7) && day <= shift(year.easter, 7);
  const isSunday = weekday(day) === 0;

  const celebration =
    year.solemnities.get(day) ??
    (isHolyWeekOrOctave ? undefined : FEASTS_OVER_SUNDAY[day.slice(5)]) ??
    (isHolyWeekOrOctave || isSunday || day === year.ashWednesday
      ? undefined
      : FEASTS[day.slice(5)]);

  return { season, celebration: celebration?.title ?? null, color: celebration?.color ?? color };
}
