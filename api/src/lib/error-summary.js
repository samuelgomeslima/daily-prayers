// Describes an error without repeating anything that a person typed. The message of an error may
// quote it: a JSON error shows part of the text, Postgres shows the value it refused and Groq may
// send the question back. So the message never goes out. Only known shapes do.
// The app uses this file too, through utils/error-report.ts.

const NAME = /^[A-Za-z]{1,40}$/;
const CODE = /^[A-Z][A-Z0-9_]{2,39}$|^[0-9][A-Z0-9]{4}$/;
const FILE_POSITION = /([\w.-]{1,80}\.(?:js|jsx|ts|tsx|bundle)):(\d{1,7}):(\d{1,7})\)?$/;

/** Messages of the JavaScript engines and of React, which only quote names from the code. */
const ENGINE_MESSAGES = [
  /^Cannot (?:read|set) properties of (?:undefined|null) \((?:reading|setting) '[\w$]{1,60}'\)$/,
  /^[\w$.]{1,80} is not (?:a function|a constructor|defined|iterable|an object)$/,
  /^(?:undefined|null) is not an object \(evaluating '[\w$.]{1,80}'\)$/,
  /^Minified React error #\d{1,4}(?=;)/,
  /^Maximum call stack size exceeded$/,
];

function engineMessage(message) {
  for (const pattern of ENGINE_MESSAGES) {
    const match = typeof message === 'string' ? pattern.exec(message) : null;

    if (match) {
      return match[0];
    }
  }

  return null;
}

/** The first file of the app in the stack, as "file.js:line:column". */
function positionOf(stack) {
  if (typeof stack !== 'string') {
    return null;
  }

  for (const line of stack.split('\n')) {
    // The stack starts with the message, which is not a frame.
    const isFrame = /^\s+at /.test(line) || /^[\w$.<>/[\] ]*@\S+$/.test(line);
    const match = isFrame ? FILE_POSITION.exec(line.trim()) : null;

    if (match) {
      return `${match[1]}:${match[2]}:${match[3]}`;
    }
  }

  return null;
}

/** "error" is whatever was thrown or returned, or the HTTP status of an unexpected answer. */
function summarizeError(error) {
  const status = typeof error === 'number' ? error : error?.status;
  const code = [error?.code, error?.cause?.code].find(
    (value) => typeof value === 'string' && CODE.test(value),
  );

  return [
    typeof error?.name === 'string' && NAME.test(error.name) ? error.name : null,
    engineMessage(error?.message),
    Number.isInteger(status) && status >= 100 && status <= 599 ? `status ${status}` : null,
    code ? `code ${code}` : null,
    positionOf(error?.stack),
  ]
    .filter(Boolean)
    .join(', ');
}

module.exports = { summarizeError };
