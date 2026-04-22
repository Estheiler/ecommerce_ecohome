const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AuthService = require('../services/auth.service');

class AuthController {
    
    // Método para registrar un nuevo usuario
    static async signup(req, res) {
        try {
            const { username, email, password } = req.body;

            // Validación simple de campos obligatorios
            if (!username || !email || !password) {
                return res.status(400).json({ message: 'Todos los campos son obligatorios' });
            }

            // Verificar si el usuario ya existe por email
            const existingUser = await AuthService.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ message: 'El correo electrónico ya está registrado' });
            }

            // Hashear la contraseña antes de guardar
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt);

            // Crear el usuario usando el servicio
            const newUser = await AuthService.createUser(username, email, passwordHash);

            res.status(201).json({
                message: 'Usuario registrado con éxito',
                user: newUser
            });
        } catch (error) {
            console.error('Error en signup:', error);
            res.status(500).json({ message: 'Error interno del servidor al registrar' });
        }
    }

    // Método para iniciar sesión y obtener el token JWT
    static async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ message: 'Email y contraseña son obligatorios' });
            }

            // Buscar usuario por email
            const user = await AuthService.findByEmail(email);
            if (!user) {
                return res.status(401).json({ message: 'Credenciales inválidas' });
            }

            // Validar la contraseña cargada
            const isMatch = await bcrypt.compare(password, user.password_hash);
            if (!isMatch) {
                return res.status(401).json({ message: 'Credenciales inválidas' });
            }

            // Generar el Token JWT incluyendo ID y Rol
            const token = jwt.sign(
                { id: user.id, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '8h' } // El token expira en 8 horas
            );

            res.status(200).json({
                message: 'Autenticación exitosa',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    role: user.role
                }
            });
        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({ message: 'Error interno del servidor al iniciar sesión' });
        }
    }
}

module.exports = AuthController;
