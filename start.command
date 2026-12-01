#!/bin/bash
# 书生·端砚 原型 · 离线启动（macOS）
# 双击运行：在本机启动一个只供自己访问的本地服务，并用默认浏览器打开原型。关闭这个窗口即停止。
cd "$(dirname "$0")" || exit 1

if ! command -v python3 >/dev/null 2>&1; then
  echo "没有找到 python3。请先安装 Python 3（https://www.python.org/downloads/），或在终端运行 xcode-select --install。"
  read -r -p "按回车键关闭…" _
  exit 1
fi

# 从 8000 开始找一个空闲端口
PORT=8000
while lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT + 1)); done

URL="http://localhost:$PORT/index.html#new"
echo "书生·端砚 原型已启动：$URL"
echo "关闭这个窗口即可停止。"
( sleep 1; open "$URL" ) &
exec python3 -m http.server "$PORT" --bind 127.0.0.1
