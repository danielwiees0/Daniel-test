require('dotenv').config();

const express  = require('express');
const config   = require('./src/config');
const { verifyWebhook, handleWebhook } = require('./src/webhookHandler');

// ── Validation ────────────────────────────────────────────────────────────────

const REQUIRED_ENV = ['WHATSAPP_TOKEN', 'PHONE_NUMBER_ID', 'VERIFY_TOKEN'];
const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length > 0) {
  console.error(`[Startup] Missing required environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

// ── Express app ───────────────────────────────────────────────────────────────

const app = express();
app.use(express.json());

// Health check
app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'WhatsApp Lead Chatbot', ts: new Date().toISOString() });
});

// Meta webhook verification (GET)
app.get('/webhook', (req, res) => {
  verifyWebhook(req, res, config.VERIFY_TOKEN);
});

// Incoming messages (POST)
app.post('/webhook', handleWebhook);

// ── Start ─────────────────────────────────────────────────────────────────────

app.listen(config.PORT, () => {
  console.log(`\n🤖 WhatsApp Lead Chatbot is running`);
  console.log(`   Port      : ${config.PORT}`);
  console.log(`   Business  : ${config.BUSINESS_NAME}`);
  console.log(`   Webhook   : POST /webhook`);
  console.log(`\nExpose this server with ngrok for local testing:`);
  console.log(`  npx ngrok http ${config.PORT}\n`);
});
