# 回听克隆配音：本机语音识别（faster-whisper small）把每段听写出来，和稿子比汉字相似度，< 0.85 的标「查」。
# 用法：~/.cache/animated-explainer/asr/bin/python check_asr.py <项目目录> [章号 ...] [--download]
#   模型默认只用本机缓存（~/.cache/huggingface/hub/models--Systran--faster-whisper-small，约 460 MB）；
#   没缓存时先告诉用户来源（Hugging Face）和大小，同意后加 --download。
# 只比汉字：英文、数字的读法要自己听。相似度高也可能有吞字、怪调，最后还是要人听一遍。
import json, os, re, sys, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project
rest = enter_project('check_asr.py <项目目录> [章号 ...] [--download]')
from faster_whisper import WhisperModel
L = json.load(open('voice/lines.json', encoding='utf-8')); plan = json.load(open('voice/clone/chunks.json'))
keep = lambda s: re.sub(r'[^一-鿿]', '', s)
m = WhisperModel('small', device='cpu', compute_type='int8', local_files_only='--download' not in rest)
want = [a for a in rest if not a.startswith('--')] or sorted(plan, key=int)
for ch in want:
    for k, idx in enumerate(plan[str(ch)]):
        f = f'voice/clone/c{int(ch):02d}_{k+1:02d}.wav'
        ref = ''.join(L[int(ch) - 1]['segs'][i]['text'] for i in idx)
        hyp = ''.join(s.text for s in m.transcribe(f, language='zh', initial_prompt='以下是普通话的句子，使用简体中文。')[0])
        r = difflib.SequenceMatcher(None, keep(ref), keep(hyp)).ratio()
        flag = '  <<< 查' if r < 0.85 else ''
        print(f'c{int(ch):02d}_{k+1:02d} 相似 {r:.2f}{flag}\n   稿：{ref}\n   听：{hyp}', flush=True)
