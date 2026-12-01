@echo off
chcp 65001 >nul
rem 书生·端砚 原型 · 离线启动（Windows）
rem 双击运行：在本机启动一个只供自己访问的本地服务，并用默认浏览器打开原型。关闭这个窗口即停止。
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo 没有找到 Python。请先安装 Python 3（https://www.python.org/downloads/），安装时勾选 "Add python.exe to PATH"。
  pause
  exit /b 1
)

set PORT=8000
echo 书生·端砚 原型已启动：http://localhost:%PORT%/index.html#new
echo 关闭这个窗口即可停止。
start "" "http://localhost:%PORT%/index.html#new"
python -m http.server %PORT% --bind 127.0.0.1
