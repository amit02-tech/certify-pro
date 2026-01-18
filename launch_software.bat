@echo off
echo Starting CertifyPro Desktop Software...
npm start
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] It looks like Node.js or Electron is not installed.
    echo Please make sure Node.js is installed from https://nodejs.org
    echo then run "npm install" in this folder.
    pause
)
