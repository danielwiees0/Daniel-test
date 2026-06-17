#!/usr/bin/env node
/**
 * Local WhatsApp chatbot simulator.
 * Runs entirely offline – no Meta account or internet needed.
 *
 * Usage:
 *   node simulator.js
 *
 * Controls:
 *   Type a number to pick a button / list option.
 *   Type free text for open-ended questions.
 *   Ctrl+C to quit.
 */

'use strict';

// ── Fake env vars (no real tokens needed) ────────────────────────────────────
process.env.WHATSAPP_TOKEN  = 'SIMULATOR';
process.env.PHONE_NUMBER_ID = '000000000';
process.env.VERIFY_TOKEN    = 'SIMULATOR';
process.env.BUSINESS_NAME   = process.env.BUSINESS_NAME || 'אירועי דניאל';
process.env.BUSINESS_PHONE  = process.env.BUSINESS_PHONE || '+972-50-123-4567';

// ── ANSI helpers ──────────────────────────────────────────────────────────────
const C = {
  reset:   '\x1b[0m',
  bold:    '\x1b[1m',
  dim:     '\x1b[2m',
  green:   '\x1b[32m',
  cyan:    '\x1b[36m',
  yellow:  '\x1b[33m',
  grey:    '\x1b[90m',
  bgGreen: '\x1b[42m',
  bgBlue:  '\x1b[44m',
  white:   '\x1b[37m',
};

const BOT_PFX  = `${C.bgGreen}${C.white}${C.bold} 🤖 בוט ${C.reset} `;
const USER_PFX = `${C.bgBlue}${C.white}${C.bold} 👤 אתה ${C.reset} `;
const LINE     = `${C.grey}${'─'.repeat(62)}${C.reset}`;

// Replace WhatsApp *bold* markers with ANSI bold
function fmt(text) {
  return text.replace(/\*(.*?)\*/g, `${C.bold}$1${C.reset}`);
}

function printBot(text) {
  console.log();
  fmt(text).split('\n').forEach((line) => console.log(`${BOT_PFX}${line}`));
}

function printUser(text) {
  console.log(`\n${USER_PFX}${C.yellow}${text}${C.reset}`);
}

function printOptions(opts) {
  console.log();
  opts.forEach(({ num, label, sub }) => {
    const detail = sub ? ` ${C.dim}(${sub})${C.reset}` : '';
    console.log(`  ${C.cyan}[${num}]${C.reset} ${label}${detail}`);
  });
  console.log();
}

// ── Mock WhatsApp API (captures sends and prints to terminal) ─────────────────
let lastOptions = []; // { id, title } – for number-based selection

const mockApi = {
  async sendText(_to, text) {
    lastOptions = [];
    printBot(text);
  },

  async sendButtons(_to, body, buttons, header, footer) {
    lastOptions = buttons.map((b) => ({ id: b.id, title: b.title }));
    const parts = [];
    if (header) parts.push(`${C.bold}${header}${C.reset}`);
    parts.push(body);
    if (footer) parts.push(`${C.dim}${footer}${C.reset}`);
    printBot(parts.join('\n'));
    printOptions(buttons.map((b, i) => ({ num: i + 1, label: b.title })));
  },

  async sendList(_to, body, _btnLabel, sections, header, footer) {
    const rows = sections.flatMap((s) => s.rows);
    lastOptions = rows.map((r) => ({ id: r.id, title: r.title }));
    const parts = [];
    if (header) parts.push(`${C.bold}${header}${C.reset}`);
    parts.push(body);
    if (footer) parts.push(`${C.dim}${footer}${C.reset}`);
    printBot(parts.join('\n'));

    let idx = 1;
    for (const s of sections) {
      console.log(`  ${C.grey}── ${s.title} ──${C.reset}`);
      for (const r of s.rows) {
        const sub = r.description || null;
        printOptions([{ num: idx, label: r.title, sub }]);
        idx++;
      }
    }
  },

  async markRead() {},
};

// ── Patch module cache BEFORE loading anything that imports whatsappApi ───────
const path = require('path');
const apiResolved = path.resolve(__dirname, 'src/whatsappApi.js');
require.cache[apiResolved] = {
  id: apiResolved, filename: apiResolved, loaded: true, exports: mockApi,
};

// Now the real manager loads with our mock injected
const manager = require('./src/conversationManager');

// ── Fake WhatsApp message builders ───────────────────────────────────────────
const FAKE_PHONE = '972501234567';
const FAKE_NAME  = 'ישראל ישראלי';

function textMsg(body)         { return { type: 'text', text: { body } }; }
function interactiveMsg(id, title) {
  return {
    type: 'interactive',
    interactive: { list_reply: { id, title } },
  };
}

function parseInput(raw) {
  const trimmed = raw.trim();
  const num = parseInt(trimmed, 10);
  if (!isNaN(num) && num >= 1 && num <= lastOptions.length) {
    const opt = lastOptions[num - 1];
    return interactiveMsg(opt.id, opt.title);
  }
  return textMsg(trimmed);
}

// ── Main interactive loop ─────────────────────────────────────────────────────
const readline = require('readline');

const rl = readline.createInterface({
  input:  process.stdin,
  output: process.stdout,
});

function prompt() {
  process.stdout.write(`\n${C.cyan}> ${C.reset}`);
}

async function main() {
  console.log('\n' + LINE);
  console.log(`${C.bold}${C.green}  סימולטור צ'אטבוט וואטסאפ – מצב מקומי (offline)${C.reset}`);
  console.log(LINE);
  console.log(`${C.dim}  הקלד מספר לבחירת אפשרות, או טקסט חופשי לשאלות פתוחות.`);
  console.log(`  להתחלה מחדש: התחל מחדש   |   יציאה: Ctrl+C${C.reset}`);
  console.log(LINE);

  // Kick off the conversation (simulates the first WhatsApp message)
  await manager.handleMessage(FAKE_PHONE, FAKE_NAME, textMsg('שלום'));
  prompt();

  rl.on('line', async (line) => {
    const input = line.trim();
    if (!input) { prompt(); return; }

    printUser(input);
    try {
      await manager.handleMessage(FAKE_PHONE, FAKE_NAME, parseInput(input));
    } catch (err) {
      console.error(`\n${C.grey}[שגיאה] ${err.message}${C.reset}`);
    }
    prompt();
  });

  rl.on('close', () => {
    console.log(`\n${C.dim}הסימולטור הופסק. להתראות!${C.reset}\n`);
    process.exit(0);
  });
}

main().catch((err) => {
  console.error('Simulator crash:', err);
  process.exit(1);
});
