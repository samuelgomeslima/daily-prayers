const { randomUUID } = require('node:crypto');

// What a shortcut run by Siri marks. The rules are the ones of the app, in utils/life-plan.ts and
// utils/rosary-counters.ts, which this folder cannot import. The test compares the two.

const DAILY_CHAPLET = 'rosary';
const FULL_ROSARY = 'dominican-rosary';

const CHAPLET_WORDS = [
  [/misericordia|mercy/, 'divine-mercy-chaplet'],
  [/sao jose|(saint|st\.?) joseph|san giuseppe/, 'saint-joseph-chaplet'],
  [/imaculado|immaculate|immacolato/, 'immaculate-heart-chaplet'],
  [/bizantin|byzantine|chotki/, 'byzantine-chaplet'],
  [/terco missionario|missionary|rosario missionario/, 'missionary-chaplet'],
];

const CHAPLET = /\b(terco|chaplet|coroncina|corona|rosario|rosary)\b/;
const FULL = /\bros\u00e1rio\b|\b(full|whole|complete) rosary\b|\brosario (completo|intero)\b/;

const CHAPLET_IDS = [DAILY_CHAPLET, FULL_ROSARY, ...CHAPLET_WORDS.map(([, id]) => id)];

/** The chaplet that the title of a practice asks for, or null. */
function chapletOfTitle(title) {
  const written = title.normalize('NFC').toLowerCase();
  const text = written.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (!CHAPLET.test(text)) {
    return null;
  }

  const known = CHAPLET_WORDS.find(([words]) => words.test(text));
  return known?.[1] ?? (FULL.test(written) && !/\bterco\b/.test(text) ? FULL_ROSARY : DAILY_CHAPLET);
}

const weekdayOf = (day) => new Date(`${day}T12:00:00Z`).getUTCDay();

function isDueOn({ frequency, weekdays }, day) {
  return frequency !== 'weekly' || weekdays.length === 0 || weekdays.includes(weekdayOf(day));
}

/** The first day in which a mark already fulfils the practice today. */
function periodStart({ frequency, weekdays }, today) {
  if (frequency === 'monthly') {
    return `${today.slice(0, 7)}-01`;
  }

  if (frequency === 'weekly' && weekdays.length === 0) {
    const date = new Date(`${today}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() - date.getUTCDay());
    return date.toISOString().slice(0, 10);
  }

  return today;
}

function isDone(practice, plan) {
  const days = practice.tracker
    ? plan[practice.tracker]
    : plan.marks.filter((mark) => mark.practice_id === practice.id).map((mark) => mark.done_on);
  const start = periodStart(practice, plan.today);
  return days.some((day) => day >= start && day <= plan.today);
}

/** The order of the life plan on the screen: due today, once a week, once a month. */
function comparePractices(a, b) {
  const group = ({ frequency, weekdays }) =>
    frequency === 'monthly' ? 2 : frequency === 'weekly' && weekdays.length === 0 ? 1 : 0;
  return (
    group(a) - group(b) ||
    (a.time_of_day ?? '99').localeCompare(b.time_of_day ?? '99') ||
    Date.parse(a.created_at) - Date.parse(b.created_at) ||
    a.title.localeCompare(b.title)
  );
}

/** The same id that the app gives, so that unmarking the practice there also takes the chaplet away. */
const planChapletId = (practiceId, day) =>
  `${practiceId.slice(0, -8)}${day.replaceAll('-', '')}`;

/**
 * Decides what to record. "asked" has the id of a chaplet or of a practice. Returns what
 * siri_record() takes, without the key, or the reason not to record: "removed", "notToday", "done".
 */
function planRecord(asked, plan) {
  const day = plan.today;
  let practice;
  let chaplet = null;

  if (asked.chaplet) {
    chaplet = asked.chaplet;
    // As in the app, marking the practice that waits for this chaplet is what counts it.
    practice = plan.practices
      .filter((other) => !other.tracker && chapletOfTitle(other.title) === chaplet)
      .filter((other) => isDueOn(other, day) && !isDone(other, plan))
      .sort(comparePractices)[0];
  } else {
    practice = plan.practices.find(({ id }) => id === asked.practice);

    if (!practice) {
      return { reason: 'removed' };
    }

    if (!isDueOn(practice, day)) {
      return { reason: 'notToday', title: practice.title };
    }

    if (isDone(practice, plan)) {
      return { reason: 'done', title: practice.title };
    }

    chaplet = practice.tracker ? null : chapletOfTitle(practice.title);
  }

  return {
    title: practice?.title,
    record: {
      p_day: day,
      p_practice_id: practice?.id ?? null,
      p_chaplet_id: chaplet,
      p_quantity: chaplet === FULL_ROSARY ? 4 : 1,
      p_completion_id: practice ? planChapletId(practice.id, day) : randomUUID(),
    },
  };
}

/** What Siri says. */
const ANSWERS = {
  'pt-BR': {
    chaplet: 'Terço registrado.',
    chapletInPlan: 'Terço registrado e marcado no plano de vida.',
    repeated: 'Este terço acabou de ser registrado. Não contei de novo.',
    practice: 'Registrado: {title}.',
    done: '{title} já estava registrado.',
    notToday: '{title} não está no seu plano de hoje.',
    removed: 'Esta prática não está mais no seu plano de vida.',
    unknownKey: 'Este atalho não vale mais. Copie o link de novo no app.',
    badLink: 'O link deste atalho está incompleto. Copie de novo no app.',
    failed: 'Não consegui registrar agora. Tente de novo daqui a pouco.',
  },
  'en-US': {
    chaplet: 'Rosary recorded.',
    chapletInPlan: 'Rosary recorded and marked in your plan of life.',
    repeated: 'This rosary was recorded just now. I did not count it again.',
    practice: 'Recorded: {title}.',
    done: '{title} was already recorded.',
    notToday: '{title} is not in your plan for today.',
    removed: 'This practice is no longer in your plan of life.',
    unknownKey: 'This shortcut is no longer valid. Copy the link again in the app.',
    badLink: 'The link of this shortcut is incomplete. Copy it again in the app.',
    failed: 'I could not record it now. Try again in a little while.',
  },
  'it-IT': {
    chaplet: 'Rosario registrato.',
    chapletInPlan: 'Rosario registrato e segnato nel piano di vita.',
    repeated: 'Questo rosario è appena stato registrato. Non l’ho contato di nuovo.',
    practice: 'Registrato: {title}.',
    done: '{title}: era già registrato.',
    notToday: '{title} non è nel tuo piano di oggi.',
    removed: 'Questa pratica non è più nel tuo piano di vita.',
    unknownKey: 'Questo comando non è più valido. Copia di nuovo il link nell’app.',
    badLink: 'Il link di questo comando è incompleto. Copialo di nuovo nell’app.',
    failed: 'Non sono riuscito a registrare adesso. Riprova tra poco.',
  },
};

const answer = (language, name, title = '') => ANSWERS[language][name].replace('{title}', () => title);

module.exports = { CHAPLET_IDS, answer, chapletOfTitle, planRecord };
