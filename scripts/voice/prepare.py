# 配音第 0 步：从分镜和章节字幕生成 voice/lines.json（按逐字稿的句子分组）和 voice/chapters.json（原始字幕快照）。
# 用法：python3 prepare.py <项目目录>
# 字幕来源：voice/backup_chapters/chN.js（align --write 改字幕前的原件）存在就用它，否则用 chapters/chN.js。
# 有 storyboard.json（逐字稿模式）时，把逐字稿的每一行对到连续几条字幕上，一行配一句；对不上的章按字幕逐条配。
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, norm, caps_of, CONFIG, DEFAULT_CONFIG

enter_project('python3 prepare.py <项目目录>')
chs = sorted((f for f in os.listdir('chapters') if re.fullmatch(r'ch\d+\.js', f)), key=lambda f: int(f[2:-3]))
sb = json.load(open('storyboard.json', encoding='utf-8'))['chapters'] if os.path.exists('storyboard.json') else []
os.makedirs('voice', exist_ok=True)
lines, chapters = [], []
for ci, f in enumerate(chs):
    src = f'voice/backup_chapters/{f}' if os.path.exists(f'voice/backup_chapters/{f}') else f'chapters/{f}'
    caps, dur, title = caps_of(src)
    s = sb[ci] if ci < len(sb) else {}
    dur = dur or s.get('dur'); title = s.get('title') or title or f'第{ci + 1}章'
    segs, k = [], 0
    for line in s.get('lines', []):          # 逐字稿一行 = 连续几条字幕
        idx, acc = [], ''
        while k < len(caps) and len(norm(acc)) < len(norm(line)):
            idx.append(k); acc += caps[k][2]; k += 1
        if norm(acc) != norm(line): segs = None; break
        segs.append({'text': line, 'caps': idx, 't0': caps[idx[0]][0], 't1': caps[idx[-1]][1]})
    if not segs or k != len(caps):
        if s.get('lines'): print(f'第 {ci + 1} 章：字幕和逐字稿对不上，按字幕逐条配音')
        segs = [{'text': c[2], 'caps': [j], 't0': c[0], 't1': c[1]} for j, c in enumerate(caps)]
    lines.append({'title': title, 'dur': dur, 'segs': segs})
    chapters.append({'id': ci + 1, 'title': title, 'dur': dur, 'captions': caps})
    print(f'ch{ci + 1:2d} {title:10s} {dur:5.1f}s  {len(caps):2d} 条字幕 → {len(segs):2d} 句')
json.dump(lines, open('voice/lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(chapters, open('voice/chapters.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if not os.path.exists(CONFIG):
    json.dump(DEFAULT_CONFIG, open(CONFIG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('已建', CONFIG, '：填念法替换；用克隆时填 ref_text')
print('写好 voice/lines.json、voice/chapters.json')
