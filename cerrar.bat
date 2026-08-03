@echo off
setlocal
title Lex ^& Pension - Detener servidor
cd /d "%~dp0"

echo ============================================
echo   Lex ^& Pension ^| Detener app y liberar puertos
echo ============================================
echo.

REM --- 1. Matar procesos que escuchen en el puerto 3000 ---
set "ENCONTRADO=0"
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
    echo Puerto 3000 ocupado por PID %%a. Terminando proceso...
    taskkill /PID %%a /F >nul 2>nul
    set "ENCONTRADO=1"
)

REM --- 2. Cerrar procesos node/esbuild cuyo comando apunte a este proyecto ---
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe' or Name='esbuild.exe'\" | Where-Object { $_.CommandLine -like '*lex-pension*' } | ForEach-Object { Write-Host ('Terminando ' + $_.Name + ' PID ' + $_.ProcessId); Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" 2>nul
if not errorlevel 1 set "ENCONTRADO=1"

echo.
if "%ENCONTRADO%"=="1" (
    echo Servidor detenido y puertos liberados correctamente.
) else (
    echo No habia ningun servidor activo en este proyecto.
)
echo.

REM Cierre automatico sin dejar la ventana abierta (pausa de ~2s).
%SystemRoot%\System32\ping.exe -n 3 127.0.0.1 >nul
endlocal
exit /b 0
