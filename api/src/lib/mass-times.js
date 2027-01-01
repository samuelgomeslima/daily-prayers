const SOURCE = {
  name: 'Horários de Missa em BH',
  credit: 'Bárbara Drummond e colaboradores',
  url: 'https://www.missadiariabh.com/missadiaria',
};
const MASSES_URL = 'https://www.missadiariabh.com/listacompletademissas';
const CONFESSIONS_URL = 'https://www.missadiariabh.com/confissoes';

const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 15 * 1000;
// Fewer items than this means the page layout changed and the parser no longer understands it.
const MIN_MASSES_PER_DAY = 5;
const MIN_CONFESSIONS = 10;

const HEADING_MARK = '\u0001';

// Same numbering as Date.prototype.getDay().
const WEEKDAYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', ordm: 'º', ordf: 'ª', deg: '°', ccedil: 'ç', Ccedil: 'Ç' };
const ACCENTS = { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', uml: '\u0308' };

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const value = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : match;
    }

    if (NAMED_ENTITIES[code]) {
      return NAMED_ENTITIES[code];
    }

    const accented = /^([a-z])(acute|grave|circ|tilde|uml)$/i.exec(code);
    return accented ? (accented[1] + ACCENTS[accented[2]]).normalize('NFC') : match;
  });
}

/** Turns a page into trimmed text lines. Lines that come from a heading start with HEADING_MARK. */
function htmlToLines(html) {
  const text = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s+/g, ' ')
    .replace(/<h[1-6]\b[^>]*>/gi, `\n${HEADING_MARK}`)
    .replace(/<\/(p|h[1-6]|div|li)>|<br[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  return decodeEntities(text)
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line && line !== HEADING_MARK);
}

function normalizeKey(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findUpdatedAt(lines) {
  for (const line of lines) {
    const match = /Site atualizado em (\d{2})\/(\d{2})\/(\d{4})/i.exec(line);

    if (match) {
      return `${match[3]}-${match[2]}-${match[1]}`;
    }
  }

  return null;
}

function formatTime(hours, minutes) {
  return `${hours.padStart(2, '0')}:${minutes ?? '00'}`;
}

const NOTE_PATTERN = /adora|apenas|primeir|terceir|[uú]ltim|exce[cç][aã]o|estacionamento|missa|celebra|fechad|manh[aã]|m[eê]s\b/i;
const NOT_A_NEIGHBORHOOD = /^(ao lado|n[ao] |regi[aã]o|entrada|comunidade|matriz|par[oó]quia|pra[cç]a|igreja|capela|convivium)/i;

function cleanNeighborhood(location) {
  for (const part of location.split(/\s*\|\s*|\s+[-–]\s+/)) {
    const name = part
      .trim()
      .replace(/^(bairro|b\.)\s+(?!d[aeo]s?\s)/i, '')
      .replace(/^igrejinha da\s/i, '')
      .replace(/^Sto\.?\s/i, 'Santo ')
      .replace(/^Sta\.?\s/i, 'Santa ');

    if (name && !NOT_A_NEIGHBORHOOD.test(name)) {
      return name.charAt(0).toUpperCase() + name.slice(1);
    }
  }

  return null;
}

/** Splits "Paróquia X (Bairro) | observação [aviso]" into its parts. */
function parseChurch(rawLine) {
  const notes = [];
  let location = null;

  const withoutGroups = rawLine
    .replace(/\[([^\]]+)\]/g, (_, note) => {
      notes.push(note.trim());
      return ' ';
    })
    .replace(/\(([^()]*)\)/g, (_, content) => {
      if (NOTE_PATTERN.test(content) || location) {
        notes.push(content.replace(/\*/g, '').trim());
      } else {
        location = content.trim();
      }
      return ' ';
    });

  const [name, ...extras] = withoutGroups
    .split('|')
    .map((part) => part.replace(/\*/g, '').replace(/\s+/g, ' ').trim());
  notes.push(...extras.filter(Boolean));

  const neighborhood = location ? cleanNeighborhood(location) : null;

  if (location && normalizeKey(location.replace(/^bairro\s/i, '')) !== normalizeKey(neighborhood ?? '')) {
    notes.unshift(location);
  }

  return { name, neighborhood, notes };
}

function parseDayHeader(line) {
  const match = /^(DOMINGO|SEGUNDA|TERÇA|QUARTA|QUINTA|SEXTA|SÁBADO)(-FEIRA)?$/.exec(line);
  return match ? WEEKDAYS.indexOf(normalizeKey(match[1])) : null;
}

