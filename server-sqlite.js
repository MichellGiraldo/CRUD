const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5500',
    credentials: true
}));
app.use(express.json());

// Configuración de la base de datos SQLite
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Inicializar base de datos
db.serialize(() => {
    // Crear tabla de usuarios
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            user_type TEXT CHECK(user_type IN ('empleado', 'administrador')) NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Crear tabla de empleados
    db.run(`
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            address TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Crear usuario administrador por defecto
    db.get("SELECT id FROM users WHERE username = 'admin'", (err, row) => {
        if (!row) {
            bcrypt.hash('admin123', 10, (err, hashedPassword) => {
                if (!err) {
                    db.run(
                        "INSERT INTO users (name, username, password, user_type) VALUES (?, ?, ?, ?)",
                        ['Administrador', 'admin', hashedPassword, 'administrador']
                    );
                    console.log('✅ Usuario administrador creado: admin / admin123');
                }
            });
        }
    });
});

// Middleware de autenticación
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token de acceso requerido' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'tu_clave_secreta_muy_segura_aqui_123456789', (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Token inválido' });
        }
        req.user = user;
        next();
    });
};

// Rutas de autenticación
app.post('/api/auth/register', [
    body('name').notEmpty().withMessage('El nombre es requerido'),
    body('username').isLength({ min: 3 }).withMessage('El usuario debe tener al menos 3 caracteres'),
    body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('userType').isIn(['empleado', 'administrador']).withMessage('Tipo de usuario inválido')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { name, username, password, userType } = req.body;

    // Verificar si el usuario ya existe
    db.get('SELECT id FROM users WHERE username = ?', [username], (err, row) => {
        if (err) {
            return res.status(500).json({ message: 'Error interno del servidor' });
        }

        if (row) {
            return res.status(400).json({ message: 'El nombre de usuario ya existe' });
        }

        // Hash de la contraseña
        bcrypt.hash(password, 10, (err, hashedPassword) => {
            if (err) {
                return res.status(500).json({ message: 'Error interno del servidor' });
            }

            // Crear usuario
            db.run(
                'INSERT INTO users (name, username, password, user_type) VALUES (?, ?, ?, ?)',
                [name, username, hashedPassword, userType],
                function(err) {
                    if (err) {
                        return res.status(500).json({ message: 'Error interno del servidor' });
                    }

                    res.status(201).json({
                        message: 'Usuario registrado exitosamente',
                        userId: this.lastID
                    });
                }
            );
        });
    });
});

app.post('/api/auth/login', [
    body('username').notEmpty().withMessage('El usuario es requerido'),
    body('password').notEmpty().withMessage('La contraseña es requerida')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    // Buscar usuario
    db.get(
        'SELECT id, name, username, password, user_type FROM users WHERE username = ?',
        [username],
        (err, user) => {
            if (err) {
                return res.status(500).json({ message: 'Error interno del servidor' });
            }

            if (!user) {
                return res.status(401).json({ message: 'Credenciales inválidas' });
            }

            // Verificar contraseña
            bcrypt.compare(password, user.password, (err, validPassword) => {
                if (err || !validPassword) {
                    return res.status(401).json({ message: 'Credenciales inválidas' });
                }

                // Generar token JWT
                const token = jwt.sign(
                    { 
                        id: user.id, 
                        username: user.username, 
                        userType: user.user_type 
                    },
                    process.env.JWT_SECRET || 'tu_clave_secreta_muy_segura_aqui_123456789',
                    { expiresIn: '24h' }
                );

                res.json({
                    message: 'Login exitoso',
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        username: user.username,
                        userType: user.user_type
                    }
                });
            });
        }
    );
});

// Rutas de empleados
app.get('/api/employees', authenticateToken, (req, res) => {
    db.all(
        'SELECT id, first_name, last_name, phone, email, address, created_at FROM employees ORDER BY created_at DESC',
        (err, rows) => {
            if (err) {
                return res.status(500).json({ message: 'Error interno del servidor' });
            }

            const formattedEmployees = rows.map(emp => ({
                id: emp.id,
                firstName: emp.first_name,
                lastName: emp.last_name,
                phone: emp.phone,
                email: emp.email,
                address: emp.address,
                createdAt: new Date(emp.created_at).toLocaleDateString()
            }));

            res.json(formattedEmployees);
        }
    );
});

app.post('/api/employees', authenticateToken, [
    body('firstName').notEmpty().withMessage('El nombre es requerido'),
    body('lastName').notEmpty().withMessage('El apellido es requerido'),
    body('phone').notEmpty().withMessage('El teléfono es requerido'),
    body('email').isEmail().withMessage('El email debe ser válido'),
    body('address').notEmpty().withMessage('La dirección es requerida')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { firstName, lastName, phone, email, address } = req.body;

    db.run(
        'INSERT INTO employees (first_name, last_name, phone, email, address) VALUES (?, ?, ?, ?, ?)',
        [firstName, lastName, phone, email, address],
        function(err) {
            if (err) {
                return res.status(500).json({ message: 'Error interno del servidor' });
            }

            res.status(201).json({
                message: 'Empleado registrado exitosamente',
                employeeId: this.lastID
            });
        }
    );
});

app.put('/api/employees/:id', authenticateToken, [
    body('firstName').notEmpty().withMessage('El nombre es requerido'),
    body('lastName').notEmpty().withMessage('El apellido es requerido'),
    body('phone').notEmpty().withMessage('El teléfono es requerido'),
    body('email').isEmail().withMessage('El email debe ser válido'),
    body('address').notEmpty().withMessage('La dirección es requerida')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { firstName, lastName, phone, email, address } = req.body;

    db.run(
        'UPDATE employees SET first_name = ?, last_name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
        [firstName, lastName, phone, email, address, id],
        function(err) {
            if (err) {
                return res.status(500).json({ message: 'Error interno del servidor' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ message: 'Empleado no encontrado' });
            }

            res.json({ message: 'Empleado actualizado exitosamente' });
        }
    );
});

app.delete('/api/employees/:id', authenticateToken, (req, res) => {
    const { id } = req.params;

    db.run(
        'DELETE FROM employees WHERE id = ?',
        [id],
        function(err) {
            if (err) {
                return res.status(500).json({ message: 'Error interno del servidor' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ message: 'Empleado no encontrado' });
            }

            res.json({ message: 'Empleado eliminado exitosamente' });
        }
    );
});

// Ruta de prueba
app.get('/api/health', (req, res) => {
    res.json({ message: 'Servidor funcionando correctamente', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 Base de datos: SQLite (database.sqlite)`);
    console.log(`🔑 Usuario admin: admin / admin123`);
});

// Cerrar base de datos al cerrar el servidor
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error al cerrar la base de datos:', err.message);
        }
        console.log('Base de datos cerrada.');
        process.exit(0);
    });
});

module.exports = app;


