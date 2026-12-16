const test = require("node:test");
const assert = require("node:assert/strict");
const steps = require("./steps.js");

test("defaults sum to 28 and the next step is the first open one", () => {
  const plan = steps.defaults();
  const open = steps.view(plan, []);
  assert.equal(open.total, 28);
  assert.equal(open.next.label, "목욕");
  const mid = steps.view(plan, [1, 9, 1]);
  assert.equal(mid.doneMinutes, 10);
  assert.equal(mid.leftMinutes, 18);
  assert.equal(mid.next.id, 2);
  assert.deepEqual(mid.doneIds, [1]);
  const all = steps.view(plan, [1, 2, 3, 4, 5]);
  assert.equal(all.complete, true);
  assert.equal(all.next, null);
});

test("move swaps neighbors and refuses the ends", () => {
  const plan = steps.defaults();
  assert.equal(steps.move(plan, 1, -1).ok, false);
  const moved = steps.move(plan, 3, -1);
  assert.equal(moved.ok, true);
  assert.deepEqual(moved.steps.map((step) => step.id), [1, 3, 2, 4, 5]);
  assert.equal(plan[1].id, 2);
  const seen = steps.view(moved.steps, [1]);
  assert.equal(seen.next.label, "그림책");
  assert.equal(seen.rows[2].label, "잠옷");
  assert.equal(seen.rows[2].done, false);
});

test("add and remove stay inside 3 to 8 steps", () => {
  let plan = steps.defaults();
  assert.equal(steps.removeStep(plan.slice(0, 3), 1).error, "count");
  const removed = steps.removeStep(plan, 3);
  assert.deepEqual(removed.steps.map((step) => step.id), [1, 2, 4, 5]);
  const added = steps.addStep(removed.steps, " 물  ", 1);
  assert.equal(added.ok, true);
  assert.equal(added.steps.at(-1).id, 6);
  assert.equal(steps.view(added.steps, []).rows.at(-1).label, "물");
  assert.equal(steps.addStep(plan, "", 4).ok, false);
  assert.equal(steps.addStep(plan, "너무김", 21).error, "minutes");
  plan = steps.defaults();
  while (plan.length < 8) plan = steps.addStep(plan, "추가" + plan.length, 1).steps;
  assert.equal(steps.addStep(plan, "하나더", 1).error, "count");
});
