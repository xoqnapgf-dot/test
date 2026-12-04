@echo off
REM One-click local server for THE AQUIFER LUNG. Serves dist\ (builds first if missing).
cd /d "%~dp0"
if not exist dist\index.html (
  echo dist\index.html not found - building...
  call npm install && call npm run build
  if errorlevel 1 ( echo Build failed & pause & exit /b 1 )
)
echo Open http://localhost:8000 in a desktop browser (WebGL 2 required).
where python >nul 2>nul
if %errorlevel%==0 (
  cd dist && python -m http.server 8000
) else (
  npx --yes serve -l 8000 dist
)
pause
