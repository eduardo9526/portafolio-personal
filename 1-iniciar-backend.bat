@echo off
title BACKEND - Spring Boot (puerto 8080)
cd /d "%~dp0backend"

rem --- Buscar Java (JDK 17+) si JAVA_HOME no esta definido ---
if not defined JAVA_HOME (
  for /d %%J in ("%USERPROFILE%\.jdks\*") do if exist "%%J\bin\java.exe" set "JAVA_HOME=%%J"
)
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"
echo JAVA_HOME=%JAVA_HOME%
java -version

rem --- Buscar Maven ---
set "MVN="
where mvn >nul 2>nul && set "MVN=mvn"
if not defined MVN if exist "%USERPROFILE%\maven\bin\mvn.cmd" set "MVN=%USERPROFILE%\maven\bin\mvn.cmd"
if not defined MVN for /d %%D in ("%USERPROFILE%\maven\*") do if exist "%%D\bin\mvn.cmd" set "MVN=%%D\bin\mvn.cmd"
if not defined MVN (
  echo.
  echo [ERROR] No se encontro Maven. Instala Maven o abre la carpeta backend en IntelliJ y ejecuta PortafolioApplication.
  pause
  exit /b 1
)

rem --- Clave para firmar los JWT: ya no tiene valor por defecto en el codigo ---
if not defined JWT_SECRET (
  echo.
  echo [ERROR] Falta la variable de entorno JWT_SECRET ^(minimo 32 caracteres^).
  echo Configurala UNA sola vez en esta cuenta de Windows con:
  echo     setx JWT_SECRET "una-clave-larga-y-aleatoria-de-32-o-mas-caracteres"
  echo Luego cierra esta ventana y vuelve a ejecutar 1-iniciar-backend.bat
  echo ^(Las pruebas con 3-ejecutar-pruebas.bat no la necesitan: usan una clave de prueba.^)
  pause
  exit /b 1
)

echo.
echo Usando Maven: %MVN%
echo Asegurate de que Laragon este iniciado (MySQL en verde).
echo.
call "%MVN%" spring-boot:run
pause
