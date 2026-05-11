const {
  WHATSAPP_MESSAGE_TYPES,
  WHATSAPP_INTERACTIVE_TYPES
} = require('../constants/enums');

const getFirstChangeValue = (payload) => {
  return payload?.entry?.[0]?.changes?.[0]?.value || null;
};

const extractIncomingMessage = (payload) => {
  const value = getFirstChangeValue(payload);
  const message = value?.messages?.[0] || null;

  if (!message) {
    return null;
  }

  const contact = value?.contacts?.[0] || {};
  const profileName = contact?.profile?.name || '';

  let normalized = {
    messageId: message.id,
    from: message.from,
    profileName,
    type: message.type,
    text: null,
    buttonReplyId: null,
    buttonReplyTitle: null,
    listReplyId: null,
    listReplyTitle: null
  };

  if (message.type === WHATSAPP_MESSAGE_TYPES.TEXT) {
    normalized.text = message.text?.body?.trim() || '';
  }

  if (message.type === WHATSAPP_MESSAGE_TYPES.BUTTON) {
    normalized.buttonReplyId = message.button?.payload || null;
    normalized.buttonReplyTitle = message.button?.text || null;
  }

  if (message.type === WHATSAPP_MESSAGE_TYPES.INTERACTIVE) {
    const interactiveType = message.interactive?.type;

    if (interactiveType === WHATSAPP_INTERACTIVE_TYPES.BUTTON_REPLY) {
      normalized.buttonReplyId = message.interactive?.button_reply?.id || null;
      normalized.buttonReplyTitle = message.interactive?.button_reply?.title || null;
    }

    if (interactiveType === WHATSAPP_INTERACTIVE_TYPES.LIST_REPLY) {
      normalized.listReplyId = message.interactive?.list_reply?.id || null;
      normalized.listReplyTitle = message.interactive?.list_reply?.title || null;
    }
  }

  return normalized;
};

const isTextGreeting = (message) => {
  const text = (message?.text || '').trim().toLowerCase();
  return ['hi', 'hello', 'hey', 'book', 'start', 'menu'].includes(text);
};

module.exports = {
  getFirstChangeValue,
  extractIncomingMessage,
  isTextGreeting
};
