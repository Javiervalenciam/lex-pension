@echo off
setlocal EnableDelayedExpansion
title Lex ^& Pension - Servidor de desarrollo
cd /d "%~dp0"

echo ============================================
echo   Lex ^& Pension ^| Iniciar sitio web
echo ============================================
echo.

REM --- 1. Verificar que pnpm este disponible ---
where pnpm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] No se encontro pnpm en el PATH.
    echo         Instala Node.js y luego:  npm install -g pnpm
    echo.
    pause
    exit /b 1
)

REM --- 2. Liberar el puerto 3000 por si quedo ocupado ---
echo [1/3] Verificando puerto 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
    echo        Puerto 3000 ocupado por PID %%a. Liberando...
    taskkill /PID %%a /F >nul 2>nul
)

REM --- 3. Instalar dependencias si falta node_modules ---
if not exist "node_modules\" (
    echo [2/3] node_modules no existe. Instalando dependencias...
    call pnpm install
    if errorlevel 1 (
        echo [ERROR] Fallo la instalacion de dependencias.
        pause
        exit /b 1
    )
) else (
    echo [2/3] Dependencias ya instaladas. Omitiendo instalacion.
)

REM --- 4. Arrancar el servidor de desarrollo ---
echo [3/3] Arrancando servidor en http://localhost:3000
echo.
echo     Para detenerlo: cierra esta ventana o ejecuta cerrar.bat
echo.

REM Abrir el navegador tras una breve espera (~3s) para que Vite este listo.
start "" /min cmd /c "%SystemRoot%\System32\ping.exe -n 4 127.0.0.1 >nul & start http://localhost:3000"

call pnpm dev

REM Si pnpm dev termina (Ctrl+C o cierre), liberar el puerto por seguridad.
echo.
echo Servidor detenido. Liberando puerto 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>nul
)
endlocal
