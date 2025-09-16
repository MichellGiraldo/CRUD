#!/bin/bash

echo "========================================"
echo "   Sistema CRUD de Empleados"
echo "========================================"
echo

echo "Verificando dependencias..."
if [ ! -d "node_modules" ]; then
    echo "Instalando dependencias de Node.js..."
    npm install
    if [ $? -ne 0 ]; then
        echo "Error al instalar dependencias"
        exit 1
    fi
fi

echo
echo "Inicializando base de datos..."
node scripts/init-database.js
if [ $? -ne 0 ]; then
    echo "Error al inicializar la base de datos"
    exit 1
fi

echo
echo "Iniciando servidor..."
echo "El servidor estará disponible en: http://localhost:3000"
echo "Abre index.html en tu navegador para usar la aplicación"
echo
echo "Presiona Ctrl+C para detener el servidor"
echo

node server.js


