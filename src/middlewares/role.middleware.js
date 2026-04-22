// Middleware para autorizar según el rol almacenado en el token JWT
const authorizeRole = (requiredRole) => {
    return (req, res, next) => {
      // Debe ejecutarse después del middleware de autenticación
      if (!req.user) {
        return res.status(500).json({ message: 'Middleware de autenticación no configurado' });
      }
  
      // Si el rol es distinto al requerido, se deniega acceso
      if (req.user.role !== requiredRole) {
        return res.status(403).json({ message: 'Acceso restringido. Se requiere rol de administrador' });
      }
  
      next();
    };
  };
  
  module.exports = authorizeRole;
