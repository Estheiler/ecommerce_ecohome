const jwt = require('jsonwebtoken');
const MessageService = require('../services/message.service');
const AuthService = require('../services/auth.service');

// Inicializa y configura toda la lógica de Socket.IO para el chat interno
// Recibe la instancia de io ya creada en server.js
const initChatSocket = (io) => {

    // Middleware de autenticación para sockets
    // Se ejecuta antes de que se complete cualquier conexión
    io.use(async (socket, next) => {
        // El cliente envía el token dentro del objeto auth al conectarse
        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error('Autenticación requerida: token no proporcionado'));
        }

        try {
            // Verificamos el token con la misma clave secreta que usa el middleware HTTP
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // El token actual tiene { id, role }, necesitamos el username para el chat
            // Lo buscamos por id en la tabla users usando el servicio existente
            const user = await AuthService.findById(decoded.id);
            if (!user) {
                return next(new Error('Usuario no encontrado'));
            }

            // Adjuntamos los datos completos del usuario al socket
            socket.user = {
                id: user.id,
                username: user.username,
                role: user.role
            };

            next();
        } catch (error) {
            return next(new Error('Token inválido o expirado'));
        }
    });

    io.on('connection', async (socket) => {
        const { id: userId, username } = socket.user;

        // Log en consola cuando alguien se conecta al chat
        console.log(`[Chat] Usuario conectado: ${username} (socket: ${socket.id})`);

        // Al conectarse, se envia el historial de los últimos 10 mensajes solo a este cliente
        try {
            const historial = await MessageService.getLastMessages(10);
            socket.emit('historial', historial);
        } catch (error) {
            console.error('[Chat] Error al cargar el historial:', error.message);
        }

        // Escuchamos el evento new-message que emite el cliente
        socket.on('new-message', async (data) => {
            const texto = data?.text?.trim();

            // Ignoramos mensajes vacíos
            if (!texto) return;

            try {
                // Primero guardamos el mensaje en la BD, luego lo difundimos
                // Así garantizamos persistencia antes de cualquier emisión
                const mensajeGuardado = await MessageService.saveMessage(userId, username, texto);

                // Reenviamos el mensaje guardado a todos los clientes conectados
                io.emit('message', mensajeGuardado);
            } catch (error) {
                console.error(`[Chat] Error al guardar mensaje de ${username}:`, error.message);
                // Notificamos al cliente que hubo un problema con su mensaje
                socket.emit('error-mensaje', { message: 'No se pudo enviar el mensaje. Intenta de nuevo.' });
            }
        });

        // Log cuando el usuario se desconecta
        socket.on('disconnect', (reason) => {
            console.log(`[Chat] Usuario desconectado: ${username} — motivo: ${reason}`);
        });
    });
};

module.exports = initChatSocket;
