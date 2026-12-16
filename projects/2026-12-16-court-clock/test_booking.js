const test = require("node:test");
const assert = require("node:assert/strict");
const clock = require("./booking.js");

test("an evening booking stays on the same day", () => {
  const plan = clock.buildPlan({ startMin: 19 * 60, bookingMin: 90, warmupMin: 10, warnMin: 10 });
  assert.equal(plan.ok, true);
  assert.equal(clock.formatMin(plan.playStartMin), "19:10");
  assert.equal(clock.formatMin(plan.warnAtMin), "20:20");
  assert.equal(clock.formatMin(plan.endMin), "20:30");
  assert.equal(clock.phaseAt(plan, 19 * 60).phase, "warmup");
  assert.equal(clock.phaseAt(plan, 19 * 60 + 10).phase, "play");
  assert.equal(clock.phaseAt(plan, 20 * 60 + 20).phase, "warning");
  assert.equal(clock.phaseAt(plan, 20 * 60 + 20).untilEnd, 10);
  assert.equal(clock.phaseAt(plan, 20 * 60 + 30).phase, "done");
  assert.equal(clock.phaseAt(plan, 18 * 60).untilEnd, 150);
});

test("a booking that crosses midnight reads the morning clock as the same session", () => {
  const plan = clock.buildPlan({ startMin: 23 * 60, bookingMin: 90, warmupMin: 10, warnMin: 10 });
  assert.equal(clock.formatMin(plan.endMin), "00:30 +1");
  assert.equal(clock.resolveNow(plan, 20).nowMin, 1460);
  assert.equal(clock.phaseAt(plan, clock.resolveNow(plan, 20).nowMin).phase, "warning");
  assert.equal(clock.phaseAt(plan, clock.resolveNow(plan, 30).nowMin).phase, "done");
  assert.equal(clock.phaseAt(plan, clock.resolveNow(plan, 40).nowMin).phase, "before");
  assert.equal(clock.phaseAt(plan, clock.resolveNow(plan, 22 * 60).nowMin).phase, "before");
  assert.equal(clock.phaseAt(plan, clock.resolveNow(plan, 23 * 60 + 30).nowMin).phase, "play");
});

test("warmup plus warning must fit inside the booking", () => {
  assert.equal(clock.buildPlan({ startMin: 600, bookingMin: 30, warmupMin: 20, warnMin: 10 }).error, "fit");
  assert.equal(clock.buildPlan({ startMin: 600, bookingMin: 20, warmupMin: 0, warnMin: 5 }).error, "booking");
  assert.equal(clock.parseHHMM("23:00").startMin, 1380);
  assert.equal(clock.parseHHMM("23:00:00").startMin, 1380);
  assert.equal(clock.parseHHMM("24:00").ok, false);
});
