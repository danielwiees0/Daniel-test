/**
 * Webhook Handler
 *
 * Parses the raw Meta webhook payload and dispatches each message to
 * the conversation manager.
 */

const api     = require('./whatsappApi');
const manager = require('./conversationManager');

// Message types we actively process
const SUPPORTED_TYPES = new Set(['text', 'interactive', 'button']);

/**
 * GET /webhook – Meta webhook verification challenge
 */
function verifyWebhook(req, res, verifyToken) {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('[Webhook] Verified successfully');
    return res.status(200).send(challenge);
  }
  console.warn('[Webhook] Verification failed – token mismatch');
  return res.sendStatus(403);
}

/**
 * POST /webhook – incoming messages & status updates
 */
async function handleWebhook(req, res) {
  // Always acknowledge immediately (Meta requires < 5 s response)
  res.sendStatus(200);

  const body = req.body;
  if (body.object !== 'whatsapp_business_account') return;

  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      if (change.field !== 'messages') continue;

      const value    = change.value;
      const contacts = value.contacts || [];
      const messages = value.messages || [];

      for (const msg of messages) {
        if (!SUPPORTED_TYPES.has(msg.type)) continue;

        const phone   = msg.from;
        const contact = contacts.find((c) => c.wa_id === phone);
        const name    = contact?.profile?.name || '';

        // Mark as read (best-effort)
        api.markRead(msg.id).catch(() => {});

        try {
          await manager.handleMessage(phone, name, msg);
        } catch (err) {
          console.error(`[Webhook] Error handling message from ${phone}:`, err.message);
        }
      }
    }
  }
}

module.exports = { verifyWebhook, handleWebhook };
