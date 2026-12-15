# 配音进网页：voice/narration.wav → voice/narration.m4a（AAC，约 86k）→ voice/narration.js（base64）。
# 用法：python3 embed.py <项目目录> [--clone]      --clone 只影响 narration.js 第一行的说明
# 之后 node tools/build.mjs 会自动把 voice/narration.js 打进网页；没有这个文件时网页和以前一样（无配音）。
import base64, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project
rest = enter_project('python3 embed.py <项目目录> [--clone]')
note = ('配音：讲述人本人声音克隆（F5-TTS，本机生成），由 voice/align.py --clone 对齐' if '--clone' in rest
        else '配音：edge-tts 合成，由 voice/align.py 对齐')
# 2026-12-15：64k 及以下的 AAC 高频会一闪一闪地丢（birdies，听着像鸟叫）。有苹果编码器就用可变码率（约 86k，高频空洞 0.1%）；没有就用 aac 128k
enc = ['-c:a', 'aac_at', '-aac_at_mode', 'vbr', '-q:a', '2'] if 'aac_at' in subprocess.run(['ffmpeg', '-hide_banner', '-encoders'], capture_output=True, text=True).stdout else ['-c:a', 'aac', '-b:a', '128k']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice/narration.wav', *enc, 'voice/narration.m4a'], check=True)
b = base64.b64encode(open('voice/narration.m4a', 'rb').read()).decode()
open('voice/narration.js', 'w', encoding='utf-8').write('// ' + note + '\nwindow.MS.voiceB64 = "' + b + '";\n')
print(len(b) // 1024, 'KB base64 → voice/narration.js')
