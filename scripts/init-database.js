const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../config.env' });

async function initDatabase() {
    let connection;
    
    try {
        // Conectar sin especificar base de datos para crearla
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT || 3306
        });

        console.log('🔌 Conectado a MySQL...');

        // Crear base de datos si no existe
        const dbName = process.env.DB_NAME || 'crud_empleados';
        await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        console.log(`📊 Base de datos '${dbName}' creada/verificada`);

        // Usar la base de datos
        await connection.execute(`USE \`${dbName}\``);

        // Crear tabla de usuarios
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                user_type ENUM('empleado', 'administrador') NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('👥 Tabla de usuarios creada/verificada');

        // Crear tabla de empleados
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS employees (
                id INT AUTO_INCREMENT PRIMARY KEY,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                address TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('👨‍💼 Tabla de empleados creada/verificada');

        // Insertar usuario administrador por defecto
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        await connection.execute(`
            INSERT IGNORE INTO users (name, username, password, user_type) 
            VALUES (?, ?, ?, ?)
        `, ['Administrador', 'admin', hashedPassword, 'administrador']);
        
        console.log('🔑 Usuario administrador creado:');
        console.log('   Usuario: admin');
        console.log('   Contraseña: admin123');

        console.log('\n✅ Base de datos inicializada correctamente!');
        console.log('\n📋 Próximos pasos:');
        console.log('1. Instalar dependencias: npm install');
        console.log('2. Iniciar servidor: npm start');
        console.log('3. Abrir http://localhost:3000/api/health para verificar');

    } catch (error) {
        console.error('❌ Error al inicializar la base de datos:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

initDatabase();

