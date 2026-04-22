const db = require('../config/db');

// Clase para manejar las operaciones relacionadas con usuarios en la base de datos
class AuthService {
    
    // Crear un nuevo usuario (Signup)
    static async createUser(username, email, passwordHash) {
        const queryText = `
            INSERT INTO users (username, email, password_hash)
            VALUES ($1, $2, $3)
            RETURNING id, username, email, role, created_at;
        `;
        const values = [username, email, passwordHash];
        const result = await db.query(queryText, values);
        return result.rows[0];
    }

    // Buscar un usuario por su email (Login)
    static async findByEmail(email) {
        const queryText = 'SELECT * FROM users WHERE email = $1;';
        const result = await db.query(queryText, [email]);
        return result.rows[0];
    }

    // Buscar un usuario por su id — lo usa el middleware de sockets para obtener el username
    static async findById(id) {
        const queryText = 'SELECT id, username, email, role FROM users WHERE id = $1;';
        const result = await db.query(queryText, [id]);
        return result.rows[0];
    }
}

module.exports = AuthService;
