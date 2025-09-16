# Sistema CRUD de Empleados con Base de Datos

Un sistema completo de gestión de empleados con autenticación de usuarios, desarrollado con Node.js, Express, MySQL y frontend HTML/CSS/JavaScript.

## 🚀 Características

- **Autenticación segura** con JWT y hash de contraseñas
- **CRUD completo** de empleados (Crear, Leer, Actualizar, Eliminar)
- **Registro de usuarios** con tipos (Empleado/Administrador)
- **Interfaz moderna y responsiva**
- **Base de datos MySQL** para persistencia de datos
- **APIs REST** para comunicación frontend-backend
- **Validación de datos** en frontend y backend

## 📋 Requisitos Previos

- **Node.js** (versión 14 o superior)
- **MySQL** (versión 5.7 o superior)
- **Navegador web** moderno

## 🛠️ Instalación

### 1. Clonar/Descargar el proyecto
```bash
# Si tienes git instalado
git clone <url-del-repositorio>
cd CRUD
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar la base de datos

#### Opción A: Usar el script automático
```bash
npm run init-db
```

#### Opción B: Configuración manual
1. Crear una base de datos MySQL llamada `crud_empleados`
2. Ejecutar el script SQL en `database/schema.sql`

### 4. Configurar variables de entorno
Edita el archivo `config.env` con tus datos de MySQL:

```env
DB_HOST=localhost
DB_USER=tu_usuario_mysql
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=crud_empleados
DB_PORT=3306
JWT_SECRET=tu_clave_secreta_muy_segura
```

### 5. Iniciar el servidor
```bash
# Modo desarrollo (con auto-reload)
npm run dev

# Modo producción
npm start
```

### 6. Abrir la aplicación
- Abre `index.html` en tu navegador
- O usa un servidor local como Live Server en VS Code

## 🔑 Usuarios por Defecto

El sistema crea automáticamente un usuario administrador:

- **Usuario:** `admin`
- **Contraseña:** `admin123`
- **Tipo:** Administrador

## 📁 Estructura del Proyecto

```
CRUD/
├── index.html              # Página de login
├── crud.html              # Página principal del CRUD
├── register.html           # Página de registro de usuarios
├── script.js              # Lógica del frontend
├── styles.css             # Estilos CSS
├── server.js              # Servidor Express
├── package.json           # Dependencias de Node.js
├── config.env             # Variables de entorno
├── scripts/
│   └── init-database.js   # Script de inicialización de BD
└── README.md              # Este archivo
```

## 🔌 APIs Disponibles

### Autenticación
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión

### Empleados
- `GET /api/employees` - Obtener lista de empleados
- `POST /api/employees` - Crear nuevo empleado
- `PUT /api/employees/:id` - Actualizar empleado
- `DELETE /api/employees/:id` - Eliminar empleado

### Salud del Sistema
- `GET /api/health` - Verificar estado del servidor

## 🗄️ Esquema de Base de Datos

### Tabla `users`
- `id` - ID único (AUTO_INCREMENT)
- `name` - Nombre completo
- `username` - Nombre de usuario (único)
- `password` - Contraseña hasheada
- `user_type` - Tipo de usuario (empleado/administrador)
- `created_at` - Fecha de creación
- `updated_at` - Fecha de última actualización

### Tabla `employees`
- `id` - ID único (AUTO_INCREMENT)
- `first_name` - Nombre
- `last_name` - Apellido
- `phone` - Teléfono
- `email` - Correo electrónico (único)
- `address` - Dirección
- `created_at` - Fecha de creación
- `updated_at` - Fecha de última actualización

## 🔒 Seguridad

- **Contraseñas hasheadas** con bcryptjs
- **Tokens JWT** para autenticación
- **Validación de datos** en frontend y backend
- **CORS configurado** para seguridad
- **Sanitización de inputs** para prevenir inyecciones

## 🚨 Solución de Problemas

### Error de conexión a la base de datos
1. Verifica que MySQL esté ejecutándose
2. Confirma las credenciales en `config.env`
3. Asegúrate de que la base de datos existe

### Error 401 (No autorizado)
1. Verifica que el token JWT sea válido
2. Asegúrate de estar logueado
3. Revisa la consola del navegador para errores

### Error de CORS
1. Verifica que el frontend esté en la URL correcta
2. Actualiza `FRONTEND_URL` en `config.env`

## 📝 Uso

1. **Registrarse:** Ve a "Registrarse aquí" en la página de login
2. **Iniciar sesión:** Usa las credenciales creadas
3. **Gestionar empleados:** En la página principal del CRUD
4. **Editar empleados:** Haz clic en "Editar" en cualquier tarjeta
5. **Eliminar empleados:** Haz clic en "Eliminar" y confirma

## 🛠️ Desarrollo

### Agregar nuevas funcionalidades
1. Modifica el backend en `server.js`
2. Actualiza el frontend en `script.js`
3. Agrega estilos en `styles.css` si es necesario

### Modificar la base de datos
1. Actualiza el esquema en `scripts/init-database.js`
2. Ejecuta `npm run init-db` para aplicar cambios

## 📄 Licencia

MIT License - Puedes usar este proyecto libremente.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📞 Soporte

Si tienes problemas o preguntas:
1. Revisa la sección de solución de problemas
2. Verifica los logs del servidor
3. Consulta la documentación de las APIs

