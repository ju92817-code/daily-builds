const test = require("node:test");
const assert = require("node:assert/strict");
const card = require("./card.js");

test("average uses the six axes and clamps the scale", () => {
  const scores = { aroma: 8, flavor: 7, aftertaste: 6, acidity: 9, body: 5, balance: 7 };
  assert.equal(card.average(scores), 7);
  assert.equal(card.clampScore(14), 10);
  assert.equal(card.clampScore(-2), 0);
});

test("the first axis points straight up at a full score", () => {
  const [x, y] = card.radarPoint(0, 6, 10, 100, 100, 80);
  assert.ok(Math.abs(x - 100) < 0.001);
  assert.ok(Math.abs(y - 20) < 0.001);
  const zero = card.radarPoint(0, 6, 0, 100, 100, 80);
  assert.ok(Math.abs(zero[0] - 100) < 0.001);
  assert.ok(Math.abs(zero[1] - 100) < 0.001);
});
