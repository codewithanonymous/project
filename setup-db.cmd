@echo off
setlocal

cd /d "%~dp0"

if "%PGUSER%"=="" set PGUSER=postgres
if "%PGHOST%"=="" set PGHOST=localhost
if "%PGPORT%"=="" set PGPORT=5432

if "%PGPASSWORD%"=="" (
  set /p PGPASSWORD=Enter PostgreSQL password for user %PGUSER%:
)

echo.
echo Creating database function_hall if missing...
psql -U %PGUSER% -h %PGHOST% -p %PGPORT% -d postgres -tc "SELECT 1 FROM pg_database WHERE datname='function_hall';" | findstr /C:"1" >nul
if errorlevel 1 (
  createdb -U %PGUSER% -h %PGHOST% -p %PGPORT% function_hall
)

echo Applying schema from backend\sql\schema.sql ...
psql -U %PGUSER% -h %PGHOST% -p %PGPORT% -d function_hall -f "backend\sql\schema.sql"
if errorlevel 1 (
  echo.
  echo Failed to apply schema. Check PostgreSQL credentials and installation.
  exit /b 1
)

echo.
echo Database setup completed.
endlocal
