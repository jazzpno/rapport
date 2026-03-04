@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"

set "PY_EXE="
for /f "delims=" %%P in ('py -3 -c "import sys;print(sys.executable)" 2^>nul') do set "PY_EXE=%%P"
if not defined PY_EXE for /f "delims=" %%P in ('python -c "import sys;print(sys.executable)" 2^>nul') do set "PY_EXE=%%P"
if not defined PY_EXE set "PY_EXE=%LocalAppData%\Programs\Python\Python314\python.exe"

if not exist "%PY_EXE%" (
  echo [ERROR] Python executable not found.
  pause
  exit /b 1
)

echo [INFO] Python executable: %PY_EXE%
"%PY_EXE%" desktop_launcher.py
