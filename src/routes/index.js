const express = require('express');
const router = express.Router();
const authRoutes = require('./auth.routes');
const productRoutes = require('./product.routes');
const chatRoutes = require('./chat.routes');

// Prefijar rutas para una mejor organización de la API
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
// Rutas HTTP del módulo de chat (historial, verificación académica)
router.use('/chat', chatRoutes);

module.exports = router;
