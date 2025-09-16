@echo off
echo ========================================
echo    Sistema CRUD de Empleados (SQLite)
echo ========================================
echo.

echo Iniciando servidor con SQLite...
echo El servidor estara disponible en: http://localhost:3000
echo Abre index.html en tu navegador para usar la aplicacion
echo.
echo Usuario administrador: admin / admin123
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

node server-sqlite.js
pause