function parseMasses(html) {
  const lines = htmlToLines(html).map((line) => line.replace(HEADING_MARK, '').trim());
  const masses = [];
  const notices = [];
  let day = null;
  let time = null;
  let section = null;
  let liturgy = null;

  for (const line of lines) {
    if (/^SABE DE ALGUM/i.test(line)) {
      break;
    }

    const headerDay = parseDayHeader(line);

    if (headerDay !== null) {
      day = headerDay;
      time = null;
      section = null;
      liturgy = null;
      continue;
    }

    // Lines before the first day are the menu; a lone weekday is a navigation button.
    if (day === null || /^(domingo|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado)(-feira)?$/i.test(line)) {
      continue;
    }

    const timeMatch = /^(\d{1,2})h(\d{2})?\s*:?$/.exec(line);

    if (timeMatch) {
      time = formatTime(timeMatch[1], timeMatch[2]);
      section = null;
      continue;
    }

    if (/^Liturgia de /i.test(line)) {
      liturgy = line.replace(/:$/, '');
      section = null;
      continue;
    }

    if (/^Missas .*do m[eê]s\s*:?$/i.test(line)) {
      section = line.replace(/^Missas\s+/i, '').replace(/\s*:$/, '');
      section = section.charAt(0).toUpperCase() + section.slice(1).toLowerCase();
      continue;
    }

    if (/n[aã]o tem missa/i.test(line)) {
      notices.push({ day, text: line.replace(/^\*/, '').trim() });
      continue;
    }

    const extraNotes = liturgy === 'Liturgia de Domingo' ? [liturgy] : [];

    if (section) {
      // "Paróquia X (Bairro): 5h30 e 19h (observação)"
      const match = /^(.*?)(?::\s*(\d{1,2}h.*))?$/.exec(line);
      const church = parseChurch(match[1]);
      const schedule = match[2] ?? '';
      const scheduleNotes = [...schedule.matchAll(/\(([^)]*)\)/g)].map((item) => item[1]);
      const times = [...schedule.replace(/\([^)]*\)/g, '').matchAll(/(\d{1,2})h(\d{2})?/g)].map((item) =>
        formatTime(item[1], item[2])
      );

      for (const value of times.length ? times : [null]) {
        masses.push({ ...church, day, time: value, notes: [section, ...church.notes, ...scheduleNotes] });
      }
      continue;
    }

    if (time) {
      const church = parseChurch(line);

      if (church.name) {
        masses.push({ ...church, day, time, notes: [...extraNotes, ...church.notes] });
      }
    }
  }

  return { masses: removeRepeated(masses), notices, updatedAt: findUpdatedAt(lines) };
}

/** The list sometimes shows the same mass under its time and again in the monthly section. */
function removeRepeated(masses) {
  const seen = new Set();

  return masses.filter((mass) => {
    const notes = mass.notes.map(normalizeKey).sort().join('|');
    const key = [mass.day, mass.time, normalizeKey(mass.name), mass.neighborhood ?? '', notes].join('#');

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

/** Weekdays mentioned in a schedule line, expanding ranges such as "terça a sexta-feira". */
function parseWeekdays(line) {
  const names = '(domingo|segunda|terca|quarta|quinta|sexta|sabado)s?';
  const text = normalizeKey(line)
    .replace(/ feiras?\b/g, '')
    // "ligar até quinta-feira para agendar" is a booking deadline, not a confession day.
    .replace(new RegExp(`\\b(?:ligar|agendar|marcar) ate (?:o |a )?${names}\\b`, 'g'), '');
  const days = new Set();

  for (const match of text.matchAll(new RegExp(`\\b${names}\\b`, 'g'))) {
    days.add(WEEKDAYS.indexOf(match[1]));
  }

  for (const match of text.matchAll(new RegExp(`\\b${names} (?:a|ao|aos|ate) ${names}\\b`, 'g'))) {
    const end = WEEKDAYS.indexOf(match[2]);

    for (let current = WEEKDAYS.indexOf(match[1]); current !== end; current = (current + 1) % 7) {
      days.add(current);
    }
  }

  return days;
}

/** Days with confessions, or null when the text does not tie them to specific days. */
function resolveConfessionDays(schedule) {
  const days = new Set();

  for (const line of schedule) {
    const lineDays = parseWeekdays(line);

    if (lineDays.size === 0 && /todos os dias|antes d(as?|e cada) (missas?|celebra)/i.test(line)) {
      return null;
    }

    lineDays.forEach((day) => days.add(day));
  }

  return days.size ? [...days].sort((a, b) => a - b) : null;
}

function parseConfessions(html) {
  const lines = htmlToLines(html);
  const blocks = [];

  for (const line of lines) {
    if (line.startsWith(HEADING_MARK)) {
      blocks.push({ name: line.slice(1).trim(), lines: [] });
    } else if (/^(SABE DE ALGUM|Site atualizado)/i.test(line)) {
      blocks.push({ name: '', lines: [] });
    } else if (blocks.length) {
      blocks[blocks.length - 1].lines.push(line);
    }
  }

  const confessions = [];

  for (const block of blocks) {
    const text = block.lines.join('\n');
    const addressMatch = /^Endereço:\s*(.+)$/m.exec(text);
    const scheduleMatch = /^Confiss(?:ões|ão)[^:\n]*:\s*([\s\S]*)$/m.exec(text);

    if (!block.name || !addressMatch || !scheduleMatch) {
      continue;
    }

    const address = addressMatch[1].trim();
    const place = /\s-\s([^,]+?),\s*([^,]+?)\s*-\s*MG\b/.exec(address);
    const phone = /^Telefone[^:\n]*:\s*([()\d\s-]+)/m.exec(text);
    const schedule = scheduleMatch[1]
      .replace(/\s*\(clique aqui[^)]*\)/gi, '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    confessions.push({
      name: block.name,
      address,
      neighborhood: place ? place[1].replace(/\s*\([^)]*\)/, '').split(/\s-\s/).pop().trim() : null,
      city: place ? place[2] : null,
      phone: phone ? phone[1].trim() || null : null,
      days: resolveConfessionDays(schedule),
      schedule,
    });
  }

  return { confessions, updatedAt: findUpdatedAt(lines) };
}

