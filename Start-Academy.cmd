@echo off
setlocal
cd /d "%~dp0"
if exist ".preview\node.exe" set "PATH=%CD%\.preview;%PATH%"
if not exist "node_modules\next\dist\bin\next" (
  call npm ci
  if errorlevel 1 goto done
)
if not exist ".next\BUILD_ID" (
  node node_modules\next\dist\bin\next build --webpack
  if errorlevel 1 goto done
)
echo Open http://127.0.0.1:3000/
node node_modules\next\dist\bin\next start -H 127.0.0.1 -p 3000
:done
pause
