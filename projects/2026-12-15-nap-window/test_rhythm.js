const test = require("node:test");
const assert = require("node:assert/strict");
const rhythm = require("./rhythm.js");

const start = Date.parse("2026-12-15T07:00:00Z");

test("wake then nap, and illegal buttons are refused", () => {
  assert.equal(rhythm.canAdd([], "nap-start"), false);
  let events = [];
  let step = rhythm.addEvent(events, "wake", start);
  assert.equal(step.ok, true);
  events = step.events;
  assert.equal(rhythm.canAdd(events, "wake"), false);
  step = rhythm.addEvent(events, "nap-start", start + 3 * 60 * 60000);
  events = step.events;
  step = rhythm.addEvent(events, "nap-end", start + 4 * 60 * 60000);
  events = step.events;
  const naps = rhythm.completedNaps(events);
  assert.equal(naps.length, 1);
  assert.equal(naps[0].minutes, 60);
  const awake = rhythm.status(events, start + 4 * 60 * 60000 + 30 * 60000, 210);
  assert.equal(awake.phase, "awake");
  assert.equal(awake.minutes, 30);
  assert.equal(awake.over, false);
});

test("awake past the window is marked over, the boundary minute is not", () => {
  const events = rhythm.addEvent([], "wake", start).events;
  assert.equal(rhythm.status(events, start + 210 * 60000, 210).over, false);
  assert.equal(rhythm.status(events, start + 211 * 60000, 210).over, true);
  const napping = rhythm.addEvent(events, "nap-start", start + 180 * 60000).events;
  const during = rhythm.status(napping, start + 200 * 60000, 210);
  assert.equal(during.phase, "napping");
  assert.equal(during.minutes, 20);
});

test("undo drops only the last event", () => {
  let events = rhythm.addEvent([], "wake", start).events;
  events = rhythm.addEvent(events, "nap-start", start + 60000).events;
  events = rhythm.undoEvent(events);
  assert.equal(events.length, 1);
  assert.equal(events[0].type, "wake");
});
