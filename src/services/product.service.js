const db = require('../config/db');

// Clase para manejar las operaciones relacionadas con productos en la base de datos
class ProductService {
    
    // Obtener todos los productos — incluye el username del creador via JOIN
    static async getAll() {
        const queryText = `
            SELECT
                p.id,
                p.name,
                p.price,
                p.created_by,
                u.username AS creator_username,
                p.created_at,
                p.updated_at
            FROM products p
            LEFT JOIN users u ON p.created_by = u.id
            ORDER BY p.created_at DESC;
        `;
        const result = await db.query(queryText);
        return result.rows;
    }

    // Obtener un solo producto por su ID — también trae el creador
    static async getById(id) {
        const queryText = `
            SELECT
                p.id,
                p.name,
                p.price,
                p.created_by,
                u.username AS creator_username,
                p.created_at,
                p.updated_at
            FROM products p
            LEFT JOIN users u ON p.created_by = u.id
            WHERE p.id = $1;
        `;
        const result = await db.query(queryText, [id]);
        return result.rows[0];
    }

    // Crear un nuevo producto — registra el usuario creador desde el token JWT
    // El userId nunca viene del cuerpo de la petición: lo define el servidor desde el token
    static async create(name, price, userId) {
        const queryText = `
            INSERT INTO products (name, price, created_by)
            VALUES ($1, $2, $3)
            RETURNING
                id,
                name,
                price,
                created_by,
                created_at,
                updated_at;
        `;
        const result = await db.query(queryText, [name, price, userId]);

        // Hacemos una segunda consulta para traer el username del creador en la respuesta
        // Así el cliente tiene la información completa inmediatamente sin otra petición
        return this.getById(result.rows[0].id);
    }

    // Actualizar un producto existente
    static async update(id, name, price) {
        const queryText = `
            UPDATE products
            SET name = COALESCE($1, name),
                price = COALESCE($2, price)
            WHERE id = $3
            RETURNING *;
        `;
        const result = await db.query(queryText, [name, price, id]);
        if (!result.rows[0]) return null;
        return this.getById(result.rows[0].id);
    }

    // Eliminar un producto
    static async delete(id) {
        const queryText = 'DELETE FROM products WHERE id = $1 RETURNING *;';
        const result = await db.query(queryText, [id]);
        return result.rows[0];
    }

    // Obtener el conteo de productos por usuario (para el contador dinámico)
    static async getCountByUser() {
        const queryText = `
            SELECT
                u.username,
                COUNT(p.id)::INTEGER AS total
            FROM products p
            INNER JOIN users u ON p.created_by = u.id
            GROUP BY u.username
            ORDER BY total DESC;
        `;
        const result = await db.query(queryText);
        return result.rows;
    }
}

module.exports = ProductService;
