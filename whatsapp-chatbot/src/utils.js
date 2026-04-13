/**
 * Shared utilities for the chatbot flows.
 */

/** Extract the button/list reply ID from an incoming WhatsApp message */
function getReplyId(message) {
  if (message.type === 'interactive') {
    return (
      message.interactive?.button_reply?.id ||
      message.interactive?.list_reply?.id ||
      ''
    );
  }
  return '';
}

/** Extract the human-readable text from a button/list reply or a plain text message */
function getReplyText(message) {
  if (message.type === 'interactive') {
    return (
      message.interactive?.button_reply?.title ||
      message.interactive?.list_reply?.title ||
      ''
    );
  }
  return message.text?.body || '';
}

/**
 * Returns the next N weekdays (skips Saturday, index 6) as an array of:
 *   { id: string, title: string (e.g. "יום שני"), date: string (e.g. "14/4") }
 */
function getAvailableDays(count = 4) {
  const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
  const days = [];
  const today = new Date();
  let offset = 1;

  while (days.length < count) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    offset++;
    if (d.getDay() === 6) continue; // skip Shabbat
    const dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
    days.push({
      id: String(offset),
      title: `יום ${DAY_NAMES[d.getDay()]}`,
      date: dateStr,
    });
  }
  return days;
}

module.exports = { getReplyId, getReplyText, getAvailableDays };
