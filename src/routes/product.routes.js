const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/product.controller');
const authJWT = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');

// Rutas públicas: cualquiera puede ver los productos
router.get('/', ProductController.getAll);
router.get('/:id', ProductController.getOne);

// Rutas protegidas: Solo admin puede crear, editar o borrar
// Primero valida el token JWT y luego verifica el rol 'admin'
router.post('/', [authJWT, authorizeRole('admin')], ProductController.create);
router.put('/:id', [authJWT, authorizeRole('admin')], ProductController.update);
router.patch('/:id', [authJWT, authorizeRole('admin')], ProductController.update);
router.delete('/:id', [authJWT, authorizeRole('admin')], ProductController.delete);

module.exports = router;
