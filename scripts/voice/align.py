# 配音对齐：把每句（克隆是每段）配音放到它的字幕位置，放不下就往前挪、再不行整章加速；
# 按配音的实际长度重排每条字幕；说话部分 RMS 调到 -19 dBFS，峰值柔和限幅。
# 用法：python3 align.py <项目目录> [--clone]            只模拟，打印每章语速和偏移
#       python3 align.py <项目目录> [--clone] --write    写 voice/narration.wav / .m4a，改各章 captions
#   --clone：用 voice/clone/（clone.py 的输出）；不加：用 voice/raw/（gen.py 的输出）。
#   第一次 --write 前把 chapters/chN.js 原件备份到 voice/backup_chapters/，以后重跑都从原件算。
# 只要 numpy + ffmpeg。
import json, re, sys, shutil, os, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, norm
from measure import load, trim, SR
rest = enter_project('python3 align.py <项目目录> [--clone] [--write]')
WRITE = '--write' in rest
GAP, HEAD, TAIL = 0.14, 0.35, 0.40          # 句间最小停顿；章首、章尾留白（避开换章擦除）
L = json.load(open('voice/lines.json', encoding='utf-8'))
CLONE = '--clone' in rest
if CLONE:   # 克隆配音按段（2–3 句）生成：把同一段的句子合成一个 seg
    plan = json.load(open('voice/clone/chunks.json'))
    for ci, c in enumerate(L):
        segs = c['segs']; c['segs'] = [{'text': ''.join(segs[i]['text'] for i in idx), 'caps': sum((segs[i]['caps'] for i in idx), []),
                                       't0': segs[idx[0]]['t0'], 't1': segs[idx[-1]]['t1']} for idx in plan[str(ci + 1)]]
CLIP = (lambda ci, li: f'voice/clone/c{ci+1:02d}_{li+1:02d}.wav') if CLONE else (lambda ci, li: f'voice/raw/c{ci+1:02d}_{li+1:02d}.mp3')

def tempo(x, f):
    if abs(f - 1) < 1e-3: return x
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={f:.4f}',
                          '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def place(segs, durs, dur):
    st, prev = [], HEAD - GAP
    for sg, d in zip(segs, durs):
        s = max(sg['t0'], prev + GAP); st.append(s); prev = s + d
    over = prev - (dur - TAIL)
    if over > 0:   # 章尾放不下：从后往前，每句贴着下一句（留 GAP）往前挪
        end = dur - TAIL
        for i in range(len(segs) - 1, -1, -1):
            st[i] = min(st[i], end - durs[i]); end = st[i] - GAP
        if st[0] < HEAD: return None
    return st

total = sum(c['dur'] for c in L); track = np.zeros(int(SR * total) + SR, dtype=np.float32)
gstart, report, newcaps = 0.0, [], {}
CH = json.load(open('voice/chapters.json', encoding='utf-8'))
for ci, c in enumerate(L):
    clips = [trim(load(CLIP(ci, li))) for li in range(len(c['segs']))]
    f = 1.0
    while True:    # 挪也放不下：整章每次加速 1%
        cl = [tempo(x, f) for x in clips] if f != 1 else clips
        durs = [len(x) / SR for x in cl]
        st = place(c['segs'], durs, c['dur'])
        if st is not None: break
        f += 0.01
    drift = max(abs(s - sg['t0']) for s, sg in zip(st, c['segs']))
    report.append(f"ch{ci+1:2d} {c['title']:8s} 语速×{f:.2f}  句首最大偏移 {drift:.2f}s  末句结束 {st[-1]+durs[-1]:.2f}/{c['dur']}")
    caps = CH[ci]['captions']
    out = []
    for li, (sg, s, d, x) in enumerate(zip(c['segs'], st, durs, cl)):
        a = int((gstart + s) * SR); n = len(x); fade = int(0.008 * SR)
        y = x.copy(); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
        track[a:a + n] += y
        nxt = st[li + 1] if li + 1 < len(st) else c['dur'] - 0.3
        idx = sg['caps']; w = [max(1, len(norm(caps[k][2]))) for k in idx]; W = sum(w); acc = 0
        for j, k in enumerate(idx):   # 一句里的几条字幕按字数分这句的时长
            t0 = s - 0.06 + d * acc / W; acc += w[j]; t1 = s + d * acc / W
            t1 = min(s + d + 0.35, nxt - 0.08) if j == len(idx) - 1 else t1 - 0.04
            out.append([round(max(0.05, t0), 2), round(t1, 2), caps[k][2]])
    newcaps[ci] = out
    gstart += c['dur']
print('\n'.join(report))
peak = np.abs(track).max(); speech = track[np.abs(track) > 1e-4]
rms = np.sqrt(np.mean(speech ** 2)); print(f'peak {20*np.log10(peak):.1f} dBFS  speech rms {20*np.log10(rms):.1f} dBFS')
if WRITE:
    g = 10 ** (-19 / 20) / rms                      # 说话部分 RMS 调到 -19 dBFS
    track = track * g; T = 0.8; a = np.abs(track); hi = a > T       # 柔和限幅：0.8 以上用 tanh 压，最高不到 0.98
    track[hi] = np.sign(track[hi]) * (T + 0.18 * np.tanh((a[hi] - T) / 0.18)); print(f'gain {20*np.log10(g):+.1f} dB → peak {20*np.log10(np.abs(track).max()):.1f} dBFS')
    pcm = (track[:int(SR * total)] * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', 'voice/narration.wav'], input=pcm, check=True)
    # 2026-12-15：64k 及以下的 AAC 高频会一闪一闪地丢（birdies，听着像鸟叫）。有苹果编码器就用可变码率（约 86k，高频空洞 0.1%）；没有就用 aac 128k
    enc = ['-c:a', 'aac_at', '-aac_at_mode', 'vbr', '-q:a', '2'] if 'aac_at' in subprocess.run(['ffmpeg', '-hide_banner', '-encoders'], capture_output=True, text=True).stdout else ['-c:a', 'aac', '-b:a', '128k']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice/narration.wav', *enc, 'voice/narration.m4a'], check=True)
    os.makedirs('voice/backup_chapters', exist_ok=True)
    for ci in newcaps:
        p = f'chapters/ch{ci+1}.js'; b = f'voice/backup_chapters/ch{ci+1}.js'
        if not os.path.exists(b): shutil.copy(p, b)
        src = open(p, encoding='utf-8').read()
        m = re.search(r'captions:\s*(\[\[.*?\]\])\s*,', src, re.S)
        old = json.loads(m.group(1)); assert [x[2] for x in old] == [x[2] for x in newcaps[ci]], f'{p} 的字幕文字和 voice/chapters.json 不一致：改过字幕就重跑 prepare.py'
        src = src[:m.start(1)] + json.dumps(newcaps[ci], ensure_ascii=False, separators=(',', ':')) + src[m.end(1):]
        open(p, 'w', encoding='utf-8').write(src)
    json.dump(newcaps, open('voice/captions.new.json', 'w'), ensure_ascii=False)
    print('wrote narration.wav / narration.m4a, patched', len(newcaps), 'chapters')
