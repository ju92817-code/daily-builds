const test = require("node:test");
const assert = require("node:assert/strict");
const clock = require("./clock.js");

test("wall clock uses the city offset, not the machine zone", () => {
  const utc = Date.UTC(2026, 0, 15, 0, 0, 0);
  assert.equal(clock.formatClock(clock.wallClock(utc, 540)), "09:00:00");
  assert.equal(clock.formatClock(clock.wallClock(utc, -300)), "19:00:00");
  assert.equal(clock.formatClock(clock.wallClock(utc, 330)), "05:30:00");
});

test("Seoul and London overlap in the late afternoon at home", () => {
  const ranges = clock.overlapRanges(540, 0, 8 * 60, 21 * 60);
  assert.deepEqual(ranges.map((range) => [range.homeStart, range.homeEnd, range.awayStart, range.awayEnd]), [
    [17 * 60, 21 * 60, 8 * 60, 12 * 60],
  ]);
});

test("a short window twelve hours apart does not overlap", () => {
  assert.deepEqual(clock.overlapRanges(0, 12 * 60, 10 * 60, 12 * 60), []);
});

test("the same offset overlaps the whole chosen window", () => {
  const ranges = clock.overlapRanges(540, 540, 8 * 60, 21 * 60);
  assert.equal(ranges.length, 1);
  assert.equal(ranges[0].minutes, 13 * 60);
});
