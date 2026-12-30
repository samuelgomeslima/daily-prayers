const { app } = require('@azure/functions');

const { DEFAULT_LANGUAGE, LANGUAGE_NAMES } = require('../lib/language');
const { CHAPLET_IDS, answer, planRecord } = require('../lib/siri');
const { callDatabase } = require('../lib/supabase');

const KEY = /^[0-9a-f]{64}$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * Records a chaplet or a practice, for a shortcut that Siri runs. It is a GET because then the
 * shortcut only needs the link, and the answer is always a sentence, which Siri reads aloud.
 */
async function handleSiri(request, context) {
  const { searchParams } = new URL(request.url);
  const asked = { chaplet: searchParams.get('chaplet'), practice: searchParams.get('practice') };
  const key = searchParams.get('key') ?? '';
  const lang = searchParams.get('lang') ?? '';
  const language = Object.hasOwn(LANGUAGE_NAMES, lang) ? lang : DEFAULT_LANGUAGE;

  const say = (name, title) => ({
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    body: answer(language, name, title),
  });

  const isKnown = asked.chaplet
    ? CHAPLET_IDS.includes(asked.chaplet)
    : UUID.test(asked.practice ?? '');

  if (!KEY.test(key) || !isKnown) {
    return say('badLink');
  }

  try {
    const plan = await callDatabase('siri_plan', { p_key: key });

    if (!plan) {
      return say('unknownKey');
    }

    const { reason, title, record } = planRecord(asked, plan);

    if (reason) {
      return say(reason, title);
    }

    const isNew = await callDatabase('siri_record', { p_key: key, ...record });

    if (!isNew) {
      return say('repeated');
    }

    return record.p_chaplet_id
      ? say(record.p_practice_id ? 'chapletInPlan' : 'chaplet')
      : say('practice', title);
  } catch (error) {
    context.error('Failed to record what Siri asked.', error);
    return say('failed');
  }
}

app.http('siri', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'siri',
  handler: handleSiri,
});

module.exports = { handleSiri };
