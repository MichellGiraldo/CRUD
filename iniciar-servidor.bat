@echo off
echo ========================================
echo    Sistema CRUD de Empleados
echo ========================================
echo.

REM Agregar Node.js al PATH para esta sesion
set PATH=%PATH%;C:\Program Files\nodejs\

echo Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js no encontrado en C:\Program Files\nodejs\
    echo Por favor, instala Node.js desde: https://nodejs.org
    pause
    exit /b 1
)

echo Node.js encontrado!
echo.

echo Iniciando servidor...
echo ========================================
echo   Servidor: http://localhost:3000
echo   Usuario: admin
echo   Contraseña: admin123
echo ========================================
echo.
echo Abre index.html en tu navegador
echo Presiona Ctrl+C para detener el servidor
echo.

node server-sqlite.js


