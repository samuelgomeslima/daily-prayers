// Lets a test require the TypeScript files of the app, with their "@/" imports.
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..', '..');
const resolve = Module._resolveFilename;

Module._resolveFilename = (request, ...rest) =>
  resolve(request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);

require.extensions['.ts'] = (loaded, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  loaded._compile(outputText, filename);
};

module.exports = { ROOT, loadTs: (name) => require(path.join(ROOT, name)) };
