@echo off
setlocal EnableExtensions
cd /d "%~dp0"

set "BRANCH=%~1"
if not defined BRANCH (
  for /f %%D in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmm"') do set "STAMP=%%D"
  set "BRANCH=codex/work-%STAMP%"
)

echo [INFO] Preparing branch: %BRANCH%
git fetch origin main
if errorlevel 1 goto :error

git checkout main
if errorlevel 1 goto :error

git pull --ff-only origin main
if errorlevel 1 goto :error

git checkout -b "%BRANCH%"
if errorlevel 1 goto :error

echo [OK] Branch created: %BRANCH%
echo.
echo Next:
echo   1) make changes
echo   2) git add -A
echo   3) git commit -m "your message"
echo   4) push_and_open_pr.cmd %BRANCH%
exit /b 0

:error
echo [ERROR] Failed to create branch.
exit /b 1
