const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');

// Definición de rutas de autenticación
router.post('/signup', AuthController.signup);
router.post('/login', AuthController.login);

module.exports = router;
