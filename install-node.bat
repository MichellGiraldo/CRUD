@echo off
echo ========================================
echo    Instalador de Node.js y npm
echo ========================================
echo.

echo Verificando si Node.js ya esta instalado...
node --version >nul 2>&1
if %errorlevel% == 0 (
    echo Node.js ya esta instalado!
    node --version
    npm --version
    echo.
    echo Continuando con la instalacion del proyecto...
    goto :install_project
)

echo Node.js no esta instalado. Descargando e instalando...
echo.

echo Descargando Node.js desde el sitio oficial...
echo Esto puede tomar unos minutos...
echo.

REM Crear directorio temporal
if not exist "%TEMP%\nodejs_install" mkdir "%TEMP%\nodejs_install"
cd /d "%TEMP%\nodejs_install"

REM Descargar Node.js LTS para Windows
echo Descargando Node.js LTS...
powershell -Command "& {Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.10.0/node-v20.10.0-x64.msi' -OutFile 'nodejs-installer.msi'}"

if not exist "nodejs-installer.msi" (
    echo Error al descargar Node.js
    echo Por favor, instala Node.js manualmente desde: https://nodejs.org
    pause
    exit /b 1
)

echo.
echo Instalando Node.js...
echo Sigue las instrucciones del instalador que se abrira...
echo.
start /wait nodejs-installer.msi

echo.
echo Verificando instalacion...
node --version >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Node.js instalado correctamente!
    node --version
    npm --version
) else (
    echo ❌ Error en la instalacion de Node.js
    echo Por favor, instala Node.js manualmente desde: https://nodejs.org
    pause
    exit /b 1
)

:install_project
echo.
echo ========================================
echo    Instalando dependencias del proyecto
echo ========================================
echo.

REM Volver al directorio del proyecto
cd /d "%~dp0"

echo Instalando dependencias de Node.js...
npm install

if %errorlevel% == 0 (
    echo.
    echo ✅ Dependencias instaladas correctamente!
    echo.
    echo ========================================
    echo    Inicializando base de datos
    echo ========================================
    echo.
    
    echo Verificando MySQL...
    mysql --version >nul 2>&1
    if %errorlevel% == 0 (
        echo MySQL encontrado. Inicializando base de datos...
        npm run init-db
        if %errorlevel% == 0 (
            echo ✅ Base de datos inicializada!
        ) else (
            echo ⚠️  Error al inicializar la base de datos
            echo Verifica que MySQL este ejecutandose
        )
    ) else (
        echo ⚠️  MySQL no encontrado
        echo Por favor, instala MySQL desde: https://dev.mysql.com/downloads/
        echo O usa XAMPP: https://www.apachefriends.org/
    )
    
    echo.
    echo ========================================
    echo    Instalacion Completada
    echo ========================================
    echo.
    echo Para iniciar el servidor, ejecuta:
    echo   npm start
    echo.
    echo O usa el archivo start.bat
    echo.
) else (
    echo ❌ Error al instalar dependencias
    echo Verifica tu conexion a internet
)

echo.
pause


