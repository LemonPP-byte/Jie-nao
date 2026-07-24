#!/bin/zsh
# 借脑 · 本地常驻启动脚本
# 用法：在终端里执行  ./start-local.sh
# 作用：防系统睡眠（屏幕仍可正常息屏）+ 启动本地服务 + 提示下一步开隧道

set -e
cd "$(dirname "$0")"

if [ -z "$ANTHROPIC_API_KEY" ]; then
  echo "❌ 请先设置 ANTHROPIC_API_KEY，例如："
  echo "   export ANTHROPIC_API_KEY=sk-你的key"
  exit 1
fi

export ANTHROPIC_BASE_URL="${ANTHROPIC_BASE_URL:-https://api.apixhm.com}"

echo "🔒 已启用防睡眠（屏幕可正常息屏，后台不受影响）"
echo "🚀 启动本地服务：http://localhost:3000"
echo "   下一步另开一个终端窗口执行：cloudflared tunnel --url http://localhost:3000"
echo "   按 Ctrl+C 可停止服务"
echo ""

# caffeinate -i：只防止系统进入睡眠，不影响屏幕自动息屏
caffeinate -i npm start
