const express = require('express');
const router = express.Router();
const { User } = require('../models/User');
const bcrypt = require('bcrypt');

router.post('/register', async (req, res) => {
  try {
    // Validation des champs inconnus
    const extraFields = Object.keys(req.body).filter(f => !['id', 'email', 'password', 'avatar', 'confirmPassword'].includes(f));
    if (extraFields.length > 0) {
      return res.status(400).json({ error: `Champ(s) inconnu(s) : ${extraFields.join(', ')}` });
    }

    // Validation des champs obligatoires
    const missingFields = ['email', 'password', 'confirmPassword'].filter(f => !(f in req.body));
    if (missingFields.length > 0) {
      return res.status(400).json({ error: `Champ(s) manquant(s) : ${missingFields.join(', ')}` });
    }

    const { email, password, confirmPassword } = req.body;

    // Vérification correspondance mot de passe
    
    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords don't match" });
    }
    

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashedPassword });

    res.status(201).json({ id: user.id, email: user.email });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

// Routes GET / PUT / DELETE classiques
router.get('/', async (req, res) => {
  const items = await User.findAll();
  res.json(items);
});

router.get('/:id', async (req, res) => {
  const item = await User.findByPk(req.params.id);
  res.json(item);
});

router.put('/:id', async (req, res) => {
  const item = await User.findByPk(req.params.id);
  await item.update(req.body);
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  const item = await User.findByPk(req.params.id);
  await item.destroy();
  res.json({ message: 'Deleted' });
});

module.exports = router;