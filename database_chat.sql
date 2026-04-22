-- Migración: tabla de mensajes del chat interno
-- Ejecutar este script una sola vez después de tener la tabla users creada

-- Tabla de mensajes del chat corporativo
-- user_id vincula cada mensaje con el usuario que lo envió (trazabilidad)
-- username se guarda también para consultas de visualización rápida sin hacer JOIN
CREATE TABLE IF NOT EXISTS messages (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    username   VARCHAR(100) NOT NULL,
    text       TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índice para agilizar las consultas del historial ordenado por fecha
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages (created_at DESC);
