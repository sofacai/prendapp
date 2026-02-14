@echo off
REM Script para iniciar PrendApp con Ngrok en Windows
REM Uso: start-with-ngrok.bat

echo =========================================
echo   PrendApp - Inicio con Ngrok
echo =========================================
echo.

cd /d "%~dp0\frontend"

REM Verificar si node_modules existe
if not exist "node_modules\" (
    echo [93m📦 Instalando dependencias...[0m
    call npm install
    if errorlevel 1 (
        echo [91m❌ Error al instalar dependencias[0m
        pause
        exit /b 1
    )
    echo [92m✅ Dependencias instaladas[0m
    echo.
)

REM Verificar si ngrok está instalado
where ngrok >nul 2>&1
if errorlevel 1 (
    echo [91m❌ Ngrok no está instalado[0m
    echo.
    echo Por favor instala ngrok:
    echo   - Windows: choco install ngrok
    echo   - O descarga desde https://ngrok.com/download
    echo.
    pause
    exit /b 1
)

echo [94m🚀 Iniciando servidor Angular...[0m
echo.

REM Iniciar Angular en una nueva ventana
start "Angular Dev Server" cmd /k "npm start"

echo [93m⏳ Esperando a que Angular inicie (15 segundos)...[0m
timeout /t 15 /nobreak >nul

echo [92m✅ Angular debería estar corriendo en http://localhost:4200[0m
echo.

echo [94m🌐 Iniciando Ngrok...[0m
echo.
echo [93m📱 Usa la URL de Ngrok para acceder desde tu celular[0m
echo    (Busca la línea 'Forwarding' con la URL .ngrok-free.app)
echo.
echo [91m   Presiona Ctrl+C para detener Ngrok[0m
echo    (Cierra manualmente la ventana de Angular cuando termines)
echo.

REM Iniciar ngrok
ngrok http 4200

echo.
echo [92m✅ Ngrok detenido[0m
echo [93m⚠️  Recuerda cerrar la ventana de Angular manualmente[0m
pause