function countAccents(value) {
  return (value.normalize('NFD').match(/[\u0300-\u036f]/g) ?? []).length;
}

/**
 * Fills in neighborhoods the mass list leaves out and unifies their spelling.
 * A neighborhood is only reused when every other mention of that exact name agrees on it.
 */
function reconcileNeighborhoods(masses, confessions) {
  const spelling = new Map();
  const byChurch = new Map();

  for (const item of [...masses, ...confessions]) {
    if (!item.neighborhood) {
      continue;
    }

    const key = normalizeKey(item.neighborhood);
    const current = spelling.get(key);

    if (!current || countAccents(item.neighborhood) > countAccents(current)) {
      spelling.set(key, item.neighborhood);
    }

    const churchKey = normalizeKey(item.name);
    byChurch.set(churchKey, (byChurch.get(churchKey) ?? new Set()).add(key));
  }

  const resolve = (item) => {
    if (item.neighborhood) {
      return spelling.get(normalizeKey(item.neighborhood));
    }

    const suffix = /\s[-–]\s([^-–]+)$/.exec(item.name);
    const fromSuffix = suffix && spelling.get(normalizeKey(suffix[1]));

    if (fromSuffix) {
      return fromSuffix;
    }

    const known = byChurch.get(normalizeKey(item.name));
    return known?.size === 1 ? spelling.get([...known][0]) : null;
  };

  return {
    masses: masses.map((item) => ({ ...item, neighborhood: resolve(item) })),
    confessions: confessions.map((item) => ({ ...item, neighborhood: resolve(item) })),
  };
}

function buildMassTimes(massesHtml, confessionsHtml, now = Date.now()) {
  const parsedMasses = parseMasses(massesHtml);
  const parsedConfessions = parseConfessions(confessionsHtml);

  for (let day = 0; day < 7; day += 1) {
    const count = parsedMasses.masses.filter((mass) => mass.day === day).length;

    if (count < MIN_MASSES_PER_DAY) {
      throw new Error(`Unexpected mass list layout: ${count} masses for ${WEEKDAYS[day]}.`);
    }
  }

  if (parsedConfessions.confessions.length < MIN_CONFESSIONS) {
    throw new Error(`Unexpected confession list layout: ${parsedConfessions.confessions.length} places.`);
  }

  return {
    source: { ...SOURCE, updatedAt: parsedMasses.updatedAt ?? parsedConfessions.updatedAt },
    fetchedAt: new Date(now).toISOString(),
    notices: parsedMasses.notices,
    ...reconcileNeighborhoods(parsedMasses.masses, parsedConfessions.confessions),
  };
}

async function fetchPage(url, fetchImpl) {
  const response = await fetchImpl(url, {
    headers: { Accept: 'text/html' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw Object.assign(new Error(`${url} answered ${response.status}.`), { status: response.status });
  }

  return response.text();
}

/** Loads the schedule at most twice a day and keeps serving the last good copy if the site fails. */
function createMassTimesLoader({ fetchImpl = (...args) => fetch(...args), now = Date.now, onError = () => {} } = {}) {
  let cached = null;
  let refreshAt = 0;
  let pending = null;

  return function loadMassTimes() {
    if (cached && now() < refreshAt) {
      return Promise.resolve(cached);
    }

    pending ??= Promise.all([fetchPage(MASSES_URL, fetchImpl), fetchPage(CONFESSIONS_URL, fetchImpl)])
      .then(([massesHtml, confessionsHtml]) => {
        cached = buildMassTimes(massesHtml, confessionsHtml, now());
        refreshAt = now() + CACHE_TTL_MS;
        return cached;
      })
      .catch((error) => {
        if (!cached) {
          throw error;
        }

        onError(error);
        refreshAt = now() + RETRY_AFTER_FAILURE_MS;
        return cached;
      })
      .finally(() => {
        pending = null;
      });

    return pending;
  };
}

module.exports = {
  SOURCE,
  buildMassTimes,
  createMassTimesLoader,
  parseConfessions,
  parseMasses,
  parseWeekdays,
};
