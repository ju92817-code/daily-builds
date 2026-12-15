const test = require("node:test");
const assert = require("node:assert/strict");
const { createMatch, awardPoint, undo, setNoAd, view, serverKeyAt } = require("./score.js");

function play(state, sides) {
  let current = state;
  for (const side of sides) current = awardPoint(current, side);
  return current;
}

function winGame(state, side) {
  return play(state, [side, side, side, side]);
}

test("four points win a love game and rotate the server", () => {
  let match = createMatch({ names: { A1: "Mina", A2: "Hana", B1: "Jun", B2: "Sol" } });
  assert.equal(view(match).serverName, "Mina");
  assert.equal(view(match).pointsA, "0");
  match = awardPoint(match, "A");
  assert.equal(view(match).pointsA, "15");
  match = awardPoint(match, "A");
  assert.equal(view(match).pointsA, "30");
  match = awardPoint(match, "A");
  assert.equal(view(match).pointsA, "40");
  match = awardPoint(match, "A");
  const shown = view(match);
  assert.equal(shown.gamesA, 1);
  assert.equal(shown.pointsA, "0");
  assert.equal(shown.serverName, "Jun");
});

test("deuce, advantage, and back to deuce", () => {
  let match = createMatch();
  match = play(match, ["A", "A", "A", "B", "B", "B"]);
  let shown = view(match);
  assert.equal(shown.deuce, true);
  assert.equal(shown.pointsA, "40");
  assert.equal(shown.pointsB, "40");
  match = awardPoint(match, "A");
  shown = view(match);
  assert.equal(shown.advantage, "A");
  assert.equal(shown.pointsA, "Ad");
  assert.equal(shown.pointsB, "40");
  match = awardPoint(match, "B");
  assert.equal(view(match).deuce, true);
  match = awardPoint(match, "B");
  match = awardPoint(match, "B");
  assert.equal(view(match).gamesB, 1);
});

test("no-ad gives the game to the next point at deuce", () => {
  let match = createMatch({ noAd: true });
  match = play(match, ["A", "B", "A", "B", "A", "B"]);
  assert.equal(view(match).deuce, true);
  match = awardPoint(match, "B");
  assert.equal(view(match).gamesB, 1);
  assert.equal(view(match).advantage, null);
});

test("turning no-ad on clears an existing advantage", () => {
  let match = createMatch();
  match = play(match, ["A", "A", "A", "B", "B", "B", "A"]);
  assert.equal(view(match).advantage, "A");
  match = setNoAd(match, true);
  const shown = view(match);
  assert.equal(shown.noAd, true);
  assert.equal(shown.deuce, true);
  match = awardPoint(match, "B");
  assert.equal(view(match).gamesB, 1);
});

test("a set ends 6-0 and a 7-5 set does not need a tiebreak", () => {
  let match = createMatch({ bestOf: 1 });
  for (let i = 0; i < 6; i += 1) match = winGame(match, "A");
  assert.equal(view(match).winner, "A");
  assert.deepEqual(view(match).setLines, ["6–0"]);

  match = createMatch({ bestOf: 1 });
  for (let i = 0; i < 5; i += 1) {
    match = winGame(match, "A");
    match = winGame(match, "B");
  }
  match = winGame(match, "A");
  match = winGame(match, "A");
  assert.equal(view(match).winner, "A");
  assert.deepEqual(view(match).setLines, ["7–5"]);
});

test("6-6 starts a tiebreak and 7-6 does not end it", () => {
  let match = createMatch({ bestOf: 1 });
  for (let i = 0; i < 6; i += 1) {
    match = winGame(match, "A");
    match = winGame(match, "B");
  }
  let shown = view(match);
  assert.equal(shown.tiebreak, true);
  assert.equal(shown.pointsA, "0");
  assert.equal(serverKeyAt(match), "A1");
  for (let i = 0; i < 6; i += 1) {
    match = awardPoint(match, "A");
    match = awardPoint(match, "B");
  }
  shown = view(match);
  assert.equal(shown.tiebreak, true);
  assert.equal(shown.pointsA, "6");
  assert.equal(shown.pointsB, "6");
  match = awardPoint(match, "A");
  assert.equal(view(match).tiebreak, true);
  match = awardPoint(match, "A");
  shown = view(match);
  assert.equal(shown.winner, "A");
  assert.deepEqual(shown.setLines, ["7–6(6)"]);
});

test("tiebreak serve is one point, then two points each", () => {
  let match = createMatch({ bestOf: 1 });
  for (let i = 0; i < 6; i += 1) {
    match = winGame(match, "A");
    match = winGame(match, "B");
  }
  const seen = [];
  for (let i = 0; i < 8; i += 1) {
    seen.push(serverKeyAt(match));
    match = awardPoint(match, i % 2 === 0 ? "A" : "B");
  }
  assert.deepEqual(seen, ["A1", "B1", "B1", "A2", "A2", "B2", "B2", "A1"]);
});

test("the next set is served by the player after the tiebreak starter", () => {
  let match = createMatch({ bestOf: 3 });
  for (let i = 0; i < 6; i += 1) {
    match = winGame(match, "A");
    match = winGame(match, "B");
  }
  for (let i = 0; i < 7; i += 1) match = awardPoint(match, "A");
  assert.equal(view(match).setsA, 1);
  assert.equal(serverKeyAt(match), "B1");
  assert.equal(view(match).winner, null);
});

test("best of 3 ends at two sets and further points do nothing", () => {
  let match = createMatch({ bestOf: 3 });
  for (let set = 0; set < 2; set += 1) {
    for (let game = 0; game < 6; game += 1) match = winGame(match, "B");
  }
  const done = view(match);
  assert.equal(done.winner, "B");
  assert.equal(done.setsB, 2);
  const after = awardPoint(match, "A");
  assert.equal(view(after).winner, "B");
  assert.equal(view(after).setsB, 2);
});

test("undo restores the previous point and can walk back a game", () => {
  let match = createMatch();
  match = play(match, ["A", "A", "B"]);
  assert.equal(view(match).pointsA, "30");
  match = undo(match);
  assert.equal(view(match).pointsB, "0");
  assert.equal(view(match).pointsA, "30");
  match = undo(undo(match));
  assert.equal(view(match).pointsA, "0");
  assert.equal(view(match).canUndo, false);
  assert.equal(undo(match), match);
});

test("change ends on odd game totals and every 6 tiebreak points", () => {
  let match = createMatch();
  match = winGame(match, "A");
  assert.equal(view(match).changeEnds, true);
  match = winGame(match, "B");
  assert.equal(view(match).changeEnds, false);
  for (let i = 0; i < 5; i += 1) {
    match = winGame(match, "A");
    match = winGame(match, "B");
  }
  assert.equal(view(match).tiebreak, true);
  for (let i = 0; i < 6; i += 1) match = awardPoint(match, "A");
  assert.equal(view(match).changeEnds, true);
  match = awardPoint(match, "B");
  assert.equal(view(match).changeEnds, false);
});

test("first server choice builds the doubles order", () => {
  const match = createMatch({ firstServer: "B2" });
  assert.equal(serverKeyAt(match), "B2");
  const after = winGame(match, "A");
  assert.equal(serverKeyAt(after), "A1");
});
