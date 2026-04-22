const express = require('express');
const router = express.Router();
const ChatController = require('../controllers/chat.controller');
const verifyToken = require('../middlewares/auth.middleware');

// Ruta protegida para obtener el historial de mensajes vía HTTP
// Sirve para verificación académica y para probar que la persistencia funciona
router.get('/messages', verifyToken, ChatController.getMessages);

module.exports = router;
