const axios = require('axios');
const config = require('./config');

const client = axios.create({
  baseURL: config.WHATSAPP_API_URL,
  headers: {
    Authorization: `Bearer ${config.WHATSAPP_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

async function sendRequest(payload) {
  try {
    const res = await client.post('', payload);
    return res.data;
  } catch (err) {
    const detail = err.response?.data || err.message;
    console.error('[WhatsApp API Error]', JSON.stringify(detail, null, 2));
    throw err;
  }
}

// ── Text message ──────────────────────────────────────────────────────────────

async function sendText(to, text) {
  return sendRequest({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { preview_url: false, body: text },
  });
}

// ── Interactive buttons (max 3) ───────────────────────────────────────────────

async function sendButtons(to, bodyText, buttons, headerText = null, footerText = null) {
  const interactive = {
    type: 'button',
    body: { text: bodyText },
    action: {
      buttons: buttons.map((b) => ({
        type: 'reply',
        reply: { id: b.id, title: b.title },
      })),
    },
  };
  if (headerText) interactive.header = { type: 'text', text: headerText };
  if (footerText) interactive.footer = { text: footerText };

  return sendRequest({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive,
  });
}

// ── Interactive list (up to 10 rows) ─────────────────────────────────────────

async function sendList(to, bodyText, buttonLabel, sections, headerText = null, footerText = null) {
  const interactive = {
    type: 'list',
    body: { text: bodyText },
    action: {
      button: buttonLabel,
      sections,
    },
  };
  if (headerText) interactive.header = { type: 'text', text: headerText };
  if (footerText) interactive.footer = { text: footerText };

  return sendRequest({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive,
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Mark a message as read */
async function markRead(messageId) {
  return sendRequest({
    messaging_product: 'whatsapp',
    status: 'read',
    message_id: messageId,
  });
}

module.exports = { sendText, sendButtons, sendList, markRead };
