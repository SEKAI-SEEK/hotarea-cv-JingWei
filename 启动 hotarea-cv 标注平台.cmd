@echo off
setlocal
cd /d "%~dp0"
python -m hotarea_cv.server --annotator-dir "apps\annotator" --dataset-root ".\data" --open-browser
if errorlevel 1 pause
