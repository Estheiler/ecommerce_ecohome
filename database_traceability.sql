-- Script de migración para agregar trazabilidad al creador de productos

-- 1. Agrega la columna created_by que referencia al usuario creador
ALTER TABLE products
ADD COLUMN IF NOT EXISTS created_by INTEGER REFERENCES users(id) ON DELETE SET NULL;

-- 2. Vista que facilita consultar productos con el nombre del creador
--    El LEFT JOIN garantiza que los productos sin creador asignado (legacy o migración)
--    sigan apareciendo en la consulta con creator_username = NULL
CREATE OR REPLACE VIEW products_with_creator AS
SELECT
    p.id,
    p.name,
    p.price,
    p.created_by,
    u.username  AS creator_username,
    p.created_at,
    p.updated_at
FROM products p
LEFT JOIN users u ON p.created_by = u.id;

-- 3. Índice para acelerar la búsqueda de productos por creador
--    (útil para el contador dinámico cuando hay muchos productos)
CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by);
