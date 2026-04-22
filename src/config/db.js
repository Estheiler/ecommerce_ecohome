const { Pool } = require('pg');
require('dotenv').config();

// Configuración del objeto Pool para manejar las conexiones a la base de datos
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

// Mensaje cuando se realiza una conexión exitosa al pool
pool.on('connect', () => {
    // Se puede colocar log aquí para depuración en desarrollo
});

// Manejo de errores inesperados en el pool de conexiones
pool.on('error', (err) => {
  console.error('Error inesperado en el cliente de PostgreSQL:', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
