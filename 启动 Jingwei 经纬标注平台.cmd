@echo off
setlocal
title Jingwei / 经纬 - Visual Perception ^& Interaction Intelligence
cd /d "%~dp0"

where py >nul 2>&1
if not errorlevel 1 (
  set "PYTHON=py -3"
) else (
  where python >nul 2>&1
  if errorlevel 1 goto python_missing
  set "PYTHON=python"
)

%PYTHON% -c "import cv2, hotarea_cv, numpy" >nul 2>&1
if not errorlevel 1 goto start

echo Jingwei first launch needs the local Python dependencies.
choice /C YN /M "Install them now from PyPI"
if errorlevel 2 goto cancelled

%PYTHON% -m pip install -e .
if errorlevel 1 goto install_failed

:start
echo Starting Jingwei / 经纬 local annotation platform...
%PYTHON% -m hotarea_cv.server --annotator-dir "apps\annotator" --dataset-root ".\data" --open-browser
if errorlevel 1 goto startup_failed
exit /b 0

:python_missing
echo Python 3.11 or newer was not found.
echo Install Python from https://www.python.org/downloads/ and run this file again.
pause
exit /b 1

:install_failed
echo Dependency installation failed. Check the messages above and your network connection.
pause
exit /b 1

:startup_failed
echo The Jingwei local server did not start. Copy the messages above when asking for help.
pause
exit /b 1

:cancelled
echo Installation was cancelled. The frontend needs its local Python dependencies.
pause
exit /b 1
