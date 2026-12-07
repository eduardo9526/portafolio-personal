@echo off
title PRUEBAS - backend (JUnit) y frontend (Karma + Jasmine)
cd /d "%~dp0"

if not defined JAVA_HOME (
  for /d %%J in ("%USERPROFILE%\.jdks\*") do if exist "%%J\bin\java.exe" set "JAVA_HOME=%%J"
)
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"

set "MVN="
where mvn >nul 2>nul && set "MVN=mvn"
if not defined MVN if exist "%USERPROFILE%\maven\bin\mvn.cmd" set "MVN=%USERPROFILE%\maven\bin\mvn.cmd"
if not defined MVN for /d %%D in ("%USERPROFILE%\maven\*") do if exist "%%D\bin\mvn.cmd" set "MVN=%%D\bin\mvn.cmd"

rem Las pruebas del backend usan H2 en memoria y una clave JWT de prueba
rem (backend/src/test/resources/config/application.properties): no necesitan Laragon ni JWT_SECRET.
echo ===== PRUEBAS BACKEND =====
if defined MVN (
  pushd backend
  call "%MVN%" test
  popd
) else (
  echo [AVISO] No se encontro Maven, se omiten las pruebas del backend.
)

echo.
echo ===== PRUEBAS FRONTEND =====
pushd frontend
if not exist node_modules call npm install
call npm test
popd

echo.
echo Listo.
pause
