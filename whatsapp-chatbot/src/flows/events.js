/**
 * Events lead-warming flow (Hebrew)
 * Handles: weddings, corporate events, bar/bat mitzvahs, birthdays, and more.
 *
 * Each step object has two async methods:
 *   send(phone, state, api, config)   – sends the next message to the user
 *   handle(message, state)            – parses the user's reply
 *                                       returns { data, nextStep }
 */

const { getReplyId, getReplyText, getAvailableDays } = require('../utils');

// ── Step definitions ──────────────────────────────────────────────────────────

const WAITING_EVENT_TYPE = {
  async send(phone, state, api, config) {
    await api.sendText(
      phone,
      `שלום${state.name ? ` ${state.name}` : ''}! 👋\n\nברוכים הבאים ל*${config.BUSINESS_NAME}* 🎊\n\nאני כאן כדי לעזור לך לתכנן אירוע שכולם ידברו עליו! ✨\n\nעל איזה סוג אירוע אתה חושב?`
    );
    await api.sendButtons(
      phone,
      'בחר את סוג האירוע:',
      [
        { id: 'wedding',  title: '💒 חתונה' },
        { id: 'business', title: '🏢 אירוע עסקי' },
        { id: 'other',    title: '🎉 אירוע אחר' },
      ]
    );
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message).toLowerCase();
    let eventType = 'אירוע';
    if (id === 'wedding'  || /חתונ/.test(text))       eventType = 'חתונה';
    else if (id === 'business' || /עסקי|חברה/.test(text)) eventType = 'אירוע עסקי';
    else if (text)                                        eventType = text;
    return { data: { eventType }, nextStep: 'WAITING_EVENT_DATE' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_EVENT_DATE = {
  async send(phone, state, api) {
    const et = state.data.eventType || 'האירוע';
    await api.sendButtons(
      phone,
      `נהדר! *${et}* – זה יהיה מדהים! 🌟\n\nמתי אתם מתכננים לקיים את האירוע?`,
      [
        { id: 'soon',     title: '📅 תוך חצי שנה' },
        { id: 'year',     title: '🗓️ עוד כשנה' },
        { id: 'flexible', title: '🤷 גמיש / לא ידוע' },
      ]
    );
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message).toLowerCase();
    const timelines = { soon: 'תוך חצי שנה', year: 'עוד כשנה', flexible: 'טרם נקבע' };
    const timeline = timelines[id] || text || 'טרם נקבע';
    return { data: { timeline }, nextStep: 'WAITING_GUESTS' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_GUESTS = {
  async send(phone, _state, api) {
    await api.sendButtons(
      phone,
      `מעולה! 📅\n\nכמה אורחים אתם מתכננים להזמין?`,
      [
        { id: 'small',  title: 'עד 100 אורחים' },
        { id: 'medium', title: '100 – 300 אורחים' },
        { id: 'large',  title: '300+ אורחים' },
      ]
    );
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message).toLowerCase();
    const sizes = { small: 'עד 100', medium: '100–300', large: '300+' };
    const guests = sizes[id] || text || 'לא ידוע';
    return { data: { guests }, nextStep: 'WAITING_BUDGET' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_BUDGET = {
  async send(phone, state, api) {
    const guests = state.data.guests || '';
    await api.sendButtons(
      phone,
      `${guests ? `${guests} אורחים – ` : ''}תענוג! 🎊\n\nמה התקציב המשוער לאירוע?\n_(כולל מקום, קייטרינג, מוזיקה וכו\')_`,
      [
        { id: 'budget_low',    title: 'עד ₪50,000' },
        { id: 'budget_mid',    title: '₪50,000 – ₪150,000' },
        { id: 'budget_high',   title: '₪150,000+' },
      ]
    );
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message).toLowerCase();
    const budgets = {
      budget_low:  'עד ₪50,000',
      budget_mid:  '₪50,000–₪150,000',
      budget_high: '₪150,000+',
    };
    const budget = budgets[id] || text || 'לא ידוע';
    return { data: { budget }, nextStep: 'WAITING_NAME' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_NAME = {
  async send(phone, state, api, config) {
    const { eventType = 'האירוע', guests = '', budget = '' } = state.data;
    await api.sendText(
      phone,
      `מצוין! 🎯 בהתבסס על מה ששיתפת:\n\n` +
      `📌 סוג: *${eventType}*\n` +
      `👥 אורחים: *${guests || 'לא צוין'}*\n` +
      `💰 תקציב: *${budget || 'לא צוין'}*\n\n` +
      `יש לנו חבילות שיתאימו לכם בדיוק 🌟\n\n` +
      `כדי שנוכל לשלוח לך הצעה מותאמת אישית – *מה השם שלך?*`
    );
  },
  handle(message) {
    const name = getReplyText(message).trim();
    if (!name) return { data: {}, nextStep: 'WAITING_NAME' }; // re-ask
    return { data: { leadName: name }, nextStep: 'WAITING_MEETING_DAY' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_MEETING_DAY = {
  async send(phone, state, api) {
    const name = state.data.leadName || 'חבר/ה';
    const days = getAvailableDays(4);

    await api.sendList(
      phone,
      `תודה *${name}*! 😊\n\nנשמח לסדר לך שיחת ייעוץ חינמית של 20 דקות עם המומחה שלנו 🎯\n\nאיזה יום מתאים לך?`,
      'בחר יום',
      [
        {
          title: 'ימים פנויים',
          rows: days.map((d) => ({
            id: `day_${d.id}`,
            title: d.title,
            description: d.date,
          })),
        },
      ],
      'קביעת פגישה חינמית',
      'שיחה של 20 דקות ללא עלות'
    );
  },
  handle(message) {
    const id    = getReplyId(message);
    const title = getReplyText(message);
    return { data: { meetingDay: title || id }, nextStep: 'WAITING_MEETING_TIME' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_MEETING_TIME = {
  async send(phone, state, api) {
    const day = state.data.meetingDay || 'היום שבחרת';
    await api.sendButtons(
      phone,
      `מעולה! *${day}* ✅\n\nמה השעה הנוחה לך לשיחה?`,
      [
        { id: 'morning',   title: '☀️ בוקר 09:00–11:00' },
        { id: 'afternoon', title: '🌤️ צהריים 12:00–14:00' },
        { id: 'evening',   title: '🌆 אחה"צ 16:00–18:00' },
      ]
    );
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message);
    const times = {
      morning:   '09:00–11:00',
      afternoon: '12:00–14:00',
      evening:   '16:00–18:00',
    };
    const meetingTime = times[id] || text || 'שעה גמישה';
    return { data: { meetingTime }, nextStep: 'CONFIRM' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const CONFIRM = {
  async send(phone, state, api, config) {
    const { leadName = 'חבר/ה', eventType = 'האירוע', meetingDay = '', meetingTime = '' } = state.data;
    await api.sendText(
      phone,
      `✅ *הכל מסודר, ${leadName}!*\n\n` +
      `קבענו לך שיחת ייעוץ חינמית:\n\n` +
      `📅 יום: *${meetingDay}*\n` +
      `⏰ שעה: *${meetingTime}*\n` +
      `🎯 נושא: *${eventType}*\n\n` +
      `נציג שלנו יצלצל אליך בדיוק בשעה הזו 📞\n\n` +
      `לכל שאלה דחופה ניתן לפנות אלינו ישירות:\n📲 ${config.BUSINESS_PHONE || 'בקרוב'}\n\n` +
      `מצפים לדבר איתך! 🌟`
    );
  },
  handle() {
    // Any follow-up message after confirmation
    return { data: {}, nextStep: 'COMPLETED' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const COMPLETED = {
  async send(phone, state, api) {
    const name = state.data.leadName || 'חבר/ה';
    await api.sendText(
      phone,
      `היי *${name}* 👋\n\nרק רציתי לוודא שקיבלת את פרטי השיחה שלנו.\n\nיש לך שאלות? אשמח לעזור! 😊`
    );
  },
  handle(_message, _state) {
    return { data: {}, nextStep: 'COMPLETED' };
  },
};

// ── Export ────────────────────────────────────────────────────────────────────

module.exports = {
  INITIAL_STEP: 'WAITING_EVENT_TYPE',
  steps: {
    WAITING_EVENT_TYPE,
    WAITING_EVENT_DATE,
    WAITING_GUESTS,
    WAITING_BUDGET,
    WAITING_NAME,
    WAITING_MEETING_DAY,
    WAITING_MEETING_TIME,
    CONFIRM,
    COMPLETED,
  },
};
