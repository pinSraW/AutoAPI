function generateModels(config) {
  const files = [];

  // =====================
  // Role model
  // =====================
  files.push({
    path: 'models/Role.js',
    content: `
const { DataTypes } = require('sequelize');
const { sequelize } = require('./User');

const Role = sequelize.define('Role', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, unique: true, allowNull: false }
});

module.exports = { Role };
`.trim()
  });

  // =====================
  // Permission model
  // =====================
  files.push({
    path: 'models/Permission.js',
    content: `
const { DataTypes } = require('sequelize');
const { sequelize } = require('./User');

const Permission = sequelize.define('Permission', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  resource: { type: DataTypes.STRING, allowNull: false },
  action: { type: DataTypes.STRING, allowNull: false }
});

module.exports = { Permission };
`.trim()
  });

  // =====================
  // Relations (pivot tables)
  // =====================
  files.push({
    path: 'models/relations.js',
    content: `
const { User } = require('./User');
const { Role } = require('./Role');
const { Permission } = require('./Permission');

User.belongsToMany(Role, { through: 'UserRoles' });
Role.belongsToMany(User, { through: 'UserRoles' });

Role.belongsToMany(Permission, { through: 'RolePermissions' });
Permission.belongsToMany(Role, { through: 'RolePermissions' });

module.exports = {};
`.trim()
  });

  return files;
}

// =====================
// Middleware permissions
// =====================
function generateMiddleware() {
  return {
    path: 'middleware/checkPermission.js',
    content: `
module.exports = function checkPermission(resource, action) {
  return async (req, res, next) => {
    const user = req.user;

    if (!user || !user.Roles) {
      return res.status(403).json({ error: "Access denied" });
    }

    for (const role of user.Roles) {
      const permissions = await role.getPermissions();
      const allowed = permissions.find(
        p => p.resource === resource && p.action === action
      );
      if (allowed) return next();
    }

    return res.status(403).json({ error: "Permission denied" });
  };
};
`.trim()
  };
}

// =====================
// Seed roles & permissions
// =====================
function generateSeed(config) {
  return {
    path: 'seed/rolesPermissions.js',
    content: `
const { Role } = require('../models/Role');
const { Permission } = require('../models/Permission');

module.exports = async function seedRolesPermissions() {
  const roles = ${JSON.stringify(config.available, null, 2)};
  const permissions = ${JSON.stringify(config.permissions, null, 2)};

  for (const roleName of roles) {
    await Role.findOrCreate({ where: { name: roleName } });
  }

  for (const resource in permissions) {
    for (const action of permissions[resource]) {
      await Permission.findOrCreate({
        where: { resource, action }
      });
    }
  }
};
`.trim()
  };
}

const {
  generateRoleModel,
  generateAuthMiddleware,
  generateRolesMiddleware
} = require('./modules/Roles');

