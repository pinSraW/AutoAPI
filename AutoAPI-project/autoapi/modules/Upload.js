const path = require('path');

function generateUploadModule(entityName, entity) {
  const uploadDir = entity.options.uploadDir || `uploads/${entityName.toLowerCase()}`;
  const allowedMimeTypes = entity.options.allowedMimeTypes || [
    'image/jpeg',
    'image/png',
    'application/pdf'
  ];
  const maxFileSize = entity.options.maxFileSize || 5 * 1024 * 1024;

  const routeCode = `
    const express = require('express');
    const router = express.Router();
    const multer = require('multer');
    const path = require('path');
    const fs = require('fs');

    const uploadPath = path.join(__dirname, '..', '${uploadDir}');

    // Création du dossier s'il n'existe pas
    if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
    }

   const storage = multer.diskStorage({
     destination: (req, file, cb) => {
       cb(null, uploadPath);
     },
     filename: (req, file, cb) => {
       cb(null, file.originalname);
     }
   });

    const fileFilter = (req, file, cb) => {
    const allowed = ${JSON.stringify(allowedMimeTypes)};
    if (!allowed.includes(file.mimetype)) {
        return cb(new Error('Type de fichier non autorisé'), false);
    }
    cb(null, true);
    };

    const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: ${maxFileSize} }
    });

    router.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Aucun fichier envoyé' });
    }

    res.status(201).json({
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: '/${uploadDir}/' + req.file.filename
    });
    });

    module.exports = router;
    `;

  return {
    path: `routes/${entityName.toLowerCase()}UploadRoutes.js`,
    content: routeCode.trim()
  };
}

module.exports = { generateUploadModule };
