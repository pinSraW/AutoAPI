const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

/***************************** MODULES *****************************/
const authModule = require('./modules/Auth');
const docsModule = require('./modules/Docs');
const emailModule = require('./modules/Email');
const uploadModule = require('./modules/Upload');
/*const roleModule = require('./modules/Roles');*/
/*******************************************************************/

app.post('/generate-backend', (req, res) => {
  const schema = req.body;
  const files = [];

  let emailEnabled = false;
  let swaggerGenerated = false;

  for (const entityName in schema) {
    const entity = schema[entityName];
    if (!entity.options) continue;

    /* ===================== AUTH ===================== */
    if (entity.options.authEntity) {
      files.push(authModule.generateModel(entityName, entity));
      files.push(authModule.generateRoutes(entityName, entity));
    }

    /* ===================== SWAGGER ===================== */
    if (entity.options.openAPI && !swaggerGenerated) {
      files.push(docsModule.generateSwaggerModule(schema));
      swaggerGenerated = true;
    }

    /* ===================== EMAIL ===================== */
    if (entity.options.emailModule && !emailEnabled) {
      files.push(emailModule.generateEmailEnv());
      files.push(emailModule.generateEmailService());
      files.push(emailModule.generateEmailRoutes());
      emailEnabled = true;
    }

    /* ===================== UPLOAD ===================== */
    if (entity.options.fileUpload) {
      files.push(uploadModule.generateUploadModule(entityName, entity));
    }

    /* ===================== ROLES ===================== */
   /* const rolesModule = require('./modules/Roles');

    if (schema.roles) {
      files.push(...rolesModule.generateModels(schema.roles));
      files.push(rolesModule.generateMiddleware());
      files.push(rolesModule.generateSeed(schema.roles));
    }
*/
  
  
  }

  res.json({ files });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ AutoAPI server running on http://localhost:${PORT}`);
});
