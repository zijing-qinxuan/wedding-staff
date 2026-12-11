const test = require("node:test");
const assert = require("node:assert/strict");
const { prepare,search } = require("../seating/lookup");
const guest = [
  { name:"虛構佳宜",alias:"小星、Jia Yi",table:7,companions:0 },
  { name:"虛構佳怡",alias:"",table:11,companions:3 },
  { name:"River Chen",alias:"阿河／小河",table:10,companions:1 }
];
const index = prepare(guest);

test("seating finds Chinese, English and aliases including normalized partial queries",() => {
  assert.deepEqual(search(index," 佳 "),guest.slice(0,2));
  for (const term of ["river"," RIVER CHEN ","ＲＩＶＥＲ　ＣＨＥＮ","小河","阿河"]) {
    assert.deepEqual(search(index,term),[guest[2]]);
  }
  assert.deepEqual(search(index,"jia yi"),[guest[0]]);
  assert.deepEqual(search(index,"星"),[guest[0]]);
  assert.deepEqual(search(index,"不存在"),[]);
  assert.deepEqual(search(index,"　"),[]);
});

test("exact matches appear first without merging guests with similar names",() => {
  const sameName = { name:"佳宜",alias:"",table:1,companions:0 };
  assert.deepEqual(search(prepare([...guest,sameName]),"佳宜"),[sameName,guest[0]]);
});

test("seating rejects empty or malformed lists before rendering",() => {
  for (const invalid of [[],{},[{ ...guest[0],companions:-1 }],[{ ...guest[0],table:"第 7 桌" }]]) {
    assert.throws(() => prepare(invalid),/格式錯誤/);
  }
});
