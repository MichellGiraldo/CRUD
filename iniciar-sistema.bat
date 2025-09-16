@echo off
title Sistema CRUD de Empleados
color 0A

echo ========================================
echo    Sistema CRUD de Empleados
echo ========================================
echo.

REM Agregar Node.js al PATH
set PATH=%PATH%;C:\Program Files\nodejs\

echo Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ❌ ERROR: Node.js no encontrado
    echo.
    echo Solucion:
    echo 1. Instala Node.js desde: https://nodejs.org
    echo 2. O ejecuta: .\install-node.bat
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js encontrado!
echo.

echo Verificando dependencias...
if not exist node_modules (
    echo Instalando dependencias...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Error al instalar dependencias
        pause
        exit /b 1
    )
)

echo ✅ Dependencias OK!
echo.

echo ========================================
echo   INICIANDO SERVIDOR
echo ========================================
echo.
echo 🌐 Servidor: http://localhost:3000
echo 👤 Usuario: admin
echo 🔑 Contraseña: admin123
echo.
echo 📱 Abre index.html en tu navegador
echo ⏹️  Presiona Ctrl+C para detener
echo.
echo ========================================
echo.

node server-sqlite.js

echo.
echo Servidor detenido.
pause


