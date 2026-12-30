"""solver.js와 따로, 유니코드 분해(NFD, NFKD)로 문장의 자모를 세어 문장이 말하는 개수와 비교한다."""
import re
import sys
import unicodedata

SPLIT = {'ㄲ': 'ㄱㄱ', 'ㄸ': 'ㄷㄷ', 'ㅃ': 'ㅂㅂ', 'ㅆ': 'ㅅㅅ', 'ㅉ': 'ㅈㅈ', 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ',
         'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ', 'ㅐ': 'ㅏㅣ', 'ㅒ': 'ㅑㅣ',
         'ㅔ': 'ㅓㅣ', 'ㅖ': 'ㅕㅣ', 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅏㅣ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅓㅣ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ'}
# 'HANGUL CHOSEONG KIYEOK' 같은 유니코드 이름의 끝말로 첫소리·끝소리를 낱자(HANGUL LETTER ...)에 잇는다.
NAMES = {unicodedata.name(chr(c))[len('HANGUL LETTER '):]: chr(c) for c in range(0x3131, 0x3164)}
VALUE = {w: i for i, w in enumerate('한 두 세 네 다섯 여섯 일곱 여덟 아홉'.split(), 1)}
TENS = {w: i * 10 for i, w in enumerate('열 스물 서른 마흔 쉰 예순 일흔 여든 아흔'.split(), 1)}


def letters(text):
    out = ''
    for ch in unicodedata.normalize('NFD', text):
        if '\u1100' <= ch <= '\u11ff':
            ch = NAMES[unicodedata.name(ch).split(' ', 2)[2]]
        out += SPLIT.get(ch, ch)
    return out


def value(word):
    if word == '스무':
        return 20
    for t, v in TENS.items():
        if word.startswith(t):
            return v + (VALUE[word[len(t):]] if word != t else 0)
    return VALUE[word]


def check(text):
    said = {l: value(w) for l, w in re.findall(r'([ㄱ-ㅣ])[이가] (\S+) 개', text)}
    flat = letters(text)
    real = {l: flat.count(l) for l in 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'}
    return said == real


if __name__ == '__main__':
    lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
    bad = [l for l in lines if not check(l)]
    spoiled = [l for l in lines if check(l.replace('개', '게', 1))]  # 한 글자만 바꿔도 틀려야 한다
    print(f'{len(lines)}개 문장 가운데 {len(lines) - len(bad)}개가 맞음')
    sys.exit(bool(bad or spoiled or not lines))
