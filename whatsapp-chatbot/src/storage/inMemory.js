/**
 * In-memory conversation store.
 * In production, swap this for Redis or a database.
 */
class ConversationStore {
  constructor() {
    /** @type {Map<string, object>} phone → conversation state */
    this._store = new Map();
  }

  get(phone) {
    return this._store.get(phone) || null;
  }

  /** Create a brand-new conversation */
  create(phone, flow = 'events') {
    const state = {
      phone,
      flow,
      step: null,       // current step name
      data: {},         // collected lead data
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this._store.set(phone, state);
    return state;
  }

  /** Persist updated state */
  save(phone, updates) {
    const existing = this._store.get(phone);
    const next = { ...(existing || {}), ...updates, updatedAt: Date.now() };
    this._store.set(phone, next);
    return next;
  }

  delete(phone) {
    this._store.delete(phone);
  }

  all() {
    return Array.from(this._store.values());
  }
}

module.exports = new ConversationStore();
