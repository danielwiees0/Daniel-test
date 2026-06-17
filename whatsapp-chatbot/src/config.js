require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  WHATSAPP_TOKEN: process.env.WHATSAPP_TOKEN,
  VERIFY_TOKEN: process.env.VERIFY_TOKEN,
  PHONE_NUMBER_ID: process.env.PHONE_NUMBER_ID,
  WHATSAPP_API_URL: `https://graph.facebook.com/v19.0/${process.env.PHONE_NUMBER_ID}/messages`,
  BUSINESS_NAME: process.env.BUSINESS_NAME || 'הצוות שלנו',
  BUSINESS_PHONE: process.env.BUSINESS_PHONE || '',
};
