const test = require("node:test");
const assert = require("node:assert/strict");
const {
  buildIndexSchedule,
  tally,
  balanceSummary,
  makeSchedule,
  courtToTeams,
  courtsFor,
  ROUND_COUNT,
} = require("./rotation.js");

function assertValid(n, rounds) {
  assert.equal(rounds.length, ROUND_COUNT[n]);
  const courts = courtsFor(n);
  for (const round of rounds) {
    const seen = new Set(round.sit);
    assert.equal(round.sit.length, n - 4 * courts);
    assert.equal(round.courts.length, courts);
    for (const court of round.courts) {
      const players = court.a.concat(court.b);
      assert.equal(players.length, 4);
      for (const player of players) {
        assert.equal(seen.has(player), false);
        seen.add(player);
      }
    }
    assert.equal(seen.size, n);
  }
}

test("schedules for 4 through 8 are valid and even", () => {
  for (let n = 4; n <= 8; n += 1) {
    const rounds = buildIndexSchedule(n);
    assertValid(n, rounds);
    const summary = balanceSummary(n, tally(n, rounds));
    assert.equal(summary.sitGap, 0, "sit gap for " + n);
    assert.ok(summary.partnerGap <= 1, "partner gap for " + n + " was " + summary.partnerGap);
    assert.ok(summary.opponentGap <= 1, "opponent gap for " + n + " was " + summary.opponentGap);
    if (n === 4 || n === 5 || n === 8) {
      assert.equal(summary.maxPartner, 1, "max partner for " + n);
    }
    if (n === 8) assert.equal(summary.maxOpponent, 2);
    const again = buildIndexSchedule(n);
    assert.deepEqual(again, rounds);
  }
});

test("five players each sit exactly once", () => {
  const counts = tally(5, buildIndexSchedule(5));
  assert.deepEqual(counts.sit, [1, 1, 1, 1, 1]);
  assert.deepEqual(counts.played, [4, 4, 4, 4, 4]);
});

test("named schedule rejects duplicates and maps a court onto teams", () => {
  assert.throws(() => makeSchedule(["a", "b", "c", "A"]), /Duplicate/);
  assert.throws(() => makeSchedule(["a", "b", "c"]), /4 to 8/);
  const schedule = makeSchedule([" 민아 ", "준", "하나", "솔", "아리"]);
  assert.equal(schedule.names.length, 5);
  assert.equal(schedule.rounds.length, 5);
  assert.deepEqual(courtToTeams(schedule.rounds[0].courts[0]).A1, schedule.rounds[0].courts[0].a[0]);
  assert.equal(schedule.balance.sitGap, 0);
});
