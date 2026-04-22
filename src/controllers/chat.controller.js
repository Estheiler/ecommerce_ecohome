const MessageService = require('../services/message.service');

class ChatController {

    // GET /api/chat/messages
    // Query params opcionales: limit (default 50) y offset (default 0)
    // Requiere autenticación (middleware verifyToken en la ruta)
    static async getMessages(req, res) {
        try {
            // Leemos y validamos los query params — parseInt para evitar inyección
            const limit  = Math.min(parseInt(req.query.limit)  || 50, 100); // máximo 100
            const offset = Math.max(parseInt(req.query.offset) || 0,  0);   // mínimo 0

            const resultado = await MessageService.getMessages(limit, offset);

            res.status(200).json(resultado);
        } catch (error) {
            console.error('Error al obtener mensajes del chat:', error);
            res.status(500).json({ message: 'Error al recuperar los mensajes del chat' });
        }
    }
}

module.exports = ChatController;
