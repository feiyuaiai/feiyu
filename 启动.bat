@echo off
chcp 65001 >nul
title CR 战术助手 - 本地服务器
cd /d "%~dp0"

echo ============================================
echo    CR 战术助手 - 一键启动（国内局域网版）
echo ============================================
echo.

where python >nul 2>nul
if errorlevel 1 (
    echo [错误] 未检测到 Python！
    echo 请先安装 Python 3: https://www.python.org/downloads/
    echo 安装时务必勾选 "Add Python to PATH"
    pause
    exit /b 1
)

echo [1/3] 检查 Python 依赖...
python -m pip install -r requirements-local.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
if errorlevel 1 (
    echo [警告] 清华镜像安装失败，尝试官方源...
    python -m pip install -r requirements-local.txt
)

echo.
echo [2/3] 检查 OpenCV.js（首次运行需要下载，请耐心等待）...
python download_opencv.py
if errorlevel 1 (
    echo.
    echo [错误] OpenCV.js 下载失败！
    echo 请检查网络，或手动下载后放到 lib\opencv.js
    pause
    exit /b 1
)

echo.
echo [3/3] 启动本地服务器...
echo.
python serve.py

pause
