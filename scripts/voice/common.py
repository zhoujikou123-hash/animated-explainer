# 配音脚本共用：进入项目目录、读 voice/voice.json、念法替换、数字转汉字。
# 所有脚本第一个参数都是项目目录；进去以后一律用相对路径 voice/…、chapters/…。
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CONFIG = 'voice/voice.json'
DEFAULT_CONFIG = {
    "_说明": "say：两种配音都用的念法替换（[原文, 念法]，按顺序替换）；say_clone：只给声音克隆用的替换，"
             "先于自动数字转汉字执行；ref_audio / ref_text：克隆用的参考音和它的逐字文本；"
             "ref_confirmed：用户确认参考音是本人的记录（谁、哪天）；edge_voice：edge-tts 声音名。",
    "edge_voice": "zh-CN-XiaoxiaoNeural",
    "ref_audio": "voice/ref/ref.wav",
    "ref_text": "",
    "ref_confirmed": "",
    "say": [],
    "say_clone": [],
}


def enter_project(usage):
    """取第一个参数作为项目目录并 chdir 进去；返回剩下的参数。"""
    args = sys.argv[1:]
    if not args or args[0].startswith('-') or not os.path.isdir(args[0]):
        sys.exit('用法：' + usage)
    os.chdir(args[0])
    return args[1:]


def load_config():
    cfg = dict(DEFAULT_CONFIG)
    if os.path.exists(CONFIG):
        cfg.update(json.load(open(CONFIG, encoding='utf-8')))
    return cfg


# 只比文字，忽略空格和标点
norm = lambda s: re.sub(r'[\s，。？！、：；“”‘’"\'（）()《》,.?!:;…—-]', '', s)


def speak(s, cfg=None):
    """字幕文字 → 念出来的文字（只改读法，不改内容）。edge-tts 和克隆都用。"""
    for a, b in (cfg or load_config())['say']:
        s = s.replace(a, b)
    return s


# ---------- 数字转汉字（F5-TTS 不会读阿拉伯数字） ----------
DIG = '零一二三四五六七八九'
LIANG = set('个位种次天件条张台份块档步篇章周页岁倍层套家只名人遍招句类项点万千百')


def _four(x, lead):
    s, zero = '', False
    for p, u in ((1000, '千'), (100, '百'), (10, '十'), (1, '')):
        d = x // p % 10
        if d:
            if zero: s += '零'
            zero = False
            s += ('' if (u == '十' and d == 1 and not s and lead) else DIG[d]) + u
        elif s:
            zero = True
    return s


def int_zh(n):
    if n == 0: return '零'
    groups = []
    while n: groups.append(n % 10000); n //= 10000
    s = ''
    for i in range(len(groups) - 1, -1, -1):
        g = groups[i]
        if g == 0:
            continue
        if s and (g < 1000 or groups[i + 1] == 0) and not s.endswith('零'): s += '零'
        s += _four(g, lead=not s) + ['', '万', '亿', '万亿'][i]
    return s


def num2zh(s):
    """把剩下的阿拉伯数字转成汉字：2024 年→二零二四年，16→十六，3.5→三点五，30%→百分之三十，2 个→两个。"""
    A, B = '\x00', '\x01'                     # 标记转出来的数字，之后去掉它和汉字之间的空格
    def digits(t): return ''.join(DIG[int(c)] for c in t)
    def num(t):
        parts = t.split('.')
        head = digits(parts[0]) if (len(parts[0]) > 1 and parts[0][0] == '0') else int_zh(int(parts[0]))
        return head + ''.join('点' + digits(p) for p in parts[1:])
    s = re.sub(r'(\d{4})(\s*年)', lambda m: A + digits(m.group(1)) + B + m.group(2), s)
    s = re.sub(r'(\d+(?:\.\d+)?)\s*%', lambda m: A + '百分之' + num(m.group(1)) + B, s)
    def one(m):
        t = m.group(1)
        ordinal = m.string[:m.start()].rstrip().endswith('第')      # 第 2 章 念「第二章」
        return A + ('两' if t == '2' and m.group(2) in LIANG and not ordinal else num(t)) + B
    s = re.sub(r'(\d+(?:\.\d+)*)(?=\s*(\S?))', one, s)
    cjk = r'[一-鿿]'
    s = re.sub(rf'(?<={cjk})\s+{A}', A, s)
    s = re.sub(rf'{B}\s+(?={cjk})', B, s)
    return s.replace(A, '').replace(B, '')


def say_clone(s, cfg=None):
    """给 F5-TTS 念的文字：念法替换 → 克隆专用替换 → 数字转汉字 → 去引号 → 合并空白。"""
    cfg = cfg or load_config()
    s = speak(s, cfg)
    for a, b in cfg['say_clone']:
        s = s.replace(a, b)
    s = num2zh(s)
    s = re.sub(r'[「」『』“”]', '', s)          # 引号会被念出声，去掉
    return re.sub(r'\s+', ' ', s).strip()


def caps_of(path):
    """读章节文件里的 captions（JSON 数组）和 dur。"""
    src = open(path, encoding='utf-8').read()
    m = re.search(r'captions:\s*(\[\[.*?\]\])\s*,', src, re.S)
    if not m: sys.exit(f'{path}：没找到 captions: [[…]]')
    d = re.search(r'MS\.chapter\(\{.*?\bdur:\s*([\d.]+)', src, re.S)
    t = re.search(r'MS\.chapter\(\{.*?\btitle:\s*"([^"]*)"', src, re.S)
    dur = float(d.group(1)) if d else None
    if dur is not None and dur == int(dur): dur = int(dur)
    return json.loads(m.group(1)), dur, (t.group(1) if t else None)
