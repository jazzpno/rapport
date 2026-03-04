@echo off
setlocal EnableExtensions
cd /d "%~dp0"

set "REPO_URL=https://github.com/jazzpno/rapport"
set "BRANCH=%~1"

if not defined BRANCH (
  for /f %%B in ('git rev-parse --abbrev-ref HEAD') do set "BRANCH=%%B"
)

if not defined BRANCH (
  echo [ERROR] Branch name could not be detected.
  exit /b 1
)

echo [INFO] Pushing branch: %BRANCH%
git push -u origin "%BRANCH%"
if errorlevel 1 goto :error

set "PR_URL=%REPO_URL%/compare/main...%BRANCH%?expand=1"
echo [OK] Pushed.
echo [INFO] Open PR URL:
echo %PR_URL%
start "" "%PR_URL%"
exit /b 0

:error
echo [ERROR] Push failed.
exit /b 1
