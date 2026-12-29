/**
 * The languages of the app, as in utils/languages.ts, each with its name for the prompts, which
 * are written in Portuguese.
 */
const LANGUAGE_NAMES = {
  'pt-BR': 'português do Brasil',
  'en-US': 'inglês dos Estados Unidos',
  'it-IT': 'italiano',
};

const DEFAULT_LANGUAGE = 'pt-BR';

/** The language in which to answer. Versions of the app that do not tell it are in Portuguese. */
function readLanguage(request) {
  const language = request.headers.get('x-language');
  return Object.hasOwn(LANGUAGE_NAMES, language ?? '') ? language : DEFAULT_LANGUAGE;
}

module.exports = { DEFAULT_LANGUAGE, LANGUAGE_NAMES, readLanguage };
