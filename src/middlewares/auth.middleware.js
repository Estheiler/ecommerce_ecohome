const jwt = require('jsonwebtoken');

// Middleware para verificar la existencia y validez del token JWT
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  // El token debe venir en el formato Bearer <token>
  const token = authHeader && authHeader.split(' ')[1];

  // Si no hay token en el header retorna 401
  if (!token) {
    return res.status(401).json({ message: 'Acceso denegado, token no proporcionado' });
  }

  try {
    // Verificación del token con la clave secreta
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // Almacenamos la info del usuario en la request
    next();
  } catch (error) {
    // Si el token es inválido o expiró retorna 403
    res.status(403).json({ message: 'Token no válido o expirado' });
  }
};

module.exports = verifyToken;
