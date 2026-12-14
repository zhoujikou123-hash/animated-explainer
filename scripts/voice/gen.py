# edge-tts 第 2 步：按 voice/jobs.tsv 逐句合成 → voice/raw/cXX_YY.mp3（要联网，微软的在线语音）。
# 用法：python3 gen.py <项目目录> [声音名]      声音名默认取 voice/voice.json 的 edge_voice（zh-CN-XiaoxiaoNeural）
# edge-tts 必须 ≥ 7.4.2，旧版会 403。默认用 uvx 临时跑指定版本；设了 EDGE_TTS=<edge-tts 可执行文件路径> 就用它。
import os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, load_config

rest = enter_project('python3 gen.py <项目目录> [声音名]')
VOICE = rest[0] if rest else load_config()['edge_voice']
TTS = [os.environ['EDGE_TTS']] if os.environ.get('EDGE_TTS') else ['uvx', '--from', 'edge-tts>=7.4.2', 'edge-tts']
subprocess.run(TTS + ['--help'], capture_output=True)      # 先装好一次，免得并发时各装各的
os.makedirs('voice/raw', exist_ok=True)
jobs = [l.rstrip('\n').split('\t', 1) for l in open('voice/jobs.tsv', encoding='utf-8') if l.strip()]
def run(j):
    i, txt = j; out = f'voice/raw/{i}.mp3'
    for a in range(4):
        r = subprocess.run(TTS + ['--voice', VOICE, '--text', txt, '--write-media', out], capture_output=True)
        if r.returncode == 0 and os.path.getsize(out) > 0: return i, True, ''
        time.sleep(1 + a)
    return i, False, r.stderr.decode(errors='ignore')[-300:]
with ThreadPoolExecutor(6) as ex: res = list(ex.map(run, jobs))
bad = [(i, e) for i, ok, e in res if not ok]
print(len(res) - len(bad), 'ok', 'FAILED:', [i for i, _ in bad])
if bad: print('最后一个错误：', bad[-1][1], '\n（403 多半是 edge-tts 版本旧，要 ≥ 7.4.2）')
