@echo off
cd /d "%~dp0"

call setup-db.cmd
if errorlevel 1 exit /b 1

start "Function Hall Backend" cmd /k "%~dp0start-backend.cmd"
start "Function Hall Frontend" cmd /k "%~dp0start-frontend.cmd"

echo.
echo App startup triggered.
echo Backend: http://localhost:5000/api/health
echo Frontend: http://localhost:5173
