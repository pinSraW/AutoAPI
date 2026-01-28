require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const userRoutes = require('./routes/userRoutes');
const emailRoutes = require('./routes/emailRoutes');
const uploadRoutes = require('./routes/uploadRoutes');


const { sequelize } = require('./models/User');

// **Inclure le fichier Swagger généré par AutoAPI**
const swaggerModule = require('./swagger'); // chemin vers swagger.js

const app = express();
app.use(bodyParser.json());

// Routes User
app.use('/users', userRoutes);
app.use('/email', emailRoutes);
app.use('/users', uploadRoutes); 

// **Activer Swagger UI**
swaggerModule.setupSwagger(app);

const PORT = 3001;

sequelize.sync({ force: true }).then(() => {
  console.log('Database synced');
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
