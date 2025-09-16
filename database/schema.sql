-- Script SQL para crear la base de datos y tablas
-- Ejecutar este script si no usas el script automático de Node.js

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS `crud_empleados` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Usar la base de datos
USE `crud_empleados`;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `username` VARCHAR(50) UNIQUE NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `user_type` ENUM('empleado', 'administrador') NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de empleados
CREATE TABLE IF NOT EXISTS `employees` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `email` VARCHAR(100) UNIQUE NOT NULL,
    `address` TEXT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar usuario administrador por defecto
-- Nota: La contraseña 'admin123' debe ser hasheada con bcrypt
-- Este INSERT se maneja automáticamente en el script de Node.js
-- INSERT INTO `users` (`name`, `username`, `password`, `user_type`) 
-- VALUES ('Administrador', 'admin', '$2a$10$...', 'administrador');

-- Índices para mejorar el rendimiento
CREATE INDEX `idx_users_username` ON `users` (`username`);
CREATE INDEX `idx_employees_email` ON `employees` (`email`);
CREATE INDEX `idx_employees_created_at` ON `employees` (`created_at`);


