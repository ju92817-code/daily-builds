const test = require("node:test");
const assert = require("node:assert/strict");
const pours = require("./pours.js");

test("15 g at 1:16 with two later pours", () => {
  const result = pours.schedule({ doseG: 15, ratio: 16, laterPours: 2, bloomSeconds: 40 });
  assert.equal(result.ok, true);
  assert.equal(result.waterG, 240);
  assert.deepEqual(
    result.steps.map((step) => [step.kind, step.grams, step.at]),
    [
      ["bloom", 30, 0],
      ["pour", 105, 40],
      ["pour", 105, 95],
      ["finish", 0, 150],
    ]
  );
  assert.equal(pours.clock(95), "1:35");
  assert.equal(pours.clock(150), "2:30");
});

test("remainder grams and seconds go to the earlier pours", () => {
  const result = pours.schedule({ doseG: 15, ratio: 15, laterPours: 2, bloomSeconds: 40 });
  assert.equal(result.waterG, 225);
  assert.deepEqual(
    result.steps.filter((step) => step.kind === "pour").map((step) => step.grams),
    [98, 97]
  );
});

test("small doses use the 2:30 floor and large doses the 4:00 ceiling", () => {
  assert.equal(pours.targetSeconds(8), 150);
  assert.equal(pours.targetSeconds(40), 240);
  const small = pours.schedule({ doseG: 8, ratio: 12, laterPours: 4, bloomSeconds: 40 });
  assert.equal(small.ok, true);
  assert.equal(small.steps.at(-1).at, 150);
  assert.equal(small.steps[0].grams, 16);
});

test("every allowed input uses the whole water amount", () => {
  for (let dose = 8; dose <= 40; dose += 1) {
    for (let ratio = 12; ratio <= 18; ratio += 1) {
      for (let later = 1; later <= 4; later += 1) {
        const result = pours.schedule({ doseG: dose, ratio: ratio, laterPours: later, bloomSeconds: 30 });
        assert.equal(result.ok, true);
        const grams = result.steps.reduce((sum, step) => sum + step.grams, 0);
        assert.equal(grams, dose * ratio);
        assert.equal(result.steps[0].grams, dose * 2);
        assert.equal(result.steps.at(-1).at, result.totalS);
      }
    }
  }
});

test("out of range inputs are refused", () => {
  assert.equal(pours.schedule({ doseG: 7, ratio: 16, laterPours: 2, bloomSeconds: 40 }).error, "dose");
  assert.equal(pours.schedule({ doseG: 15, ratio: 11, laterPours: 2, bloomSeconds: 40 }).error, "ratio");
  assert.equal(pours.schedule({ doseG: 15, ratio: 16, laterPours: 5, bloomSeconds: 40 }).error, "pours");
  assert.equal(pours.schedule({ doseG: 15, ratio: 16, laterPours: 2, bloomSeconds: 19 }).error, "bloom");
  assert.equal(pours.schedule({ doseG: 15.5, ratio: 16, laterPours: 2, bloomSeconds: 40 }).error, "dose");
});
