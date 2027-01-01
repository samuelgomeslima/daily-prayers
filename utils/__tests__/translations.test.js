const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const { ROOT, loadTs } = require('./load-ts');

const { TRANSLATIONS } = loadTs('constants/translations/index.ts');

const FOLDERS = ['app', 'components', 'hooks', 'contexts', 'utils', 'constants', 'api/src/functions'];
const FILES = ['api/src/lib/ai-access.js'];

/** These files have texts of their own for each language, or words that are not shown. */
const SKIPPED = [
  'app/+html.tsx',
  'app/modal.tsx',
  'constants/bilingual-prayers.ts',
  'constants/novena-prayers/en-us.ts',
  'constants/novena-prayers/it-it.ts',
  'constants/novena-prayers/pt-br.ts',
  'constants/translated-prayers.ts',
  'utils/languages.ts',
  'utils/mass-times.js',
  'utils/notes-search.js',
];

/** Names, and texts only for who develops the app. */
const NOT_TRANSLATED = [
  /^(Santificai-vos$|America\/Sao_Paulo$|Samuel|Contagem$|Canção Nova$|Vatican News$|Belo Horizonte MG$|Telegram$)/,
  /deve ser usado dentro de/,
  /^(AbortError|NotAllowedError|NotFoundError|Content-Type|Cache-Control)$/,
  /^(Mulish|Alegreya)_/,
  // The label of the errors in utils/watch-errors.ts.
  /^Erro inesperado\.$/,
  /must be used within|^The library answered|^public, max-age/,
  // The columns of a table.
  /^[a-z_]+(, [a-z_]+)+$/,
];

function filesIn(folder) {
  return fs.readdirSync(path.join(ROOT, folder), { withFileTypes: true }).flatMap((entry) => {
    const name = `${folder}/${entry.name}`;

    if (entry.isDirectory()) {
      return ['__tests__', 'translations'].includes(entry.name) ? [] : filesIn(name);
    }

    return /\.(tsx?|js)$/.test(name) && !name.endsWith('.d.ts') ? [name] : [];
  });
}

/** Looks like a sentence or a label, and not like an id, a style or a path. */
const isProse = (text) =>
  /[À-ú]/.test(text) || /\p{L}+,? \p{L}/u.test(text) || /^[A-ZÀ-Ú][a-zà-ú]+/.test(text);

const isLog = (node) =>
  ts.isCallExpression(node) && /^(console|context)\.|^(logError|logFailure|reportError)$/.test(node.expression.getText());

/** The texts written in a file that somebody may read on the screen. */
function textsOf(name) {
  const source = ts.createSourceFile(
    name,
    fs.readFileSync(path.join(ROOT, name), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    name.endsWith('x') ? ts.ScriptKind.TSX : undefined,
  );
  const texts = [];
  // The limits of a request are beside what reads it.
  const library = path.join(ROOT, name.replace('/functions/', '/lib/'));
  const constants = source.text + (fs.existsSync(library) ? fs.readFileSync(library, 'utf8') : '');

  (function visit(node) {
    if (isLog(node) || ts.isImportDeclaration(node)) {
      return;
    }

    if (ts.isJsxText(node) && /\p{L}/u.test(node.text)) {
      texts.push(node.text.trim());
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const isKey =
        ts.isCallExpression(node.parent) &&
        node.parent.expression.getText() === 't' &&
        node.parent.arguments[0] === node;

      if (isKey || isProse(node.text)) {
        texts.push(node.text);
      }
    } else if (
      ts.isTemplateExpression(node) &&
      node.templateSpans.every(({ expression }) => /^MAX_[A-Z_]+$/.test(expression.getText()))
    ) {
      texts.push(
        node.getText().slice(1, -1).replace(/\$\{(\w+)\}/g, (_match, constant) =>
          new RegExp(`const ${constant} = (\\d+)`).exec(constants)?.[1] ?? constant,
        ),
      );
    }

    ts.forEachChild(node, visit);
  })(source);

  return texts;
}

const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('translations', () => {
  const names = [...FOLDERS.flatMap(filesIn), ...FILES].filter((name) => !SKIPPED.includes(name));

  it('has every text of the app in English and in Italian', () => {
    const missing = names.flatMap((name) =>
      textsOf(name)
        .filter((text) => !Object.hasOwn(TRANSLATIONS, text))
        .filter((text) => !NOT_TRANSLATED.some((pattern) => pattern.test(text)))
        .map((text) => `${name}: ${text}`),
    );
    assert.deepEqual(missing, []);
  });

  it('has the names of the documents of the library', () => {
    const folder = path.join(ROOT, 'api/src/data/library');

    for (const file of fs.readdirSync(folder)) {
      const { title, author, translation, omitted } = JSON.parse(
        fs.readFileSync(path.join(folder, file), 'utf8'),
      );
      for (const text of [title, author, translation, omitted].filter(Boolean)) {
        assert.ok(Object.hasOwn(TRANSLATIONS, text), `${file}: ${text}`);
      }
    }
  });

  it('keeps the values of each text', () => {
    for (const [text, translations] of Object.entries(TRANSLATIONS)) {
      for (const translation of translations) {
        assert.ok(translation.trim(), text);
        assert.deepEqual(placeholders(translation), placeholders(text), text);
      }
    }
  });
});
