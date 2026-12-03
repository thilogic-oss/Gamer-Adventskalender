@echo off
cd /d "%~dp0"
start "" "http://localhost:4178"
node server.mjs
pause
