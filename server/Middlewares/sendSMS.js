const twilio = require('twilio');
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

module.exports = async function sendSMS(to, code) {
  const internationalNumber = "+923004408544"; // format for Pakistan
  try {
    await client.messages.create({
      body: `You can view your reports at OCTVision! Use below credentials:
      Contact: ${to}
      Access Key: ${code}`,
      from: process.env.TWILIO_PHONE,
      to: internationalNumber
    });
  } catch (error) {
    console.error("SMS Error:", error);
  }
};