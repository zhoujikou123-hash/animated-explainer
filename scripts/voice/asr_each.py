# 回听逐句配音：本机 faster-whisper small 把每句听写出来，和稿子比相似度，从低到高列出。
# 用法：~/.cache/animated-explainer/asr/bin/python asr_each.py <项目目录> [--download] [--top N]
#   环境变量 SRC（默认 voice/each）。模型默认只用本机缓存；没缓存时先告诉用户来源和大小，同意后加 --download。
# 怎么看：「Claude」听成「靠的」、人名昵称听成同音字这类专名误听是正常的；要查的是漏字（例「Claude Code」只剩「Claude」）
# 和读错（例「预览」听成「越南」）。这种句子换种子重做两三版，挑听写最像的：
#   SEED=11 OUT=voice/each_s11 $VC clone_each.py <项目目录> 3:9  → 再用本脚本 SRC=voice/each_s11 比，好的复制回 voice/each
import json, os, re, sys, difflib, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, load_config, say_clone, num2zh
rest = enter_project('asr_each.py <项目目录> [--download] [--top N]')
top = int(rest[rest.index('--top') + 1]) if '--top' in rest else 15
import numpy as np
from faster_whisper import WhisperModel
SRC = os.environ.get('SRC', 'voice/each')
L = json.load(open('voice/lines.json', encoding='utf-8'))
m = WhisperModel('small', device='cpu', compute_type='int8', local_files_only='--download' not in rest)
cfg = load_config()
kn = lambda s: re.sub(r'[^0-9A-Za-z一-鿿]', '', num2zh(s)).lower()   # 数字两边都转汉字再比
rows = []
for ci, c in enumerate(L):
    for i, sg in enumerate(c['segs']):
        f = f'{SRC}/c{ci+1:02d}_s{i+1:02d}.wav'
        if not os.path.exists(f): continue
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'],
                                         capture_output=True).stdout, dtype=np.float32)   # 用 ffmpeg 解码，绕开 av 库版本问题
        hyp = ''.join(s.text for s in m.transcribe(x, language='zh', initial_prompt='以下是普通话的句子，使用简体中文。')[0])
        rows.append((difflib.SequenceMatcher(None, kn(say_clone(sg['text'], cfg)), kn(hyp)).ratio(), f'c{ci+1:02d}_s{i+1:02d}', sg['text'], hyp))
rows.sort()
print(f'{len(rows)} 句，平均相似 {sum(r[0] for r in rows) / max(1, len(rows)):.3f}；最低 {top} 句：')
for r, k, ref, hyp in rows[:top]: print(f'{k} {r:.2f}\n   稿：{ref}\n   听：{hyp}')
