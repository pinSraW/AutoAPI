function generateModel(entityName, entity) {
  let modelCode = `
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'database.sqlite'
});

const ${entityName} = sequelize.define('${entityName}', {
`;

  for (const fieldName in entity.fields) {
    const field = entity.fields[fieldName];
    let line = `  ${fieldName}: { type: DataTypes.${field.type.toUpperCase()}`;
    if (field.primary) line += ', primaryKey: true';
    if (field.autoIncrement) line += ', autoIncrement: true';
    if (field.required) line += ', allowNull: false';
    if (field.unique) line += ', unique: true';
    line += ' },\n';
    modelCode += line;
  }

  modelCode += `
}, { timestamps: true });

module.exports = { ${entityName}, sequelize };
`;

  return {
    path: `models/${entityName}.js`,
    content: modelCode.trim()
  };
}

function generateRoutes(entityName, entity) {
  // Champs autorisés par défaut
  let allowedFields = Object.keys(entity.fields);
  if (entity.options.passwordConfirmation) allowedFields.push('confirmPassword');

  // Champs obligatoires
  let requiredFields = Object.keys(entity.fields).filter(f => entity.fields[f].required);
  if (entity.options.passwordConfirmation) requiredFields.push('confirmPassword');

  let routeCode = `
const express = require('express');
const router = express.Router();
const { ${entityName} } = require('../models/${entityName}');
const bcrypt = require('bcrypt');

router.post('/register', async (req, res) => {
  try {
    // Validation des champs inconnus
    const extraFields = Object.keys(req.body).filter(f => ![${allowedFields.map(f => `'${f}'`).join(', ')}].includes(f));
    if (extraFields.length > 0) {
      return res.status(400).json({ error: \`Champ(s) inconnu(s) : \${extraFields.join(', ')}\` });
    }

    // Validation des champs obligatoires
    const missingFields = [${requiredFields.map(f => `'${f}'`).join(', ')}].filter(f => !(f in req.body));
    if (missingFields.length > 0) {
      return res.status(400).json({ error: \`Champ(s) manquant(s) : \${missingFields.join(', ')}\` });
    }

    const { email, password${entity.options.passwordConfirmation ? ', confirmPassword' : ''} } = req.body;

    // Vérification correspondance mot de passe
    ${entity.options.passwordConfirmation ? `
    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords don't match" });
    }
    ` : ''}

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await ${entityName}.create({ email, password: hashedPassword });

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
  const items = await ${entityName}.findAll();
  res.json(items);
});

router.get('/:id', async (req, res) => {
  const item = await ${entityName}.findByPk(req.params.id);
  res.json(item);
});

router.put('/:id', async (req, res) => {
  const item = await ${entityName}.findByPk(req.params.id);
  await item.update(req.body);
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  const item = await ${entityName}.findByPk(req.params.id);
  await item.destroy();
  res.json({ message: 'Deleted' });
});

module.exports = router;
`;

  return {
    path: `routes/${entityName.toLowerCase()}Routes.js`,
    content: routeCode.trim()
  };
}

module.exports = { generateModel, generateRoutes };
