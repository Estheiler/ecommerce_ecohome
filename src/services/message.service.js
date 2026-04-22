const db = require('../config/db');

// Clase que encapsula todas las operaciones de mensajes en la base de datos
class MessageService {

    // Guarda un mensaje nuevo en la tabla messages
    // Retorna el registro completo tal como quedó en la BD
    static async saveMessage(userId, username, text) {
        const queryText = `
            INSERT INTO messages (user_id, username, text)
            VALUES ($1, $2, $3)
            RETURNING id, user_id, username, text, created_at;
        `;
        const result = await db.query(queryText, [userId, username, text]);
        return result.rows[0];
    }

    // Recupera los últimos N mensajes ordenados cronológicamente (más viejo primero)
    // La consulta interna pide los más recientes DESC y luego los invertimos para pintarlos en orden
    static async getLastMessages(limit = 10) {
        const queryText = `
            SELECT id, user_id, username, text, created_at
            FROM (
                SELECT id, user_id, username, text, created_at
                FROM messages
                ORDER BY created_at DESC
                LIMIT $1
            ) AS ultimos
            ORDER BY created_at ASC;
        `;
        const result = await db.query(queryText, [limit]);
        return result.rows;
    }

    // Recupera mensajes con paginación completa (limit + offset)
    // Retorna también el total de mensajes para que el cliente pueda calcular páginas
    static async getMessages(limit = 50, offset = 0) {
        const queryText = `
            SELECT id, user_id, username, text, created_at
            FROM messages
            ORDER BY created_at DESC
            LIMIT $1 OFFSET $2;
        `;
        const countQuery = `SELECT COUNT(*) AS total FROM messages;`;

        const [result, countResult] = await Promise.all([
            db.query(queryText, [limit, offset]),
            db.query(countQuery)
        ]);

        return {
            total: parseInt(countResult.rows[0].total),
            limit,
            offset,
            messages: result.rows
        };
    }
}

module.exports = MessageService;
