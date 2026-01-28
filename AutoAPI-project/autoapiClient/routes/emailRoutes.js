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