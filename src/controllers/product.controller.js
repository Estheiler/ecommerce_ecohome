const ProductService = require('../services/product.service');

class ProductController {
    
    // Obtener todos los productos (Público)
    static async getAll(req, res) {
        try {
            const products = await ProductService.getAll();
            res.status(200).json(products);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener productos' });
        }
    }

    // Obtener un solo producto (Público)
    static async getOne(req, res) {
        try {
            const { id } = req.params;
            const product = await ProductService.getById(id);
            if (!product) {
                return res.status(404).json({ message: 'Producto no encontrado' });
            }
            res.status(200).json(product);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener el producto' });
        }
    }

    // Crear un producto (Admin)
    static async create(req, res) {
        try {
            const { name, price } = req.body;

            // Validaciones requeridas
            if (!name) {
                return res.status(400).json({ message: 'El nombre es obligatorio' });
            }
            if (isNaN(price) || price <= 0) {
                return res.status(400).json({ message: 'El precio debe ser un número válido mayor a 0' });
            }

            // req.user.id viene del token JWT decodificado por el middleware verifyToken
            // No se acepta del body: el servidor decide quién es el creador basándose en la sesión
            const creadorId = req.user.id;

            const newProduct = await ProductService.create(name, price, creadorId);
            res.status(201).json({
                message: 'Producto creado exitosamente',
                product: newProduct
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al crear el producto' });
        }
    }

    // Actualizar producto (Admin)
    static async update(req, res) {
        try {
            const { id } = req.params;
            const { name, price } = req.body;

            // Validaciones parciales en caso de enviarlas
            if (name !== undefined && !name) {
                return res.status(400).json({ message: 'El nombre no puede estar vacío' });
            }
            if (price !== undefined && (isNaN(price) || price <= 0)) {
                return res.status(400).json({ message: 'El precio debe ser un número válido mayor a 0' });
            }

            const updatedProduct = await ProductService.update(id, name, price);
            if (!updatedProduct) {
                return res.status(404).json({ message: 'Producto no encontrado para actualizar' });
            }

            res.status(200).json({
                message: 'Producto actualizado exitosamente',
                product: updatedProduct
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al actualizar el producto' });
        }
    }

    // Eliminar producto (Admin)
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const deletedProduct = await ProductService.delete(id);
            
            if (!deletedProduct) {
                return res.status(404).json({ message: 'Producto no encontrado para eliminar' });
            }

            res.status(200).json({
                message: 'Producto eliminado correctamente',
                product: deletedProduct
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al eliminar el producto' });
        }
    }
}

module.exports = ProductController;
