const DEFAULT_MODEL = 'gpt-6-luna';
const DEFAULT_ALLOWED_MODELS = ['gpt-6-luna', 'gpt-6.1-terra'];
const DEFAULT_TRANSCRIBE_MODEL = 'gpt-transcribe';

// GPT-6 models reject sampling parameters (temperature, top_p) while reasoning is on,
// so requests set only the effort. "low" is accepted by every model listed above.
const REASONING_EFFORT = 'low';

function readSetting(name) {
  const value = process.env[name];
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/**
 * Picks the model for a request. `defaultSetting` names the app setting that holds the
 * default model. Clients may only choose from OPENAI_ALLOWED_MODELS (comma separated);
 * any other value falls back to the default, so older app versions keep working.
 */
function resolveModel(requestedModel, defaultSetting) {
  const configured = readSetting('OPENAI_ALLOWED_MODELS');
  const allowed = configured
    ? configured.split(',').map((model) => model.trim()).filter(Boolean)
    : DEFAULT_ALLOWED_MODELS;

  if (typeof requestedModel === 'string' && allowed.includes(requestedModel)) {
    return requestedModel;
  }

  return readSetting(defaultSetting) ?? DEFAULT_MODEL;
}

function resolveTranscribeModel() {
  return readSetting('OPENAI_TRANSCRIBE_MODEL') ?? DEFAULT_TRANSCRIBE_MODEL;
}

module.exports = {
  DEFAULT_MODEL,
  REASONING_EFFORT,
  resolveModel,
  resolveTranscribeModel,
};
