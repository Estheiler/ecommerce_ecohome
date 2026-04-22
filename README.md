# EcoHome E-commerce Backend

Este es el backend completo para una plataforma de e-commerce desarrollado con Node.js, Express y PostgreSQL.

## Tecnologías Utilizadas
- **Node.js**: Entorno de ejecución de JavaScript.
- **Express.js**: Framework para el desarrollo de servidores HTTP.
- **PostgreSQL**: Base de datos relacional para la persistencia de datos.
- **JWT (Json Web Token)**: Estándar para la autenticación de usuarios.
- **bcryptjs**: Librería para el hasheo seguro de contraseñas.
- **dotenv**: Gestión de variables de entorno.
- **morgan**: Middleware para el registro de logs de peticiones.

---

## Instrucciones para Ejecutar el Proyecto

1. **Requisitos Previos**: Tener instalado Node.js y una instancia de PostgreSQL corriendo.
2. **Base de Datos**: Ejecuta el script SQL proporcionado (`database.sql`) en tu servidor PostgreSQL para crear las tablas necesarias.
3. **Dependencias**: Instala los paquetes necesarios:
   ```bash
   npm install
   ```
4. **Configuración**: Crea y ajusta el archivo `.env` con tus credenciales de PostgreSQL:
   ```env
   DB_HOST=localhost
   DB_USER=postgres
   DB_PASS=tu_contrasena
   DB_NAME=ecommerce_db
   DB_PORT=5432
   JWT_SECRET=tu_secreto_jwt
   PORT=3000
   ```
5. **Iniciar Servidor**: 
   ```bash
   node server.js
   ```

---

## Ejemplos de Pruebas (cURL)

Sigue estos pasos en orden para probar el flujo completo:

### 1. Signup (Registro de Usuario)
De forma predeterminada, los nuevos usuarios tienen el rol de `client`.
```bash
curl -X POST http://localhost:3000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"username": "milton_user", "email": "milton@example.com", "password": "password123"}'
```

### 2. Login (Inicio de Sesión)
Este endpoint retornará un token JWT necesario para las rutas protegidas.
```bash
curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "milton@example.com", "password": "password123"}'
```

### (Importante para Admin) Cambio de Rol Manual
Por seguridad, el rol 'admin' no se puede asignar desde el signup público. Debes cambiarlo manualmente en la base de datos para probar el CRUD de productos:
```sql
UPDATE users SET role = 'admin' WHERE email = 'milton@example.com';
```

### 3. Crear Producto (Protegida - Solo Admin)
Reemplaza `<TU_JWT_TOKEN>` con el token obtenido en el login.
```bash
curl -X POST http://localhost:3000/api/products \
     -H "Authorization: Bearer <TU_JWT_TOKEN>" \
     -H "Content-Type: application/json" \
     -d '{"name": "Laptop Pro", "price": 1250.99}'
```

### Ejemplo de Error: Crear sin Token
Debería retornar un error 401.
```bash
curl -X POST http://localhost:3000/api/products \
     -H "Content-Type: application/json" \
     -d '{"name": "Infiltrado", "price": 100}'
```

### 4. Consultar Productos (Público)
```bash
curl -X GET http://localhost:3000/api/products
```

---

## Conceptos Clave

### Garantía de Persistencia
La persistencia se garantiza mediante PostgreSQL, una base de datos relacional robusta. Al usar un servidor de base de datos externo al código del servidor, los datos se almacenan en el disco físico. Si el servidor de Node.js se reinicia, los datos permanecen seguros e íntegros en PostgreSQL, permitiendo que la plataforma continúe operando con la misma información al reconectarse.

### Autenticación JWT
JWT (JSON Web Token) permite transmitir información de forma segura entre el servidor y el cliente. 
1. El cliente inicia sesión y, si es válido, el servidor genera un token firmado con un `JWT_SECRET`.
2. El token se envía al cliente, quien debe enviarlo en la cabecera `Authorization: Bearer <token>` en cada petición posterior.
3. El servidor valida la firma del token sin necesidad de consultar la base de datos en cada petición, lo que hace al sistema más eficiente y escalable (stateless).

### Control de Acceso por Roles
Se implementa a través de un Middleware de autorización (`role.middleware.js`). Una vez validado el JWT, el servidor extrae el rol contenido en el payload del token. Si la ruta requiere un rol de `admin`, el middleware comprueba si el usuario lo posee. Si no es así, bloquea el acceso con un código HTTP 403 (Forbidden), impidiendo que clientes regulares realicen acciones administrativas como crear o borrar productos.
