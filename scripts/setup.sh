#!/bin/bash
# One-time runtime setup for animated-explainer: playwright (node), headless chromium, ffmpeg.
set -e
RT="${AE_RUNTIME:-$HOME/.cache/animated-explainer}"
mkdir -p "$RT"
cd "$RT"
[ -f package.json ] || npm init -y >/dev/null
if ! node -e "require('playwright')" 2>/dev/null; then npm i playwright >/dev/null 2>&1 && echo "playwright 已装到 $RT"; else echo "playwright 已存在"; fi
# Chromium: reuse any cached build; download headless shell only if none exists.
if ls "$HOME/Library/Caches/ms-playwright" 2>/dev/null | grep -qE '^chromium(_headless_shell)?-[0-9]+$' || ls "$HOME/.cache/ms-playwright" 2>/dev/null | grep -qE '^chromium'; then
  echo "已找到缓存的 Chromium"
else
  echo "没有缓存的 Chromium，下载 headless shell（约 100MB）"; npx playwright install chromium-headless-shell
fi
if command -v ffmpeg >/dev/null; then echo "ffmpeg: $(command -v ffmpeg)";
elif python3 -c "import imageio_ffmpeg" 2>/dev/null; then echo "ffmpeg: imageio-ffmpeg 已装";
else python3 -m pip install --user -q imageio-ffmpeg && echo "ffmpeg: 已装 imageio-ffmpeg"; fi
echo "runtime 就绪：$RT"
