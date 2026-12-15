const test = require("node:test");
const assert = require("node:assert/strict");
const { buildList } = require("./rules.js");

function ids(list) {
  return list.map((item) => item.id);
}

test("cold weather adds a coat and hot weather leaves it out", () => {
  const cold = ids(buildList({ nights: 4, climate: "cold", flags: {} }));
  const hot = ids(buildList({ nights: 4, climate: "hot", flags: {} }));
  assert.ok(cold.indexOf("coat") !== -1);
  assert.equal(hot.indexOf("coat"), -1);
  assert.ok(hot.indexOf("swim") !== -1);
  assert.equal(hot.indexOf("socks"), -1);
});

test("baby and tennis flags add their own items", () => {
  const plain = ids(buildList({ nights: 3, climate: "mild", flags: {} }));
  const both = buildList({ nights: 3, climate: "mild", flags: { baby: true, tennis: true } });
  const bothIds = ids(both);
  assert.equal(plain.indexOf("diapers"), -1);
  assert.equal(plain.indexOf("racket"), -1);
  assert.ok(bothIds.indexOf("diapers") !== -1);
  assert.ok(bothIds.indexOf("racket") !== -1);
  assert.equal(both.find((item) => item.id === "diapers").qty, "하루 5장 전후 × 3일");
});

test("shirt count grows with nights and stays capped", () => {
  assert.equal(buildList({ nights: 2, climate: "mild", flags: {} }).find((item) => item.id === "tops").qty, "2");
  assert.equal(buildList({ nights: 7, climate: "mild", flags: {} }).find((item) => item.id === "tops").qty, "6");
  assert.equal(buildList({ nights: 2, climate: "mild", flags: {} }).find((item) => item.id === "underwear").qty, "3");
});
