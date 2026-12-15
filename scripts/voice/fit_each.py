# 逐句配音合成整轨：字幕和画面的时间一律不动，每句对准它第一条字幕的开始时间。
# 放不下的句子先提前开口（最多 0.35 秒，不压上一句），再用 atempo 轻微加速；会打印每句的情况。
# 同时写出说话区间 MS.voiceSegs（全片秒），引擎 audio.js 用它给配乐做闪避（说话时配乐压低 8 dB）。
# 用法：~/.cache/animated-explainer/voiceclone/bin/python fit_each.py <项目目录> [--write]
#   不带 --write 只模拟。环境变量 SRC（默认 voice/each，对应 clone_each.py 的 OUT）。
# 写出：voice/narration.wav、voice/narration.m4a、voice/narration.js（voiceB64 + voiceSegs）。之后 node tools/build.mjs。
import json, os, subprocess, sys, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project
rest = enter_project('fit_each.py <项目目录> [--write]')
WRITE = '--write' in rest
import numpy as np
from measure import load, trim, SR
SRC = os.environ.get('SRC', 'voice/each')
L = json.load(open('voice/lines.json', encoding='utf-8'))

def tempo(x, f):
    if abs(f - 1) < 1e-3: return x
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={f:.4f}',
                          '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

total = sum(c['dur'] for c in L); track = np.zeros(int(SR * total) + SR, dtype=np.float32)
g0, segs_out, rows = 0.0, [], []
for ci, c in enumerate(L):
    starts = [sg['t0'] for sg in c['segs']]
    for i in range(len(c['segs'])):
        f = f'{SRC}/c{ci+1:02d}_s{i+1:02d}.wav'
        if not os.path.exists(f): sys.exit(f'缺 {f}：先跑 clone_each.py')
        p = trim(load(f)); s = starts[i]
        nxt = starts[i + 1] if i + 1 < len(starts) else c['dur'] - 0.35
        room = nxt - s - 0.06; d = len(p) / SR; fac = 1.0
        if d > room:
            fac = d / room
            if fac > 1.15:   # 先提前开口：不早于上一句结束 + 0.1 秒，最多 0.35 秒
                prev_end = segs_out[-1][1] - g0 if segs_out and segs_out[-1][1] > g0 else 0.2
                s = max(s - 0.35, prev_end + 0.1); room = nxt - s - 0.06; fac = max(1.0, d / room)
            p = tempo(p, fac)
        a = int((g0 + s) * SR); n = len(p); fd = int(0.006 * SR)
        y = p.copy(); y[:fd] *= np.linspace(0, 1, fd); y[-fd:] *= np.linspace(1, 0, fd)
        track[a:a + n] += y
        segs_out.append([round(g0 + s, 3), round(g0 + s + n / SR, 3)])
        rows.append((ci + 1, i + 1, d, nxt - starts[i] - 0.06, fac, s - starts[i]))
    g0 += c['dur']

fs_ = [r[4] for r in rows]
print(f'句数 {len(rows)}；加速的 {sum(f > 1.001 for f in fs_)} 句，最大 ×{max(fs_):.2f}；提前开口的 {sum(r[5] < -0.001 for r in rows)} 句')
for r in sorted(rows, key=lambda r: -r[4])[:8]:
    if r[4] > 1.001: print('  ch%d 句%d 原长 %.2fs 位 %.2fs ×%.3f 提前 %.2fs' % r)
if max(fs_) > 1.12: print('⚠️ 有句子加速超过 ×1.12，听起来会赶：加长那一章的 dur（同步改分镜和动画），或换种子重做那句。')
speech = track[np.abs(track) > 1e-4]; rms = np.sqrt(np.mean(speech ** 2))
if WRITE:
    g = 10 ** (-19 / 20) / rms                       # 说话部分 RMS 调到 -19 dBFS
    track = track * g; T = 0.8; a = np.abs(track); hi = a > T   # 柔和限幅
    track[hi] = np.sign(track[hi]) * (T + 0.18 * np.tanh((a[hi] - T) / 0.18))
    pcm = (track[:int(SR * total)] * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', 'voice/narration.wav'], input=pcm, check=True)
    # 2026-12-15：64k 及以下的 AAC 高频会一闪一闪地丢（birdies，听着像鸟叫）。有苹果编码器就用可变码率（约 86k，高频空洞 0.1%）；没有就用 aac 128k
    enc = ['-c:a', 'aac_at', '-aac_at_mode', 'vbr', '-q:a', '2'] if 'aac_at' in subprocess.run(['ffmpeg', '-hide_banner', '-encoders'], capture_output=True, text=True).stdout else ['-c:a', 'aac', '-b:a', '128k']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice/narration.wav', *enc, 'voice/narration.m4a'], check=True)
    b64 = base64.b64encode(open('voice/narration.m4a', 'rb').read()).decode()
    open('voice/narration.js', 'w', encoding='utf-8').write(
        '// 配音：讲述人本人声音克隆（F5-TTS，本机生成，逐句），由 fit_each.py 对齐到原字幕时间\n'
        'window.MS.voiceB64 = "' + b64 + '";\nwindow.MS.voiceSegs = ' + json.dumps(segs_out) + ';\n')
    print(f'写好 voice/narration.wav / .m4a / .js（{len(b64) // 1024} KB）；增益 {20*np.log10(g):+.1f} dB')
