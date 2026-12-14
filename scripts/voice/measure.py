# 量配音长度：每句（或克隆的每段）实际时长 ÷ 字幕留的时长。ratio > 1 说明字幕时间放不下，align 会往后挪或加速。
# 用法：python3 measure.py <项目目录> [--clone]
# 也给 align.py 提供 load / trim。只要 numpy + ffmpeg。
import json, os, sys, subprocess, numpy as np
SR = 48000
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
def trim(x, db=-45, pad=0.03):
    th = 10 ** (db / 20); idx = np.where(np.abs(x) > th)[0]
    if not len(idx): return x
    a = max(0, idx[0] - int(pad * SR)); b = min(len(x), idx[-1] + int(pad * SR))
    return x[a:b]
if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from common import enter_project
    rest = enter_project('python3 measure.py <项目目录> [--clone]')
    CLONE = '--clone' in rest
    L = json.load(open('voice/lines.json', encoding='utf-8'))
    plan = json.load(open('voice/clone/chunks.json')) if CLONE else None
    rows = []
    for ci, c in enumerate(L):
        tot_d = tot_s = 0
        groups = plan[str(ci + 1)] if CLONE else [[li] for li in range(len(c['segs']))]
        for li, idx in enumerate(groups):
            f = f'voice/clone/c{ci+1:02d}_{li+1:02d}.wav' if CLONE else f'voice/raw/c{ci+1:02d}_{li+1:02d}.mp3'
            x = trim(load(f)); d = len(x) / SR
            s = c['segs'][idx[-1]]['t1'] - c['segs'][idx[0]]['t0']; tot_d += d; tot_s += s
            rows.append((ci + 1, li + 1, round(d, 2), round(s, 2), round(d / s, 2), ''.join(c['segs'][i]['text'] for i in idx)))
        print(f"ch{ci+1:2d} {c['title']:8s} dur={c['dur']:5.1f} slots={tot_s:5.1f} speech={tot_d:5.1f} ratio={tot_d/tot_s:.2f}")
    r = np.array([x[4] for x in rows]); print('line ratio min/med/max', r.min(), np.median(r), r.max())
    for x in sorted(rows, key=lambda x: -x[4])[:8]: print('long', x)
    for x in sorted(rows, key=lambda x: x[4])[:5]: print('short', x)
