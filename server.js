const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
require('dotenv').config({ path: './config.env' });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5500',
    credentials: true
}));
app.use(express.json());

// Configuración de la base de datos
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'crud_empleados',
    port: process.env.DB_PORT || 3306
};

// Pool de conexiones
const pool = mysql.createPool(dbConfig);

// Middleware de autenticación
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token de acceso requerido' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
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
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, username, password, userType } = req.body;

        // Verificar si el usuario ya existe
        const [existingUser] = await pool.execute(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'El nombre de usuario ya existe' });
        }

        // Hash de la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear usuario
        const [result] = await pool.execute(
            'INSERT INTO users (name, username, password, user_type) VALUES (?, ?, ?, ?)',
            [name, username, hashedPassword, userType]
        );

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            userId: result.insertId
        });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
});

app.post('/api/auth/login', [
    body('username').notEmpty().withMessage('El usuario es requerido'),
    body('password').notEmpty().withMessage('La contraseña es requerida')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { username, password } = req.body;

        // Buscar usuario
        const [users] = await pool.execute(
            'SELECT id, name, username, password, user_type FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        const user = users[0];

        // Verificar contraseña
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        // Generar token JWT
        const token = jwt.sign(
            { 
                id: user.id, 
                username: user.username, 
                userType: user.user_type 
            },
            process.env.JWT_SECRET,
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
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
});

// Rutas de empleados
app.get('/api/employees', authenticateToken, async (req, res) => {
    try {
        const [employees] = await pool.execute(
            'SELECT id, first_name, last_name, phone, email, address, created_at FROM employees ORDER BY created_at DESC'
        );

        const formattedEmployees = employees.map(emp => ({
            id: emp.id,
            firstName: emp.first_name,
            lastName: emp.last_name,
            phone: emp.phone,
            email: emp.email,
            address: emp.address,
            createdAt: new Date(emp.created_at).toLocaleDateString()
        }));

        res.json(formattedEmployees);
    } catch (error) {
        console.error('Error al obtener empleados:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
});

app.post('/api/employees', authenticateToken, [
    body('firstName').notEmpty().withMessage('El nombre es requerido'),
    body('lastName').notEmpty().withMessage('El apellido es requerido'),
    body('phone').notEmpty().withMessage('El teléfono es requerido'),
    body('email').isEmail().withMessage('El email debe ser válido'),
    body('address').notEmpty().withMessage('La dirección es requerida')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { firstName, lastName, phone, email, address } = req.body;

        const [result] = await pool.execute(
            'INSERT INTO employees (first_name, last_name, phone, email, address) VALUES (?, ?, ?, ?, ?)',
            [firstName, lastName, phone, email, address]
        );

        res.status(201).json({
            message: 'Empleado registrado exitosamente',
            employeeId: result.insertId
        });
    } catch (error) {
        console.error('Error al crear empleado:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
});

app.put('/api/employees/:id', authenticateToken, [
    body('firstName').notEmpty().withMessage('El nombre es requerido'),
    body('lastName').notEmpty().withMessage('El apellido es requerido'),
    body('phone').notEmpty().withMessage('El teléfono es requerido'),
    body('email').isEmail().withMessage('El email debe ser válido'),
    body('address').notEmpty().withMessage('La dirección es requerida')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const { firstName, lastName, phone, email, address } = req.body;

        const [result] = await pool.execute(
            'UPDATE employees SET first_name = ?, last_name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
            [firstName, lastName, phone, email, address, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }

        res.json({ message: 'Empleado actualizado exitosamente' });
    } catch (error) {
        console.error('Error al actualizar empleado:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
});

app.delete('/api/employees/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.execute(
            'DELETE FROM employees WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }

        res.json({ message: 'Empleado eliminado exitosamente' });
    } catch (error) {
        console.error('Error al eliminar empleado:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
});

// Ruta de prueba
app.get('/api/health', (req, res) => {
    res.json({ message: 'Servidor funcionando correctamente', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 Base de datos: ${dbConfig.database}@${dbConfig.host}:${dbConfig.port}`);
});

module.exports = app;

