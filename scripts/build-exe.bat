@echo off
REM HORRROR — сборка Windows .exe (запускать на Windows с установленным Node.js)
setlocal
cd /d "%~dp0.."

echo [1/3] Установка зависимостей...
call npm install
if errorlevel 1 goto :err

echo [2/3] Сборка игры...
call npm run build
if errorlevel 1 goto :err

echo [3/3] Упаковка в .exe (Electron)...
call npx electron-builder --win --x64 --publish never
if errorlevel 1 goto :err

echo.
echo Готово! Файлы:
echo   release\HORRROR-Setup-1.0.0-x64.exe — установщик
echo   release\HORRROR-Portable-1.0.0-x64.exe — запуск без установки
echo.
pause
exit /b 0

:err
echo.
echo ОШИБКА сборки. Проверь, что установлен Node.js 20+ и есть интернет.
pause
exit /b 1
