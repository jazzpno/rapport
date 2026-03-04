@echo off
setlocal EnableExtensions EnableDelayedExpansion

REM Always run from this script's directory.
set "SCRIPT_DIR=%~dp0"
pushd "%SCRIPT_DIR%" >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Failed to enter script directory: "%SCRIPT_DIR%"
  pause
  exit /b 1
)

REM If previous EXE is running, stop it first (prevents WinError 5 on rebuild).
taskkill /F /IM GCAF_TravelExpense_Offline.exe >nul 2>nul
timeout /t 1 /nobreak >nul 2>nul

if exist "dist\GCAF_TravelExpense_Offline.exe" (
  del /F /Q "dist\GCAF_TravelExpense_Offline.exe" >nul 2>nul
  if exist "dist\GCAF_TravelExpense_Offline.exe" (
    echo [ERROR] dist\GCAF_TravelExpense_Offline.exe is locked.
    echo         Close running app / Explorer preview and retry.
    popd
    pause
    exit /b 1
  )
)

if not exist "desktop_launcher.py" (
  echo [ERROR] desktop_launcher.py not found.
  echo         Run this file inside the project folder.
  popd
  pause
  exit /b 1
)

REM Windows build: offline travel-expense calculator exe
REM Requirement: Python 3.10+ on Windows

set "PY_EXE="
call :find_python

if not defined PY_EXE (
  echo [ERROR] Python executable was not found.
  echo         This script now checks PATH, common install folders, and registry.
  echo.
  echo [DIAG] where py
  where py 2>nul
  if errorlevel 1 echo (not found)
  echo [DIAG] where python
  where python 2>nul
  if errorlevel 1 echo (not found)
  echo.
  echo [ACTION] Reinstall Python 3.10+ from python.org
  echo          and enable "Add Python to PATH".
  popd
  pause
  exit /b 1
)

echo [INFO] Python executable: "!PY_EXE!"
"!PY_EXE!" -V
if errorlevel 1 goto :error

"!PY_EXE!" -c "import sys; print(f'{sys.version_info[0]}.{sys.version_info[1]}')" > "%TEMP%\gcaf_pyver.txt" 2>nul
set /p PY_VER=<"%TEMP%\gcaf_pyver.txt"
del /q "%TEMP%\gcaf_pyver.txt" >nul 2>nul
echo [INFO] Python version: !PY_VER!
set "INSTALL_PRE=0"
if "!PY_VER!"=="3.14" (
  set "INSTALL_PRE=1"
  echo [WARN] Python 3.14 detected. Trying pre-release PyInstaller first.
)

"!PY_EXE!" -m pip install --upgrade pip
if errorlevel 1 goto :error

if "!INSTALL_PRE!"=="1" (
  "!PY_EXE!" -m pip install --pre pyinstaller
  if errorlevel 1 (
    echo [ERROR] PyInstaller pre-release install failed on Python !PY_VER!.
    echo         Please install Python 3.12 or 3.13 and retry.
    popd
    pause
    exit /b 1
  )
) else (
  "!PY_EXE!" -m pip install pyinstaller
  if errorlevel 1 (
    "!PY_EXE!" -m ensurepip --upgrade
    "!PY_EXE!" -m pip install pyinstaller
    if errorlevel 1 goto :error
  )
)

"!PY_EXE!" -m PyInstaller --noconfirm --clean --onefile --windowed ^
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

:find_python
if defined PYEXE if exist "%PYEXE%" (
  set "PY_EXE=%PYEXE%"
)
if defined PY_EXE goto :eof

if defined PYTHON_EXE if exist "%PYTHON_EXE%" (
  set "PY_EXE=%PYTHON_EXE%"
)
if defined PY_EXE goto :eof

if defined PYTHON if exist "%PYTHON%" (
  set "PY_EXE=%PYTHON%"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('py -3.14 -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('py -3.13 -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('py -3.12 -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('py -3.11 -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('py -3.10 -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('py -3 -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('python3 -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('python -c "import sys;print(sys.executable)" 2^>nul') do (
  set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for %%D in (
  "%LocalAppData%\Programs\Python\Python314\python.exe"
  "%LocalAppData%\Programs\Python\Python313\python.exe"
  "%LocalAppData%\Programs\Python\Python312\python.exe"
  "%LocalAppData%\Programs\Python\Python311\python.exe"
  "%LocalAppData%\Programs\Python\Python310\python.exe"
  "%ProgramFiles%\Python314\python.exe"
  "%ProgramFiles%\Python313\python.exe"
  "%ProgramFiles%\Python312\python.exe"
  "%ProgramFiles%\Python311\python.exe"
  "%ProgramFiles%\Python310\python.exe"
  "%ProgramFiles(x86)%\Python314\python.exe"
  "%ProgramFiles(x86)%\Python313\python.exe"
  "%ProgramFiles(x86)%\Python312\python.exe"
  "%ProgramFiles(x86)%\Python311\python.exe"
  "%ProgramFiles(x86)%\Python310\python.exe"
  "C:\Python314\python.exe"
  "C:\Python313\python.exe"
  "C:\Python312\python.exe"
  "C:\Python311\python.exe"
  "C:\Python310\python.exe"
) do (
  if exist "%%~fD" set "PY_EXE=%%~fD"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('where py 2^>nul') do (
  if /i "%%~nxP"=="py.exe" if not defined PY_EXE set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('where python 2^>nul') do (
  echo %%P | findstr /i /c:"WindowsApps\python.exe" >nul
  if errorlevel 1 if exist "%%P" if not defined PY_EXE set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "delims=" %%P in ('where python3 2^>nul') do (
  if exist "%%P" if not defined PY_EXE set "PY_EXE=%%P"
)
if defined PY_EXE goto :eof

for /f "tokens=2,*" %%A in ('reg query "HKCU\Software\Python\PythonCore" /s /v ExecutablePath 2^>nul ^| findstr /i "ExecutablePath"') do (
  if exist "%%B" set "PY_EXE=%%B"
)
if defined PY_EXE goto :eof

for /f "tokens=2,*" %%A in ('reg query "HKLM\Software\Python\PythonCore" /s /v ExecutablePath 2^>nul ^| findstr /i "ExecutablePath"') do (
  if exist "%%B" set "PY_EXE=%%B"
)
if defined PY_EXE goto :eof

for /d %%U in ("C:\Users\*") do (
  for /d %%V in ("%%~fU\AppData\Local\Programs\Python\Python3*") do (
    if exist "%%~fV\python.exe" if not defined PY_EXE set "PY_EXE=%%~fV\python.exe"
  )
)
goto :eof

:error
echo.
echo [ERROR] Build failed.
echo         Check the logs above and retry.
popd
pause
exit /b 1
