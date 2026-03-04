@echo off
setlocal EnableExtensions
set "SCRIPT_DIR=%~dp0"
pushd "%SCRIPT_DIR%" >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Failed to enter script directory: "%SCRIPT_DIR%"
  pause
  exit /b 1
)

REM Usage:
REM   build_windows_exe_force.cmd
REM   build_windows_exe_force.cmd "C:\Path\to\python.exe"

set "PY_EXE=%~1"
if not defined PY_EXE set "PY_EXE=%LocalAppData%\Programs\Python\Python314\python.exe"
if not exist "%PY_EXE%" (
  if exist "%LocalAppData%\Programs\Python\Python313\python.exe" set "PY_EXE=%LocalAppData%\Programs\Python\Python313\python.exe"
)
if not exist "%PY_EXE%" (
  if exist "%LocalAppData%\Programs\Python\Python312\python.exe" set "PY_EXE=%LocalAppData%\Programs\Python\Python312\python.exe"
)
if not exist "%PY_EXE%" (
  if exist "%LocalAppData%\Programs\Python\Python311\python.exe" set "PY_EXE=%LocalAppData%\Programs\Python\Python311\python.exe"
)
if not exist "%PY_EXE%" (
  if exist "%LocalAppData%\Programs\Python\Python310\python.exe" set "PY_EXE=%LocalAppData%\Programs\Python\Python310\python.exe"
)

if not exist "%PY_EXE%" (
  echo [ERROR] Python executable not found.
  echo [DIAG] where python
  where python 2>nul
  popd
  pause
  exit /b 1
)

echo [INFO] Using Python: %PY_EXE%
"%PY_EXE%" -V
if errorlevel 1 goto :error

"%PY_EXE%" -m pip install --upgrade pip
if errorlevel 1 goto :error

for /f %%V in ('"%PY_EXE%" -c "import sys;print(f'{sys.version_info[0]}.{sys.version_info[1]}')"' ) do set "PY_VER=%%V"
set "INSTALL_PRE=0"
if "%PY_VER%"=="3.14" set "INSTALL_PRE=1"

if "%INSTALL_PRE%"=="1" (
  "%PY_EXE%" -m pip install --pre pyinstaller
) else (
  "%PY_EXE%" -m pip install pyinstaller
)
if errorlevel 1 goto :error

taskkill /F /IM GCAF_TravelExpense_Offline.exe >nul 2>nul
timeout /t 1 /nobreak >nul 2>nul

"%PY_EXE%" -m PyInstaller --noconfirm --clean --onefile --windowed ^
  --name GCAF_TravelExpense_Offline ^
  --add-data "%SCRIPT_DIR%index.html;." ^
  --add-data "%SCRIPT_DIR%styles.css;." ^
  --add-data "%SCRIPT_DIR%app.js;." ^
  --add-data "%SCRIPT_DIR%tago_city_fares.json;." ^
  "%SCRIPT_DIR%desktop_launcher.py"
if errorlevel 1 goto :error

if not exist "dist\GCAF_TravelExpense_Offline.exe" goto :error

echo.
echo Build complete.
echo EXE: dist\GCAF_TravelExpense_Offline.exe
popd
pause
exit /b 0

:error
echo.
echo [ERROR] Build failed.
popd
pause
exit /b 1
