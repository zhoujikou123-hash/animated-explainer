# 声音克隆配音（F5-TTS，本机运行）：用 voice/voice.json 里的参考音 + 逐字文本，把逐字稿按 2–3 句一段念出来。
# 用法：~/.cache/animated-explainer/voiceclone/bin/python clone.py <项目目录> [章号 ...] [章:段 ...] [--dry]
#   不给章号 = 全部；「章:段」只重做那一段（例 11:5）；--dry 只打印要念的文字，不加载模型。
#   环境变量：SPEED（默认 1.12，F5 默认语速比字幕的 4.5 字/秒慢）、SEED（默认 7，某段念坏了换个种子重做）、DEVICE（默认自动 cuda/mps/cpu）。
# 输出 voice/clone/cXX_YY.wav（24 kHz）和分段表 voice/clone/chunks.json，交给 align.py --clone。
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, load_config, norm, say_clone

MAXC = 40          # 一段最多 40 个字、最多 3 句（artifacts-video 用的取值，效果被采用）
def chunks(segs):
    out, cur = [], []
    for i, sg in enumerate(segs):
        if cur and (sum(len(norm(segs[j]['text'])) for j in cur) + len(norm(sg['text'])) > MAXC or len(cur) >= 3):
            out.append(cur); cur = []
        cur.append(i)
    if cur: out.append(cur)
    return out

if __name__ == '__main__':
    args = enter_project('clone.py <项目目录> [章号 ...] [章:段 ...] [--dry]')
    DRY = '--dry' in args; args = [a for a in args if a != '--dry']
    cfg = load_config()
    L = json.load(open('voice/lines.json', encoding='utf-8'))
    only = {tuple(map(int, a.split(':'))) for a in args if ':' in a}
    whole = [int(a) for a in args if ':' not in a]
    want = sorted(set(whole) | {c for c, _ in only}) or list(range(1, len(L) + 1))
    SEED = int(os.environ.get('SEED', 7)); SPEED = float(os.environ.get('SPEED', 1.12))
    plan = {ci + 1: chunks(c['segs']) for ci, c in enumerate(L)}
    todo = [(ch, k, idx) for ch in want for k, idx in enumerate(plan[ch]) if not only or ch in whole or (ch, k + 1) in only]
    text_of = lambda ch, idx: ' '.join(say_clone(L[ch - 1]['segs'][i]['text'], cfg) for i in idx)
    if DRY:
        for ch, k, idx in todo: print(f'c{ch:02d}_{k+1:02d}  {text_of(ch, idx)}')
        left = sorted({d for ch, k, idx in todo for d in re.findall(r'\d', text_of(ch, idx))})
        if left: print('还有阿拉伯数字没转：', left)
        sys.exit(0)
    REF, REF_TEXT = cfg['ref_audio'], cfg['ref_text'].strip()
    if not os.path.exists(REF) or not REF_TEXT:
        sys.exit(f'缺参考音：要有 {REF}，并在 voice/voice.json 填 ref_text（参考音的逐字文本）')
    if not cfg.get('ref_confirmed'):
        print('⚠️ voice/voice.json 的 ref_confirmed 是空的：克隆前要先问用户「参考音是不是你本人的声音」，确认后写上谁、哪天确认的。', flush=True)
    os.makedirs('voice/clone', exist_ok=True)
    json.dump(plan, open('voice/clone/chunks.json', 'w'))
    import torch, torchaudio, soundfile as sf
    def _load(path, *a, **k):   # 新版 torchaudio 读文件要系统 FFmpeg 动态库，改用 soundfile
        d, sr = sf.read(path, dtype='float32', always_2d=True); return torch.from_numpy(d.T.copy()), sr
    torchaudio.load = _load
    from f5_tts.api import F5TTS
    dev = os.environ.get('DEVICE') or ('cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu')
    tts = F5TTS(model='F5TTS_v1_Base', device=dev)
    for ch, k, idx in todo:
        text = text_of(ch, idx)
        wav, sr, _ = tts.infer(REF, REF_TEXT, text, nfe_step=32, speed=SPEED, seed=SEED, show_info=lambda *a: None)
        sf.write(f'voice/clone/c{ch:02d}_{k+1:02d}.wav', wav, sr)
        print(f'c{ch:02d}_{k+1:02d} {len(wav)/sr:5.2f}s  {text}', flush=True)
