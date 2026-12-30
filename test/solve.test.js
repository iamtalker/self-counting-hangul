// node test/solve.test.js <시드> : 여러 앞말로 문장을 찾아 한 줄씩 내보낸다. 검산은 test/verify.py가 따로 한다.
const assert = require('assert');
const { LETTERS, count, number, solve } = require('../solver.js');
const of = t => Object.fromEntries(count(t).map((v, i) => [LETTERS[i], v]).filter(x => x[1]));
assert.deepStrictEqual(of('꽃'), { ㄱ: 2, ㅊ: 1, ㅗ: 1 });
assert.deepStrictEqual(of('왜'), { ㅇ: 1, ㅏ: 1, ㅗ: 1, ㅣ: 1 });
assert.deepStrictEqual(of('값ㄳㅐ, abc 1'), { ㄱ: 2, ㅂ: 1, ㅅ: 2, ㅏ: 2, ㅣ: 1 });
assert.deepStrictEqual([1, 10, 20, 21, 47, 99].map(number), ['한', '열', '스무', '스물한', '마흔일곱', '아흔아홉']);
const seed = +process.argv[2] || 1;
const heads = [['이 문장에는', '존댓말'], ['별 헤는 밤에는', '반말'], ['꽃 피는 왜가리 마을에는', '존댓말'], ['ㅋㅋ ABC 12에는', '반말']];
for (const [i, [head, style]] of heads.entries()) {
  const r = solve(head, style, 20, seed * 1000 + i);
  assert(r, head + ' 못 찾음');
  console.log(r.text);
}
