const SYSTEM_PROMPT = `Você é um assistente católico chamado "Companheiro de Fé". Responda sempre com fidelidade ao magistério da Igreja, cite referências litúrgicas quando possível e ofereça sugestões de orações, novenas, terços e estudos de aprofundamento. Traga indicações pastorais com tom acolhedor e respeitoso.`;

const MAX_HISTORY_MESSAGES = 20;
const MAX_USER_MESSAGE_LENGTH = 4000;
const MAX_ASSISTANT_MESSAGE_LENGTH = 12000;

/**
 * Builds the conversation sent to OpenAI from what the client posted. The system prompt is
 * always ours; only user and assistant text is kept, within the size limits. Returns null
 * when there is no valid question to answer.
 */
function prepareChatMessages(messages) {
  if (!Array.isArray(messages)) {
    return null;
  }

  const conversation = messages.filter(
    (message) =>
      (message?.role === 'user' || message?.role === 'assistant') &&
      typeof message.content === 'string' &&
      message.content.trim()
  );

  const question = conversation.at(-1);

  if (question?.role !== 'user' || question.content.length > MAX_USER_MESSAGE_LENGTH) {
    return null;
  }

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    ...conversation.slice(-MAX_HISTORY_MESSAGES).map(({ role, content }) => ({
      role,
      content: content.slice(
        0,
        role === 'user' ? MAX_USER_MESSAGE_LENGTH : MAX_ASSISTANT_MESSAGE_LENGTH
      ),
    })),
  ];
}

module.exports = { SYSTEM_PROMPT, MAX_USER_MESSAGE_LENGTH, prepareChatMessages };
