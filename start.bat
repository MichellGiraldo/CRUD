@echo off
echo ========================================
echo    Sistema CRUD de Empleados
echo ========================================
echo.

echo Verificando dependencias...
if not exist node_modules (
    echo Instalando dependencias de Node.js...
    npm install
    if errorlevel 1 (
        echo Error al instalar dependencias
        pause
        exit /b 1
    )
)

echo.
echo Inicializando base de datos...
node scripts/init-database.js
if errorlevel 1 (
    echo Error al inicializar la base de datos
    pause
    exit /b 1
)

echo.
echo Iniciando servidor...
echo El servidor estara disponible en: http://localhost:3000
echo Abre index.html en tu navegador para usar la aplicacion
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

node server.js
pause


