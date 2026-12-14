# edge-tts 第 1 步：voice/lines.json → voice/jobs.tsv（每句一行：编号 \t 念出来的文字）。
# 用法：python3 speak_text.py <项目目录>
# 念法替换写在 voice/voice.json 的 say 里，只改读法，不改内容（例：claude.ai → claude 点 ai）。
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import enter_project, load_config, speak

if __name__ == '__main__':
    enter_project('python3 speak_text.py <项目目录>')
    cfg = load_config()
    L = json.load(open('voice/lines.json', encoding='utf-8'))
    n = 0
    with open('voice/jobs.tsv', 'w', encoding='utf-8') as f:
        for ci, c in enumerate(L):
            for li, sg in enumerate(c['segs']):
                f.write(f"c{ci+1:02d}_{li+1:02d}\t{speak(sg['text'], cfg)}\n"); n += 1
    print(n, 'jobs → voice/jobs.tsv')
