function generateSwaggerModule(schema) {
  let swaggerCode = `
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "AutoAPI Generated API",
    version: "1.0.0"
  },
  paths: {},
  components: {
    schemas: {}
  }
};
`;

  let emailAdded = false;

  for (const entityName in schema) {
    const entity = schema[entityName];
    if (!entity.options?.openAPI) continue;

    /* ===================== SCHEMA ===================== */
    const properties = {};
    for (const fieldName in entity.fields) {
      const field = entity.fields[fieldName];
      properties[fieldName] = {
        type: field.type === 'integer' ? 'integer' : 'string'
      };
    }

    if (entity.options.passwordConfirmation) {
      properties.confirmPassword = { type: 'string' };
    }

    swaggerCode += `
swaggerSpec.components.schemas['${entityName}'] = {
  type: "object",
  properties: ${JSON.stringify(properties, null, 2)}
};
`;

    /* ===================== CRUD ===================== */
    const basePath = `/${entityName.toLowerCase()}s`;

    swaggerCode += `
swaggerSpec.paths['${basePath}'] = {
  get: {
    summary: "Liste tous les ${entityName}",
    responses: { 200: { description: "Success" } }
  }
};

swaggerSpec.paths['${basePath}/{id}'] = {
  get: {
    summary: "Récupère un ${entityName} par ID",
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
    responses: { 200: { description: "Success" } }
  },
  put: {
    summary: "Met à jour un ${entityName}",
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
    requestBody: {
      required: true,
      content: {
        "application/json": { schema: { $ref: "#/components/schemas/${entityName}" } }
      }
    },
    responses: { 200: { description: "Updated" } }
  },
  delete: {
    summary: "Supprime un ${entityName}",
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
    responses: { 200: { description: "Deleted" } }
  }
};
`;

    /* ===================== REGISTER ===================== */
    const requiredFields = Object.keys(entity.fields).filter(
      f => entity.fields[f].required
    );
    if (entity.options.passwordConfirmation) requiredFields.push('confirmPassword');

    swaggerCode += `
swaggerSpec.paths['${basePath}/register'] = {
  post: {
    summary: "Inscription d'un ${entityName}",
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/${entityName}" }
        }
      }
    },
    responses: {
      201: { description: "Created" },
      400: { description: "Champs requis : ${requiredFields.join(', ')}" }
    }
  }
};
`;

    /* ===================== UPLOAD ===================== */
    if (entity.options.fileUpload) {
      swaggerCode += `
swaggerSpec.paths['/users/upload'] = {
  post: {
    summary: "Upload de fichier pour ${entityName}",
    requestBody: {
      required: true,
      content: {
        "multipart/form-data": {
          schema: {
            type: "object",
            properties: {
              file: { type: "string", format: "binary" }
            }
          }
        }
      }
    },
    responses: {
      201: { description: "Fichier uploadé" },
      400: { description: "Erreur upload" }
    }
  }
};
`;
    }

    /* ===================== EMAIL ===================== */
    if (entity.options.emailModule && !emailAdded) {
      emailAdded = true;

      swaggerCode += `
swaggerSpec.paths['/email/send'] = {
  post: {
    summary: "Envoyer un email",
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["to", "subject", "html"],
            properties: {
              to: { type: "string", example: "user@email.com" },
              subject: { type: "string", example: "Bienvenue" },
              html: { type: "string", example: "<b>Hello</b>" }
            }
          }
        }
      }
    },
    responses: {
      200: { description: "Email envoyé" },
      500: { description: "Erreur SMTP" }
    }
  }
};
`;
    }
  }

  /* ===================== SETUP ===================== */
  swaggerCode += `
function setupSwagger(app) {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

module.exports = { swaggerSpec, setupSwagger };
`;

  return {
    path: 'swagger.js',
    content: swaggerCode.trim()
  };
}

module.exports = { generateSwaggerModule };
