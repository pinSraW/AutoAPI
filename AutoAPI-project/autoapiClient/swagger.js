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

swaggerSpec.components.schemas['User'] = {
  type: "object",
  properties: {
  "id": {
    "type": "integer"
  },
  "email": {
    "type": "string"
  },
  "password": {
    "type": "string"
  },
  "avatar": {
    "type": "string"
  },
  "confirmPassword": {
    "type": "string"
  }
}
};

swaggerSpec.paths['/users'] = {
  get: {
    summary: "Liste tous les User",
    responses: { 200: { description: "Success" } }
  }
};

swaggerSpec.paths['/users/{id}'] = {
  get: {
    summary: "Récupère un User par ID",
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
    responses: { 200: { description: "Success" } }
  },
  put: {
    summary: "Met à jour un User",
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
    requestBody: {
      required: true,
      content: {
        "application/json": { schema: { $ref: "#/components/schemas/User" } }
      }
    },
    responses: { 200: { description: "Updated" } }
  },
  delete: {
    summary: "Supprime un User",
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
    responses: { 200: { description: "Deleted" } }
  }
};

swaggerSpec.paths['/users/register'] = {
  post: {
    summary: "Inscription d'un User",
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/User" }
        }
      }
    },
    responses: {
      201: { description: "Created" },
      400: { description: "Champs requis : email, password, confirmPassword" }
    }
  }
};

swaggerSpec.paths['/users/upload'] = {
  post: {
    summary: "Upload de fichier pour User",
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

function setupSwagger(app) {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

module.exports = { swaggerSpec, setupSwagger };