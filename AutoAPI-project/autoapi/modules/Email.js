// ======================================
// Module Email / Notifications indépendant
// ======================================
//
// Ce module génère :
// - /.env
// - /services/emailService.js
// - /routes/emailRoutes.js
//
// Dépendances requises :
//   npm install nodemailer dotenv
// ======================================

/**
 * Génère le fichier .env (configuration SMTP)
 */
function generateEmailEnv() {
  const code = `
# .env
# ======================================
# Configuration SMTP - Module Email
# ======================================
# Fichier à placer À LA RACINE DU PROJET
# (au même niveau que package.json)
#
# ⚠️ Ne jamais versionner ce fichier
# ======================================

SMTP_HOST=smtp.XXX.email
SMTP_PORT=587
SMTP_USER=XXXX@SMTP.email
SMTP_PASS=XXXXXXXXXX
`;

  return {
    path: '.env',
    content: code.trim()
  };
}


/**
 * Génère le service d'envoi d'emails
 */
function generateEmailService() {
  const code = `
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
`;

  return {
    path: 'services/emailService.js',
    content: code.trim()
  };
}

/**
 * Génère les routes email
 */
function generateEmailRoutes() {
  const code = `
const express = require('express');
const router = express.Router();
const { sendEmail } = require('../services/emailService');

router.post('/send', async (req, res) => {
  const { to, subject, html } = req.body;
  try {
    await sendEmail({ to, subject, html }); // si ça bloque ici → timeout
    res.json({ message: 'Email envoyé' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Impossible d envoyer l email' });
  }
});

module.exports = router;

`;

  return {
    path: 'routes/emailRoutes.js',
    content: code.trim()
  };
}

module.exports = {
  generateEmailEnv,
  generateEmailService,
  generateEmailRoutes
};
