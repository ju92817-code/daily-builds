/* Doubles partner rotation for 4–8 players.
   One court when 5–7 people play, so someone sits. Two courts when 8 play.
   The search keeps sit counts level, then spreads partners and opponents.
   It is deterministic: same player count always yields the same index schedule. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DoublesRotation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ROUND_COUNT = { 4: 3, 5: 5, 6: 6, 7: 7, 8: 7 };

  function courtsFor(n) {
    return n === 8 ? 2 : 1;
  }

  function combinations(items, k) {
    const out = [];
    const acc = [];
    function walk(start) {
      if (acc.length === k) {
        out.push(acc.slice());
        return;
      }
      for (let i = start; i < items.length; i += 1) {
        acc.push(items[i]);
        walk(i + 1);
        acc.pop();
      }
    }
    walk(0);
    return out;
  }

  function pairingsOfFour(group) {
    const [a, b, c, d] = group;
    return [
      [[a, b], [c, d]],
      [[a, c], [b, d]],
      [[a, d], [b, c]],
    ];
  }

  function roundId(sit, courts) {
    const sitPart = sit.join(".");
    const courtPart = courts
      .map((court) => court.a.join("+") + "v" + court.b.join("+"))
      .join("||");
    return sitPart + "|" + courtPart;
  }

  function makeRound(sit, courts) {
    return { sit: sit.slice(), courts: courts, id: roundId(sit, courts) };
  }

  function allRounds(n) {
    const courtsNeeded = courtsFor(n);
    const players = [];
    for (let i = 0; i < n; i += 1) players.push(i);
    const sitSize = n - 4 * courtsNeeded;
    const sitterSets = sitSize === 0 ? [[]] : combinations(players, sitSize);
    const rounds = [];
    for (const sit of sitterSets) {
      const sitting = new Set(sit);
      const active = players.filter((p) => !sitting.has(p));
      if (courtsNeeded === 1) {
        for (const teams of pairingsOfFour(active)) {
          rounds.push(makeRound(sit, [{ a: teams[0], b: teams[1] }]));
        }
      } else {
        const seen = new Set();
        for (const first of combinations(active, 4)) {
          const rest = active.filter((p) => first.indexOf(p) === -1);
          const canon = first.join(",") < rest.join(",")
            ? first.join(",") + "/" + rest.join(",")
            : rest.join(",") + "/" + first.join(",");
          if (seen.has(canon)) continue;
          seen.add(canon);
          const left = first[0] < rest[0] ? first : rest;
          const right = left === first ? rest : first;
          for (const teamsL of pairingsOfFour(left)) {
            for (const teamsR of pairingsOfFour(right)) {
              rounds.push(makeRound(sit, [
                { a: teamsL[0], b: teamsL[1] },
                { a: teamsR[0], b: teamsR[1] },
              ]));
            }
          }
        }
      }
    }
    rounds.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return rounds;
  }

  function emptyCounts(n) {
    const partner = [];
    const opp = [];
    for (let i = 0; i < n; i += 1) {
      partner.push(new Array(n).fill(0));
      opp.push(new Array(n).fill(0));
    }
    return { partner: partner, opp: opp, sit: new Array(n).fill(0), played: new Array(n).fill(0) };
  }

  function addRound(counts, round, dir) {
    for (const s of round.sit) counts.sit[s] += dir;
    const playing = new Set();
    for (const court of round.courts) {
      const pairs = [court.a, court.b];
      for (const pair of pairs) {
        counts.partner[pair[0]][pair[1]] += dir;
        counts.partner[pair[1]][pair[0]] += dir;
        playing.add(pair[0]);
        playing.add(pair[1]);
      }
      for (const x of court.a) {
        for (const y of court.b) {
          counts.opp[x][y] += dir;
          counts.opp[y][x] += dir;
        }
      }
    }
    playing.forEach((p) => {
      counts.played[p] += dir;
    });
  }

  function metricsOf(n, counts) {
    let sitMin = Infinity;
    let sitMax = 0;
    let partnerGap = 0;
    let oppGap = 0;
    let partnerSq = 0;
    let oppSq = 0;
    let partnerMax = 0;
    let oppMax = 0;
    for (let i = 0; i < n; i += 1) {
      sitMin = Math.min(sitMin, counts.sit[i]);
      sitMax = Math.max(sitMax, counts.sit[i]);
      let pMin = Infinity;
      let pMax = 0;
      let oMin = Infinity;
      let oMax = 0;
      for (let j = 0; j < n; j += 1) {
        if (i === j) continue;
        const pv = counts.partner[i][j];
        const ov = counts.opp[i][j];
        pMin = Math.min(pMin, pv);
        pMax = Math.max(pMax, pv);
        oMin = Math.min(oMin, ov);
        oMax = Math.max(oMax, ov);
        if (j > i) {
          partnerSq += pv * pv;
          oppSq += ov * ov;
          partnerMax = Math.max(partnerMax, pv);
          oppMax = Math.max(oppMax, ov);
        }
      }
      partnerGap = Math.max(partnerGap, pMax - pMin);
      oppGap = Math.max(oppGap, oMax - oMin);
    }
    return [sitMax - sitMin, partnerGap, oppGap, partnerMax, oppMax, partnerSq, oppSq, sitMax];
  }

  function cmpMetric(a, b) {
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return 0;
  }

  function better(a, b) {
    const c = cmpMetric(a.metric, b.metric);
    if (c !== 0) return c < 0;
    return a.signature < b.signature;
  }

  function signatureOf(rounds) {
    return rounds.map((round) => round.id).join(";");
  }

  function lcg(seed) {
    let state = seed >>> 0;
    return function next() {
      state = (1664525 * state + 1013904223) >>> 0;
      return state;
    };
  }

  function greedy(n, catalog, roundCount, pickTop, seed) {
    const counts = emptyCounts(n);
    const rounds = [];
    const rng = lcg(1009 + n * 17 + pickTop * 131 + seed * 997);
    for (let r = 0; r < roundCount; r += 1) {
      const scored = [];
      for (const cand of catalog) {
        addRound(counts, cand, 1);
        scored.push({ cand: cand, metric: metricsOf(n, counts) });
        addRound(counts, cand, -1);
      }
      scored.sort((a, b) => cmpMetric(a.metric, b.metric) || (a.cand.id < b.cand.id ? -1 : 1));
      const window = pickTop <= 1 ? 1 : Math.min(pickTop, scored.length);
      const index = window === 1 ? 0 : rng() % window;
      const chosen = scored[index].cand;
      rounds.push(chosen);
      addRound(counts, chosen, 1);
    }
    return rounds;
  }

  function smallCost(metric) {
    return metric[0] * 1000 + metric[1] * 100 + metric[2] * 10 + metric[3] * 3 + metric[4];
  }

  function targetMet(metric) {
    return metric[0] === 0 && metric[1] <= 1 && metric[2] <= 1;
  }

  function anneal(n, catalog, roundCount, seed) {
    const rng = lcg(seed);
    const counts = emptyCounts(n);
    const rounds = [];
    for (let r = 0; r < roundCount; r += 1) {
      const cand = catalog[rng() % catalog.length];
      rounds.push(cand);
      addRound(counts, cand, 1);
    }
    let metric = metricsOf(n, counts);
    const steps = n >= 7 ? 700 : 250;
    for (let step = 0; step < steps; step += 1) {
      const index = rng() % roundCount;
      const cand = catalog[rng() % catalog.length];
      if (cand.id === rounds[index].id) continue;
      addRound(counts, rounds[index], -1);
      addRound(counts, cand, 1);
      const next = metricsOf(n, counts);
      const delta = smallCost(next) - smallCost(metric);
      const temp = Math.max(0.05, 24 * (1 - step / steps));
      const accept = delta <= 0 || (rng() % 10000) / 10000 < Math.exp(-delta / temp);
      if (accept) {
        rounds[index] = cand;
        metric = next;
        if (targetMet(metric)) break;
      } else {
        addRound(counts, cand, -1);
        addRound(counts, rounds[index], 1);
      }
    }
    return rounds;
  }

  function hillClimb(n, catalog, rounds) {
    const counts = emptyCounts(n);
    for (const round of rounds) addRound(counts, round, 1);
    let guard = 0;
    let improved = true;
    while (improved && guard < 12) {
      improved = false;
      guard += 1;
      for (let i = 0; i < rounds.length; i += 1) {
        const current = rounds[i];
        addRound(counts, current, -1);
        let best = current;
        let bestMetric = metricsOf(n, counts);
        addRound(counts, current, 1);
        bestMetric = metricsOf(n, counts);
        addRound(counts, current, -1);
        for (const cand of catalog) {
          if (cand.id === current.id) continue;
          addRound(counts, cand, 1);
          const metric = metricsOf(n, counts);
          if (cmpMetric(metric, bestMetric) < 0) {
            best = cand;
            bestMetric = metric;
          }
          addRound(counts, cand, -1);
        }
        addRound(counts, best, 1);
        rounds[i] = best;
        if (best.id !== current.id) improved = true;
      }
    }
    return rounds;
  }

  const cache = new Map();

  function buildIndexSchedule(n) {
    if (cache.has(n)) return cache.get(n);
    const catalog = allRounds(n);
    const roundCount = ROUND_COUNT[n];
    let best = null;
    function consider(rounds) {
      const climbed = hillClimb(n, catalog, rounds.slice());
      const counts = emptyCounts(n);
      for (const round of climbed) addRound(counts, round, 1);
      const candidate = {
        metric: metricsOf(n, counts),
        signature: signatureOf(climbed),
        rounds: climbed,
      };
      if (!best || better(candidate, best)) best = candidate;
      return targetMet(candidate.metric);
    }
    const greedyTops = [1, 2, 3, 4];
    let solved = false;
    for (const top of greedyTops) {
      const starts = top === 1 ? 1 : 8;
      for (let s = 0; s < starts; s += 1) {
        if (consider(greedy(n, catalog, roundCount, top, s + 1))) {
          solved = true;
          break;
        }
      }
      if (solved) break;
    }
    if (!solved) {
      for (let s = 0; s < 40; s += 1) {
        if (consider(anneal(n, catalog, roundCount, 5000 + n * 100 + s * 17))) break;
      }
    }
    const frozen = best.rounds.map((round) => ({
      sit: round.sit.slice(),
      courts: round.courts.map((court) => ({ a: court.a.slice(), b: court.b.slice() })),
    }));
    cache.set(n, frozen);
    return frozen;
  }

  function tally(n, rounds) {
    const counts = emptyCounts(n);
    for (const round of rounds) addRound(counts, round, 1);
    return counts;
  }

  function balanceSummary(n, counts) {
    const metric = metricsOf(n, counts);
    return {
      sitGap: metric[0],
      partnerGap: metric[1],
      opponentGap: metric[2],
      maxPartner: metric[3],
      maxOpponent: metric[4],
    };
  }

  function normalizeNames(rawNames) {
    return rawNames.map((name) => String(name).trim()).filter((name) => name.length > 0);
  }

  function duplicateName(names) {
    const seen = new Set();
    for (const name of names) {
      const key = name.toLocaleLowerCase();
      if (seen.has(key)) return name;
      seen.add(key);
    }
    return null;
  }

  function makeSchedule(rawNames) {
    const names = normalizeNames(rawNames);
    if (names.length < 4 || names.length > 8) {
      throw new Error("Use 4 to 8 names.");
    }
    const dup = duplicateName(names);
    if (dup) throw new Error("Duplicate name: " + dup);
    const rounds = buildIndexSchedule(names.length).map((round) => ({
      sit: round.sit.map((index) => names[index]),
      courts: round.courts.map((court) => ({
        a: court.a.map((index) => names[index]),
        b: court.b.map((index) => names[index]),
      })),
    }));
    const counts = tally(names.length, buildIndexSchedule(names.length));
    return {
      names: names,
      rounds: rounds,
      counts: counts,
      balance: balanceSummary(names.length, counts),
      courtsPerRound: courtsFor(names.length),
    };
  }

  function courtToTeams(court) {
    return {
      A1: court.a[0],
      A2: court.a[1],
      B1: court.b[0],
      B2: court.b[1],
    };
  }

  return {
    ROUND_COUNT: ROUND_COUNT,
    courtsFor: courtsFor,
    allRounds: allRounds,
    buildIndexSchedule: buildIndexSchedule,
    tally: tally,
    balanceSummary: balanceSummary,
    makeSchedule: makeSchedule,
    courtToTeams: courtToTeams,
    metricsOf: metricsOf,
  };
});
