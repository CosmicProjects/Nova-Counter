@echo off
title Nova Counter Server
echo Starting local HTTP server for Nova Counter...
start /b node server.js
timeout /t 2 /nobreak > nul
echo Opening game in your browser...
start http://localhost:3000
echo.
echo Server is running at http://localhost:3000
echo To close the server, close this command prompt window.
echo.
pause
