require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const initChatSocket = require('./src/sockets/chat.socket');

const PORT = process.env.PORT || 3000;

// Creamos el servidor HTTP a partir de la app Express
// Esto es necesario para que Socket.IO y Express compartan el mismo puerto
const server = http.createServer(app);

// Inicializamos Socket.IO sobre el servidor HTTP compartido
// La opción cors aquí aplica solo para las conexiones WebSocket
const io = new Server(server, {
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:5174'],
        methods: ['GET', 'POST']
    }
});

// Registramos la lógica del chat pasando la instancia io
initChatSocket(io);

// Levantamos el servidor — ahora escucha tanto HTTP como WebSocket en el mismo puerto
server.listen(PORT, () => {
    console.log('----------------------------------------------------');
    console.log(`| ECOHOME E-COMMERCE BACKEND                       |`);
    console.log(`| Servidor iniciado exitosamente en el puerto: ${PORT} |`);
    console.log(`| URL base: http://localhost:${PORT}/api             |`);
    console.log(`| WebSocket (chat): ws://localhost:${PORT}           |`);
    console.log('----------------------------------------------------');
});
