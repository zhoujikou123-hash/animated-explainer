# 逐句声音克隆（F5-TTS，本机）：一句一个文件，按这句在时间轴上的空位定语速。
# 2026-12-14 Artifacts 片用户嫌「配音机械感太重」后改成这种做法：句子放得下就用正常语速（×1.0），
# 放不下才让模型自己说快一点（最多 ×1.15），不靠事后变速；99 句里 94 句是正常语速，用户认可。
# 用法：~/.cache/animated-explainer/voiceclone/bin/python clone_each.py <项目目录> [章号 ...] [章:句 ...] [--dry]
#   「章:句」只重做那一句（例 3:9）。环境变量：SEED（默认 7，念坏了换种子）、OUT（默认 voice/each）、DEVICE、FORCE=1 覆盖已有文件。
# 输入：voice/lines.json（prepare.py 生成，每句带 t0 = 它第一条字幕的开始秒）和 voice/voice.json（参考音）。
# 输出：<OUT>/cXX_sYY.wav，之后 asr_each.py 回听、fit_each.py 合成整轨。
# 参考音：用户本人讲解视频里一段 8–12 秒、语速正常、有起伏的话（不要闲聊片段，闲聊片段念出来会拖、会平）。
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, load_config, say_clone

MAXSPEED = 1.15
args = enter_project('clone_each.py <项目目录> [章号 ...] [章:句 ...] [--dry]')
DRY = '--dry' in args; args = [a for a in args if a != '--dry']
cfg = load_config()
L = json.load(open('voice/lines.json', encoding='utf-8'))
only = {tuple(map(int, a.split(':'))) for a in args if ':' in a}
whole = [int(a) for a in args if ':' not in a]
want = sorted(set(whole) | {c for c, _ in only}) or list(range(1, len(L) + 1))
OUT = os.environ.get('OUT', 'voice/each'); SEED = int(os.environ.get('SEED', 7))

def slot(ch, i):
    """这句能占的秒数：到下一句开始（最后一句到章末前 0.35 秒），留 0.12 秒气口。"""
    segs = L[ch - 1]['segs']; dur = L[ch - 1]['dur']
    end = segs[i + 1]['t0'] if i + 1 < len(segs) else dur - 0.35
    return end - segs[i]['t0'] - 0.12

todo = [(ch, i) for ch in want for i in range(len(L[ch - 1]['segs'])) if not only or ch in whole or (ch, i + 1) in only]
if DRY:
    for ch, i in todo: print(f'c{ch:02d}_s{i+1:02d} 位 {slot(ch, i):5.2f}s  {say_clone(L[ch - 1]["segs"][i]["text"], cfg)}')
    left = sorted({d for ch, i in todo for d in re.findall(r'\d', say_clone(L[ch - 1]['segs'][i]['text'], cfg))})
    if left: print('还有阿拉伯数字没转：', left)
    sys.exit(0)
REF, REF_TEXT = cfg['ref_audio'], cfg['ref_text'].strip()
if not os.path.exists(REF) or not REF_TEXT:
    sys.exit(f'缺参考音：要有 {REF}，并在 voice/voice.json 填 ref_text（参考音的逐字文本）')
if not cfg.get('ref_confirmed'):
    print('⚠️ voice/voice.json 的 ref_confirmed 是空的：克隆前要先确认参考音是用户本人的声音。', flush=True)
os.makedirs(OUT, exist_ok=True)
import numpy as np, torch, torchaudio, soundfile as sf
def _load(path, *a, **k):   # 新版 torchaudio 读文件要系统 FFmpeg 动态库，改用 soundfile
    d, sr = sf.read(path, dtype='float32', always_2d=True); return torch.from_numpy(d.T.copy()), sr
torchaudio.load = _load
from f5_tts.api import F5TTS
dev = os.environ.get('DEVICE') or ('cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu')
tts = F5TTS(model='F5TTS_v1_Base', device=dev)
def speech_len(w, sr):
    idx = np.where(np.abs(w) > 10 ** (-45 / 20))[0]
    return (idx[-1] - idx[0]) / sr if len(idx) else 0
for ch, i in todo:
    f = f'{OUT}/c{ch:02d}_s{i+1:02d}.wav'
    if os.path.exists(f) and not os.environ.get('FORCE') and not only: continue
    text = say_clone(L[ch - 1]['segs'][i]['text'], cfg); room = slot(ch, i); speed = 1.0
    for attempt in range(3):
        wav, sr, _ = tts.infer(REF, REF_TEXT, text, nfe_step=32, speed=speed, seed=SEED, show_info=lambda *a: None)
        d = speech_len(wav, sr)
        if d <= room * 1.03 or speed >= MAXSPEED: break
        speed = min(MAXSPEED, speed * d / room * 1.01)
    sf.write(f, wav, sr)
    flag = '  <<< 放不下，fit_each 会提前开口或加速；太多就加长这章' if d > room * 1.15 else ''
    print(f'c{ch:02d}_s{i+1:02d} {d:5.2f}s / 位 {room:5.2f}s  语速 ×{speed:.2f}  {text}{flag}', flush=True)
