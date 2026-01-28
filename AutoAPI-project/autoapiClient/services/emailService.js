const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function sendEmail({ to, subject, html }) {
  return transporter.sendMail({
    from: '"AutoAPI" <no-reply@autoapi.local>',
    to,
    subject,
    html
  });
}

module.exports = { sendEmail };