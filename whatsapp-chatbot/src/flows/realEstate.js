/**
 * Real-estate lead-warming flow (Hebrew)
 * Handles: buying, renting, or investing in properties.
 */

const { getReplyId, getReplyText, getAvailableDays } = require('../utils');

// ── Step definitions ──────────────────────────────────────────────────────────

const WAITING_PROPERTY_TYPE = {
  async send(phone, state, api, config) {
    await api.sendText(
      phone,
      `שלום${state.name ? ` ${state.name}` : ''}! 👋\n\nברוכים הבאים ל*${config.BUSINESS_NAME}* 🏠\n\nאני כאן כדי לעזור לך למצוא את הנכס המושלם!\n\nמה אתה מחפש?`
    );
    await api.sendButtons(
      phone,
      'בחר את מה שמתאים לך:',
      [
        { id: 'buy',   title: '🔑 רכישת דירה' },
        { id: 'rent',  title: '🏠 שכירת דירה' },
        { id: 'invest', title: '📈 השקעה / מסחרי' },
      ]
    );
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message).toLowerCase();
    let propertyGoal = 'רכישה';
    if (id === 'rent'   || /שכיר|שכור/.test(text))       propertyGoal = 'שכירה';
    else if (id === 'invest' || /השקע|מסחרי/.test(text)) propertyGoal = 'השקעה';
    else if (id === 'buy' || /רכיש|קנ/.test(text))       propertyGoal = 'רכישה';
    return { data: { propertyGoal }, nextStep: 'WAITING_AREA' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_AREA = {
  async send(phone, state, api) {
    const goal = state.data.propertyGoal || 'נכס';
    await api.sendText(
      phone,
      `מצוין! *${goal}* – כיוון נהדר 🌟\n\nבאיזה אזור / עיר אתם מחפשים?\n_(לדוגמה: תל אביב, ירושלים, חיפה, הרצליה...)_`
    );
  },
  handle(message) {
    const area = getReplyText(message).trim() || 'לא צוין';
    return { data: { area }, nextStep: 'WAITING_BUDGET_RE' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_BUDGET_RE = {
  async send(phone, state, api) {
    const goal = state.data.propertyGoal || 'הנכס';
    const isBuy = goal !== 'שכירה';

    if (isBuy) {
      await api.sendButtons(
        phone,
        `מה התקציב המשוער ל${goal}?`,
        [
          { id: 'b1', title: 'עד ₪1.5 מיליון' },
          { id: 'b2', title: '₪1.5M – ₪2.5M' },
          { id: 'b3', title: '₪2.5M+' },
        ]
      );
    } else {
      await api.sendButtons(
        phone,
        'מה התקציב החודשי לשכירות?',
        [
          { id: 'r1', title: 'עד ₪5,000/חודש' },
          { id: 'r2', title: '₪5,000 – ₪8,000' },
          { id: 'r3', title: '₪8,000+' },
        ]
      );
    }
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message).toLowerCase();
    const budgetMap = {
      b1: 'עד ₪1.5M', b2: '₪1.5M–₪2.5M', b3: '₪2.5M+',
      r1: 'עד ₪5,000/חודש', r2: '₪5,000–₪8,000/חודש', r3: '₪8,000+/חודש',
    };
    const budget = budgetMap[id] || text || 'לא ידוע';
    return { data: { budget }, nextStep: 'WAITING_ROOMS' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_ROOMS = {
  async send(phone, _state, api) {
    await api.sendButtons(
      phone,
      'כמה חדרים אתם מחפשים?',
      [
        { id: 'rooms_2', title: '2–3 חדרים' },
        { id: 'rooms_3', title: '3–4 חדרים' },
        { id: 'rooms_4', title: '4+ חדרים' },
      ]
    );
  },
  handle(message) {
    const id   = getReplyId(message);
    const text = getReplyText(message).toLowerCase();
    const roomMap = { rooms_2: '2–3', rooms_3: '3–4', rooms_4: '4+' };
    const rooms = roomMap[id] || text || 'לא ידוע';
    return { data: { rooms }, nextStep: 'WAITING_NAME_RE' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_NAME_RE = {
  async send(phone, state, api) {
    const { propertyGoal = 'נכס', area = '', budget = '' } = state.data;
    await api.sendText(
      phone,
      `מצוין! הנה מה שאספתי:\n\n` +
      `📌 מטרה: *${propertyGoal}*\n` +
      `📍 אזור: *${area || 'לא צוין'}*\n` +
      `💰 תקציב: *${budget || 'לא צוין'}*\n\n` +
      `יש לנו נכסים שיתאימו לך בדיוק! 🏡\n\n` +
      `כדי שנוכל לשלוח לך רשימה מותאמת – *מה השם שלך?*`
    );
  },
  handle(message) {
    const name = getReplyText(message).trim();
    if (!name) return { data: {}, nextStep: 'WAITING_NAME_RE' };
    return { data: { leadName: name }, nextStep: 'WAITING_MEETING_DAY_RE' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_MEETING_DAY_RE = {
  async send(phone, state, api) {
    const name = state.data.leadName || 'חבר/ה';
    const days = getAvailableDays(4);
    await api.sendList(
      phone,
      `תודה *${name}*! 😊\n\nנשמח לסדר לך פגישת ייעוץ חינמית עם אחד המומחים שלנו 🏠\n\nאיזה יום מתאים לך?`,
      'בחר יום',
      [{ title: 'ימים פנויים', rows: days.map((d) => ({ id: `re_day_${d.id}`, title: d.title, description: d.date })) }],
      'קביעת פגישה חינמית',
      'ייעוץ ראשוני ללא עלות'
    );
  },
  handle(message) {
    const id    = getReplyId(message);
    const title = getReplyText(message);
    return { data: { meetingDay: title || id }, nextStep: 'WAITING_MEETING_TIME_RE' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const WAITING_MEETING_TIME_RE = {
  async send(phone, state, api) {
    const day = state.data.meetingDay || 'היום שבחרת';
    await api.sendButtons(
      phone,
      `מעולה! *${day}* ✅\n\nמה השעה הנוחה לך?`,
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
    const times = { morning: '09:00–11:00', afternoon: '12:00–14:00', evening: '16:00–18:00' };
    const meetingTime = times[id] || text || 'שעה גמישה';
    return { data: { meetingTime }, nextStep: 'CONFIRM_RE' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const CONFIRM_RE = {
  async send(phone, state, api, config) {
    const { leadName = 'חבר/ה', propertyGoal = 'נכס', area = '', meetingDay = '', meetingTime = '' } = state.data;
    await api.sendText(
      phone,
      `✅ *הכל מסודר, ${leadName}!*\n\n` +
      `קבענו לך פגישת ייעוץ חינמית:\n\n` +
      `📅 יום: *${meetingDay}*\n` +
      `⏰ שעה: *${meetingTime}*\n` +
      `🏠 נושא: *${propertyGoal}${area ? ` באזור ${area}` : ''}*\n\n` +
      `נציג שלנו יצור איתך קשר בדיוק בשעה הזו 📞\n\n` +
      `לכל שאלה דחופה:\n📲 ${config.BUSINESS_PHONE || 'בקרוב'}\n\n` +
      `מצפים לעזור לך! 🌟`
    );
  },
  handle() {
    return { data: {}, nextStep: 'COMPLETED_RE' };
  },
};

// ─────────────────────────────────────────────────────────────────────────────

const COMPLETED_RE = {
  async send(phone, state, api) {
    const name = state.data.leadName || 'חבר/ה';
    await api.sendText(phone, `היי *${name}* 👋\n\nרק רציתי לוודא שקיבלת את פרטי הפגישה.\n\nיש לך שאלות? אשמח לעזור! 😊`);
  },
  handle() {
    return { data: {}, nextStep: 'COMPLETED_RE' };
  },
};

// ── Export ────────────────────────────────────────────────────────────────────

module.exports = {
  INITIAL_STEP: 'WAITING_PROPERTY_TYPE',
  steps: {
    WAITING_PROPERTY_TYPE,
    WAITING_AREA,
    WAITING_BUDGET_RE,
    WAITING_ROOMS,
    WAITING_NAME_RE,
    WAITING_MEETING_DAY_RE,
    WAITING_MEETING_TIME_RE,
    CONFIRM_RE,
    COMPLETED_RE,
  },
};
