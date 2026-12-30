// 자기 자모를 스스로 세는 문장을 찾는다. 브라우저의 Worker와 Node에서 함께 쓴다.
const LETTERS = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'];
const FIRST = 'ㄱ ㄱㄱ ㄴ ㄷ ㄷㄷ ㄹ ㅁ ㅂ ㅂㅂ ㅅ ㅅㅅ ㅇ ㅈ ㅈㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'.split(' ');
const MIDDLE = 'ㅏ ㅏㅣ ㅑ ㅑㅣ ㅓ ㅓㅣ ㅕ ㅕㅣ ㅗ ㅗㅏ ㅗㅏㅣ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅓㅣ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ'.split(' ');
const LAST = ['', ...'ㄱ ㄱㄱ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅅㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'.split(' ')];
// 홀로 쓰인 겹자모(ㄲ, ㅐ, ㄳ 등)도 풀어 센다.
const LONE = {};
'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('').forEach((c, i) => { LONE[c] = FIRST[i]; });
'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('').forEach((c, i) => { LONE[c] = MIDDLE[i]; });
'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'.split('').forEach((c, i) => { LONE[c] = LAST[i + 1]; });

function count(text) {
  const n = new Array(24).fill(0);
  for (const ch of text.normalize('NFC')) {
    const s = ch.charCodeAt(0) - 0xac00;
    const parts = s >= 0 && s < 11172
      ? FIRST[Math.floor(s / 588)] + MIDDLE[Math.floor(s % 588 / 28)] + LAST[s % 28] : LONE[ch] || '';
    for (const p of parts) n[LETTERS.indexOf(p)]++;
  }
  return n;
}

const ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const number = n => n === 20 ? '스무' : TENS[Math.floor(n / 10)] + ONES[n % 10];
const ENDINGS = {
  '존댓말': ['있습니다.', '들어 있습니다.', '쓰였습니다.', '나옵니다.', '있어요.', '들어 있어요.', '담겨 있습니다.', '보입니다.'],
  '반말': ['있다.', '들어 있다.', '쓰였다.', '나온다.', '보인다.', '담겨 있다.', '있어.', '들어 있어.'],
};
function sentence(head, ending, n) {
  return `${head} ${LETTERS.map((l, i) => `${l}${i < 14 ? '이' : '가'} ${number(n[i])} 개`).join(', ')} ${ending}`;
}

// 개수를 아무렇게나 정한 뒤, 어긋난 자모 하나를 실제 개수로 고치기를 되풀이한다.
function solve(head, style, seconds, seed = Date.now()) {
  let s = (seed ^ 0x9e3779b9) >>> 0 || 1;
  const rand = k => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) % k; };
  const words = Array.from({ length: 100 }, (_, n) => n ? count(number(n)) : new Array(24).fill(0));
  const bases = ENDINGS[style].map(e => count(sentence(head, e, new Array(24).fill(0))));
  const n = new Int32Array(24), real = new Int32Array(24);
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    for (let start = 0; start < 300; start++) {
      const e = rand(bases.length), base = bases[e];
      if (base.some(b => b > 80)) return null;
      real.set(base);
      for (let i = 0; i < 24; i++) {
        n[i] = base[i] + rand(14);
        const w = words[n[i]];
        for (let j = 0; j < 24; j++) real[j] += w[j];
      }
      for (let step = 0; step < 400; step++) {
        let wrong = 0, pick = -1;
        for (let i = 0; i < 24; i++) if (real[i] !== n[i] && rand(++wrong) === 0) pick = i;
        if (!wrong) {
          const text = sentence(head, ENDINGS[style][e], n);
          if (count(text).every((v, i) => v === n[i])) return { text, counts: [...n] };
          break;
        }
        const old = words[n[pick]], next = Math.min(real[pick], 99), now = words[next];
        n[pick] = next;
        for (let j = 0; j < 24; j++) real[j] += now[j] - old[j];
      }
    }
  }
  return null;
}

if (typeof module !== 'undefined') module.exports = { LETTERS, ENDINGS, count, number, sentence, solve };
else if (typeof document === 'undefined') onmessage = e => postMessage(solve(e.data.head, e.data.style, 20));
