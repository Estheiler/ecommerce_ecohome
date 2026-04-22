const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const routes = require('./routes/index');

const app = express();

// Middlewares globales
// CORS habilitado para que el frontend React pueda consumir la API desde otro puerto
app.use(cors({
    // Vite puede usar 5173 o 5174 si el anterior está ocupado
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
// Log de peticiones HTTP en consola
app.use(morgan('dev'));
// Parseo de cuerpos de peticiones en formato JSON
app.use(express.json());

// Definición de Rutas API
app.use('/api', routes);

// Ruta raíz — bienvenida simple
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'EcoHome Store API',
        health: 'http://localhost:3000/health',
        api: 'http://localhost:3000/api'
    });
});

// ── Health Check ──────────────────────────────────────────────────────────────
// GET /health — Estado general del servidor y sus dependencias.
// No requiere autenticación. Útil para monitoreo, Flutter y React para
// verificar conectividad antes de iniciar sesión.
app.get('/health', async (req, res) => {
    const db = require('./config/db');
    const startTime = process.hrtime();

    // Verificamos la conexión a PostgreSQL con una consulta mínima
    let dbStatus = 'ok';
    let dbMessage = 'Conexión exitosa';

    try {
        await db.query('SELECT 1');
    } catch (err) {
        dbStatus = 'error';
        dbMessage = 'No se pudo conectar a la base de datos';
    }

    // Calculamos el tiempo de respuesta del health check
    const [sec, nano] = process.hrtime(startTime);
    const responseTimeMs = (sec * 1000 + nano / 1e6).toFixed(2);

    const httpCode = dbStatus === 'ok' ? 200 : 503;

    res.status(httpCode).json({
        status: dbStatus === 'ok' ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        uptime_seconds: Math.floor(process.uptime()),
        response_time_ms: parseFloat(responseTimeMs),
        services: {
            server: {
                status: 'ok',
                port: process.env.PORT || 3000,
                environment: process.env.NODE_ENV || 'development'
            },
            database: {
                status: dbStatus,
                message: dbMessage
            },
            websocket: {
                status: 'ok',
                note: 'Socket.IO compartiendo puerto con Express'
            }
        },
        api: {
            version: '3.0.0',
            base_url: '/api',
            endpoints: [
                'POST /api/auth/signup',
                'POST /api/auth/login',
                'GET  /api/products',
                'GET  /api/products/:id',
                'POST /api/products         [admin]',
                'PUT  /api/products/:id     [admin]',
                'DELETE /api/products/:id  [admin]',
                'GET  /api/chat/messages    [auth]'
            ]
        }
    });
});

// Manejo centralizado de rutas no encontradas (404)
app.use((req, res, next) => {
    res.status(404).json({ message: 'Ruta no encontrada' });
});

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
    console.error('Error no controlado detectado:', err.stack);
    res.status(500).json({ 
        message: 'Ha ocurrido un error interno en el servidor',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

module.exports = app;
