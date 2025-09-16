@echo off
echo ========================================
echo    Sistema CRUD de Empleados
echo ========================================
echo.

echo Iniciando servidor backend (SQLite)...
start "Backend Server" cmd /k "node server-sqlite.js"

timeout /t 3 /nobreak >nul

echo Iniciando servidor frontend...
start "Frontend Server" cmd /k "node server-frontend.js"

timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo   Servidores iniciados correctamente
echo ========================================
echo   Backend:  http://localhost:3000
echo   Frontend: http://localhost:5500
echo ========================================
echo.
echo Abre tu navegador y ve a: http://localhost:5500
echo.
echo Credenciales por defecto:
echo   Usuario: admin
echo   Contraseña: admin123
echo.
pause
