const nodemailer = require('nodemailer');
const env = require('../config/env');

let cachedTransporter = null;

function isEmailConfigured() {
  return Boolean(
    env.emailUser &&
      env.emailPass &&
      !env.emailUser.includes('your-email@') &&
      !env.emailPass.includes('your-app-password')
  );
}

function getTransporter() {
  if (!isEmailConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.emailUser,
        pass: env.emailPass,
      },
    });
  }
  return cachedTransporter;
}

async function sendContactNotification({ name, email, subject, message }) {
  const transporter = getTransporter();
  if (!transporter) {
    return { sent: false, reason: 'smtp_not_configured' };
  }

  await transporter.sendMail({
    from: env.emailUser,
    to: env.emailTo || env.emailUser,
    replyTo: email,
    subject: subject ? `Portfolio: ${subject}` : `New Portfolio Message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n${subject ? `Subject: ${subject}\n` : ''}\n${message}`,
  });

  return { sent: true };
}

module.exports = { sendContactNotification, isEmailConfigured };
