const test = require("node:test");
const assert = require("node:assert/strict");
const tally = require("./tally.js");

function session() {
  return tally.fresh("왼", "오른").session;
}

test("a first miss must be followed by a second serve", () => {
  let state = session();
  let step = tally.apply(state, 0, "second-in");
  assert.equal(step.ok, false);
  assert.equal(step.session, state);
  step = tally.apply(state, 0, "first-miss");
  state = step.session;
  assert.equal(state.players[0].phase, "second");
  step = tally.apply(state, 0, "first-in");
  assert.equal(step.ok, false);
  state = tally.apply(state, 0, "double-fault").session;
  assert.equal(state.players[0].phase, "first");
  assert.equal(state.players[0].firstMiss, 1);
  assert.equal(state.players[0].doubleFault, 1);
  assert.equal(state.players[1].firstMiss, 0);
});

test("undo restores the previous phase and does not touch the other player", () => {
  let state = session();
  state = tally.apply(state, 1, "first-in").session;
  state = tally.apply(state, 0, "first-miss").session;
  state = tally.apply(state, 0, "second-in").session;
  state = tally.undo(state, 0).session;
  assert.equal(state.players[0].phase, "second");
  assert.equal(state.players[0].secondIn, 0);
  assert.equal(state.players[0].firstMiss, 1);
  assert.equal(state.players[1].firstIn, 1);
  state = tally.undo(state, 0).session;
  assert.equal(state.players[0].phase, "first");
  assert.equal(tally.undo(state, 0).ok, false);
});

test("percentages are rounded and empty rates stay empty", () => {
  let state = session();
  assert.equal(tally.stats(state.players[0]).first, null);
  state = tally.apply(state, 0, "first-in").session;
  state = tally.apply(state, 0, "first-in").session;
  state = tally.apply(state, 0, "first-miss").session;
  state = tally.apply(state, 0, "second-in").session;
  const stats = tally.stats(state.players[0]);
  assert.deepEqual(stats.first, { hits: 2, attempts: 3, pct: 67 });
  assert.deepEqual(stats.second, { hits: 1, attempts: 1, pct: 100 });
  state = tally.apply(state, 0, "first-miss").session;
  state = tally.apply(state, 0, "double-fault").session;
  assert.equal(tally.stats(state.players[0]).second.pct, 50);
});

test("names are trimmed and must differ", () => {
  assert.equal(tally.fresh("  ", "오른").ok, false);
  assert.equal(tally.fresh("같은", "같은").ok, false);
  const state = session();
  assert.equal(tally.rename(state, 0, "오른").ok, false);
  const renamed = tally.rename(state, 0, "  파트너 ").session;
  assert.equal(renamed.players[0].name, "파트너");
  assert.equal(state.players[0].name, "왼");
});
