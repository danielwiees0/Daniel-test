/**
 * Conversation Manager
 *
 * Orchestrates the entire conversation lifecycle:
 *   1. Look up (or create) the conversation state for an incoming phone number.
 *   2. Route the message to the appropriate flow and step.
 *   3. Persist the updated state.
 *   4. Trigger the next step's send() to reply to the user.
 */

const store   = require('./storage/inMemory');
const api     = require('./whatsappApi');
const config  = require('./config');
const { getReplyText } = require('./utils');

const FLOWS = {
  events:     require('./flows/events'),
  realEstate: require('./flows/realEstate'),
};

// ── Special commands ──────────────────────────────────────────────────────────

const RESTART_KEYWORDS = ['התחל מחדש', 'restart', '/restart', 'reset', '/reset', 'מחדש'];

// ── Public interface ──────────────────────────────────────────────────────────

/**
 * Entry point called for every incoming WhatsApp message.
 *
 * @param {string} phone   – E.164 phone number (e.g. "972501234567")
 * @param {string} name    – Contact display name from WhatsApp (may be empty)
 * @param {object} message – Raw message object from the webhook payload
 */
async function handleMessage(phone, name, message) {
  // ── Restart command ────────────────────────────────────────────────────────
  const text = getReplyText(message).trim();
  if (RESTART_KEYWORDS.some((kw) => text.toLowerCase() === kw.toLowerCase())) {
    store.delete(phone);
    await _startConversation(phone, name, detectFlow(text));
    return;
  }

  let conv = store.get(phone);

  // ── Brand-new visitor ──────────────────────────────────────────────────────
  if (!conv) {
    await _startConversation(phone, name, detectFlow(text));
    return;
  }

  // ── Active conversation ────────────────────────────────────────────────────
  const flow    = FLOWS[conv.flow] || FLOWS.events;
  const stepDef = flow.steps[conv.step];

  if (!stepDef) {
    // Unknown / already-completed state → gentle response
    await api.sendText(phone, `תודה על הפנייה! 😊\nנציג שלנו ייצור איתך קשר בהקדם.\nלהתחיל שיחה חדשה שלח *התחל מחדש*.`);
    return;
  }

  // Process the user's reply
  const result = stepDef.handle(message, { ...conv, name });

  // Persist updated data
  conv = store.save(phone, {
    data: { ...conv.data, ...(result.data || {}) },
    step: result.nextStep || conv.step,
  });

  // Send the next step's message
  const nextStepDef = flow.steps[conv.step];
  if (nextStepDef) {
    await nextStepDef.send(phone, { ...conv, name }, api, config);
  }
}

// ── Internal helpers ──────────────────────────────────────────────────────────

async function _startConversation(phone, name, flowName = 'events') {
  const flow = FLOWS[flowName] || FLOWS.events;
  const conv = store.create(phone, flowName);
  conv.step  = flow.INITIAL_STEP;
  store.save(phone, { step: flow.INITIAL_STEP });

  const firstStep = flow.steps[flow.INITIAL_STEP];
  if (firstStep) {
    await firstStep.send(phone, { ...conv, name }, api, config);
  }
}

/**
 * Very simple heuristic: if the first message mentions "נדל"ן", route to that flow.
 * Otherwise default to events.
 */
function detectFlow(text = '') {
  const lower = text.toLowerCase();
  if (/נדל"ן|נדלן|דירה|דירות|נכס|שכיר/.test(lower)) return 'realEstate';
  return 'events';
}

module.exports = { handleMessage };
