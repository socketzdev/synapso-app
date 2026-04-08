@echo off
title Synapso Dashboard - Dev Mode
echo [SY] Esticando as fibras neurais...
echo [SY] Abrindo Next.js e Convex em janelas separadas...

:: Inicia o Next.js
start cmd /k "npm run dev"

:: Inicia o Convex Dev
start cmd /k "npx convex dev"

echo [SY] Tudo pronto! Monitore as janelas abertas.
pause
