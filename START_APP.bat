@echo off
title AmplifyHub Outreach OS
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Preparing the app for first use...
  call npm.cmd install
  if errorlevel 1 (
    echo The setup did not finish. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

start "" /b powershell.exe -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 5; Start-Process 'http://localhost:3000'"
echo Starting AmplifyHub Outreach OS...
echo Keep this window open while using the app.
call npm.cmd run dev
pause
