@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Eco Banking Tracker

echo.
echo === Eco Banking Tracker: local setup and launch ===
echo.

echo [1/4] Checking Node.js...
:check_node
where node >nul 2>nul
if errorlevel 1 goto missing_node
where npx >nul 2>nul
if errorlevel 1 goto missing_npx

for /f "delims=" %%v in ('node -p "process.versions.node.split('.')[0]"') do set "NODE_MAJOR=%%v"
if defined NODE_MAJOR (
  if %NODE_MAJOR% LSS 22 (
    echo Warning: Node.js 22 LTS or newer is recommended.
    node --version
  )
)

echo [2/4] Preparing local environment...
node -e "const fs=require('node:fs'),crypto=require('node:crypto'),os=require('node:os');let s=fs.existsSync('.env')?fs.readFileSync('.env','utf8'):fs.readFileSync('.env.example','utf8');if(!/^JWT_SECRET=.+$/m.test(s)){const line='JWT_SECRET='+crypto.randomBytes(48).toString('hex');s=/^JWT_SECRET=.*$/m.test(s)?s.replace(/^JWT_SECRET=.*$/m,line):line+os.EOL+s;}fs.writeFileSync('.env',s);console.log('.env is ready');"
if errorlevel 1 goto env_failed

echo [3/4] Installing or updating dependencies...
call npx --yes pnpm@11.25.0 install --frozen-lockfile
if errorlevel 1 goto install_failed

echo [4/4] Starting development server...
echo.
echo URL: http://127.0.0.1:3000
echo Keep this window open. Press Ctrl+C to stop the server.
echo.
start "" /min node -e "setTimeout(()=>require('node:child_process').execFile('explorer.exe',['http://127.0.0.1:3000']),3000)"
call npx --yes pnpm@11.25.0 dev

echo.
echo Server stopped.
pause
exit /b 0

:missing_node
echo.
echo Node.js was not found.
where winget >nul 2>nul
if errorlevel 1 goto node_manual
echo.
choice /c yn /m "Install Node.js LTS with winget now?"
if errorlevel 2 goto node_manual
echo.
echo Installing Node.js LTS...
winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
if errorlevel 1 goto node_install_failed
if exist "C:\Program Files\nodejs\node.exe" (
  set "PATH=C:\Program Files\nodejs;%PATH%"
  echo Node.js installed. Continuing setup...
  goto check_node
)
echo Node.js was installed, but this window cannot see it yet.
echo Close this window and run start.bat again.
echo.
pause
exit /b 1

:node_manual
echo.
echo Install Node.js 22 LTS or newer from https://nodejs.org/ and run this file again.
echo.
pause
exit /b 1

:node_install_failed
echo.
echo Node.js installation failed or was cancelled.
echo Install Node.js 22 LTS or newer from https://nodejs.org/ and run this file again.
echo.
pause
exit /b 1

:missing_npx
echo.
echo npm/npx was not found. Reinstall Node.js with npm included, then run this file again.
echo.
pause
exit /b 1

:env_failed
echo.
echo Failed to prepare the .env file.
echo Check that .env.example exists and that the project directory is writable.
echo.
pause
exit /b 1

:install_failed
echo.
echo Dependency installation failed.
echo Check your internet connection. If a native build is requested, install Visual Studio Build Tools with the C++ workload.
echo.
pause
exit /b 1
