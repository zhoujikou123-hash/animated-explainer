# 声音克隆的参考音：从用户本人的一段录音里挑一句，剪成 voice/ref/ref.wav，逐字文本写进 voice/voice.json。
# 用法：
#   ~/.cache/animated-explainer/asr/bin/python ref.py <项目目录> <录音> --list [--download]
#       听写录音，列出每句的起止秒数，存 voice/ref/asr.json。挑一句 5–10 秒、吐字清楚、没有背景音乐的。
#   python3 ref.py <项目目录> <录音> <起秒> <止秒> "<这一句的逐字文本>"
#       剪成 24 kHz 单声道 voice/ref/ref.wav（起止各多留 0.2 秒），文本写进 ref_text。文本要和录音一字不差。
# 录音必须是用户本人的声音，并已问过用户（写进 voice.json 的 ref_confirmed）。
import json, os, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, load_config, CONFIG
src = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else ''
rest = enter_project('ref.py <项目目录> <录音> (--list | <起秒> <止秒> "<文本>")')[1:]
if not os.path.isfile(src): sys.exit(f'找不到录音：{src}')
os.makedirs('voice/ref', exist_ok=True)
if '--list' in rest:
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8', local_files_only='--download' not in rest)
    segs = m.transcribe(src, language='zh', word_timestamps=True, initial_prompt='以下是普通话的句子，使用简体中文。')[0]
    out = []
    for s in segs:
        out.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text,
                    'words': [[round(w.start, 2), round(w.end, 2), w.word] for w in (s.words or [])]})
        print(f"{s.start:6.2f}–{s.end:6.2f}  ({s.end - s.start:4.1f}s)  {s.text}")
    json.dump(out, open('voice/ref/asr.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sys.exit(0)
if len(rest) < 3: sys.exit('要给 <起秒> <止秒> "<文本>"，先用 --list 看每句的时间')
a, b, text = float(rest[0]), float(rest[1]), rest[2].strip()
keep = 'voice/ref/source' + os.path.splitext(src)[1]
if not (os.path.exists(keep) and os.path.samefile(src, keep)): shutil.copy(src, keep)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, a - 0.2):.2f}', '-to', f'{b + 0.2:.2f}', '-i', src,
                '-ac', '1', '-ar', '24000', 'voice/ref/ref.wav'], check=True)
cfg = load_config(); cfg['ref_audio'] = 'voice/ref/ref.wav'; cfg['ref_text'] = text
json.dump(cfg, open(CONFIG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'voice/ref/ref.wav（{b - a + 0.4:.1f}s），ref_text 已写进 {CONFIG}')
if not cfg.get('ref_confirmed'): print('⚠️ 还没记录用户确认：问过用户「这是你本人的声音」后，把谁、哪天写进 ref_confirmed')
