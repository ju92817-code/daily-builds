/* One-match doubles scoring.
   Games use 0/15/30/40. Deuce then advantage, unless no-ad is on.
   A set is first to 6 by 2 games, with a 7-point tiebreak at 6–6.
   Tiebreak points ignore no-ad and still need a margin of 2.
   Serve order alternates teams and partners: first, other team, partner, other partner. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TennisScore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const POINT_WORDS = ["0", "15", "30", "40"];

  function rotationFor(firstKey) {
    const cycles = {
      A1: ["A1", "B1", "A2", "B2"],
      A2: ["A2", "B1", "A1", "B2"],
      B1: ["B1", "A1", "B2", "A2"],
      B2: ["B2", "A1", "B1", "A2"],
    };
    if (!cycles[firstKey]) throw new Error("Unknown server " + firstKey);
    return cycles[firstKey];
  }

  function blankMatch(options) {
    const opts = options || {};
    const names = opts.names || {};
    const first = opts.firstServer || "A1";
    return {
      names: {
        A1: textOr(names.A1, "A1"),
        A2: textOr(names.A2, "A2"),
        B1: textOr(names.B1, "B1"),
        B2: textOr(names.B2, "B2"),
      },
      bestOf: opts.bestOf === 1 ? 1 : 3,
      noAd: Boolean(opts.noAd),
      rotation: rotationFor(first),
      serverIndex: 0,
      sets: [],
      gamesA: 0,
      gamesB: 0,
      pointsA: 0,
      pointsB: 0,
      adv: null,
      tiebreak: false,
      tbA: 0,
      tbB: 0,
      tbPlayed: 0,
      tbStart: 0,
      winner: null,
      history: [],
    };
  }

  function textOr(value, fallback) {
    const trimmed = String(value == null ? "" : value).trim();
    return trimmed || fallback;
  }

  function cloneData(state) {
    return {
      names: {
        A1: state.names.A1,
        A2: state.names.A2,
        B1: state.names.B1,
        B2: state.names.B2,
      },
      bestOf: state.bestOf,
      noAd: state.noAd,
      rotation: state.rotation.slice(),
      serverIndex: state.serverIndex,
      sets: state.sets.map((set) => ({
        a: set.a,
        b: set.b,
        tb: set.tb ? { a: set.tb.a, b: set.tb.b } : null,
      })),
      gamesA: state.gamesA,
      gamesB: state.gamesB,
      pointsA: state.pointsA,
      pointsB: state.pointsB,
      adv: state.adv,
      tiebreak: state.tiebreak,
      tbA: state.tbA,
      tbB: state.tbB,
      tbPlayed: state.tbPlayed,
      tbStart: state.tbStart,
      winner: state.winner,
    };
  }

  function setsWon(state, team) {
    return state.sets.filter((set) => (team === "A" ? set.a > set.b : set.b > set.a)).length;
  }

  function neededSets(state) {
    return state.bestOf === 1 ? 1 : 2;
  }

  function maybeFinishMatch(state) {
    if (setsWon(state, "A") >= neededSets(state)) state.winner = "A";
    else if (setsWon(state, "B") >= neededSets(state)) state.winner = "B";
  }

  function recordSet(state, tb) {
    state.sets.push({
      a: state.gamesA,
      b: state.gamesB,
      tb: tb ? { a: tb.a, b: tb.b } : null,
    });
    state.gamesA = 0;
    state.gamesB = 0;
    state.pointsA = 0;
    state.pointsB = 0;
    state.adv = null;
    state.tiebreak = false;
    state.tbA = 0;
    state.tbB = 0;
    state.tbPlayed = 0;
    maybeFinishMatch(state);
  }

  function winGame(state, team) {
    if (team === "A") state.gamesA += 1;
    else state.gamesB += 1;
    state.pointsA = 0;
    state.pointsB = 0;
    state.adv = null;
    state.serverIndex = (state.serverIndex + 1) % 4;
    const ahead = Math.abs(state.gamesA - state.gamesB);
    if (state.gamesA === 6 && state.gamesB === 6) {
      state.tiebreak = true;
      state.tbA = 0;
      state.tbB = 0;
      state.tbPlayed = 0;
      state.tbStart = state.serverIndex;
      return;
    }
    if ((state.gamesA >= 6 || state.gamesB >= 6) && ahead >= 2) {
      recordSet(state, null);
    }
  }

  function applyPoint(state, team) {
    if (state.winner) return;
    if (state.tiebreak) {
      if (team === "A") state.tbA += 1;
      else state.tbB += 1;
      state.tbPlayed += 1;
      const margin = Math.abs(state.tbA - state.tbB);
      if ((state.tbA >= 7 || state.tbB >= 7) && margin >= 2) {
        const tb = { a: state.tbA, b: state.tbB };
        if (state.tbA > state.tbB) state.gamesA = 7;
        else state.gamesB = 7;
        state.serverIndex = (state.tbStart + 1) % 4;
        recordSet(state, tb);
      }
      return;
    }
    if (state.pointsA >= 3 && state.pointsB >= 3) {
      if (state.noAd) {
        winGame(state, team);
        return;
      }
      if (state.adv === team) winGame(state, team);
      else if (state.adv && state.adv !== team) state.adv = null;
      else state.adv = team;
      return;
    }
    if (team === "A") state.pointsA += 1;
    else state.pointsB += 1;
    if (state.pointsA >= 4 || state.pointsB >= 4) {
      if (Math.abs(state.pointsA - state.pointsB) >= 2) {
        winGame(state, state.pointsA > state.pointsB ? "A" : "B");
      }
    }
  }

  function awardPoint(state, team) {
    if (team !== "A" && team !== "B") throw new Error("team must be A or B");
    const next = cloneData(state);
    next.history = state.history.slice(-49);
    if (!state.winner) next.history.push(cloneData(state));
    applyPoint(next, team);
    return next;
  }

  function undo(state) {
    if (!state.history.length) return state;
    const previous = state.history[state.history.length - 1];
    const restored = cloneData(previous);
    restored.history = state.history.slice(0, -1);
    return restored;
  }

  function setNoAd(state, noAd) {
    const next = cloneData(state);
    next.history = state.history.slice();
    next.noAd = Boolean(noAd);
    if (next.noAd && next.adv) next.adv = null;
    return next;
  }

  function rename(state, names) {
    const next = cloneData(state);
    next.history = state.history.slice();
    next.names = {
      A1: textOr(names.A1, state.names.A1),
      A2: textOr(names.A2, state.names.A2),
      B1: textOr(names.B1, state.names.B1),
      B2: textOr(names.B2, state.names.B2),
    };
    return next;
  }

  function serverKeyAt(state) {
    if (!state.tiebreak) return state.rotation[state.serverIndex];
    const step = state.tbPlayed === 0 ? 0 : 1 + Math.floor((state.tbPlayed - 1) / 2);
    return state.rotation[(state.tbStart + step) % 4];
  }

  function pointLabel(mine, theirs, adv, team) {
    if (mine >= 3 && theirs >= 3) return adv === team ? "Ad" : "40";
    return POINT_WORDS[mine] || "40";
  }

  function view(state) {
    const serverKey = serverKeyAt(state);
    const changeEnds = state.tiebreak
      ? state.tbPlayed > 0 && state.tbPlayed % 6 === 0
      : (state.gamesA + state.gamesB) % 2 === 1;
    return {
      names: state.names,
      serverKey: serverKey,
      serverName: state.names[serverKey],
      serverTeam: serverKey.charAt(0),
      pointsA: state.tiebreak ? String(state.tbA) : pointLabel(state.pointsA, state.pointsB, state.adv, "A"),
      pointsB: state.tiebreak ? String(state.tbB) : pointLabel(state.pointsB, state.pointsA, state.adv, "B"),
      deuce: !state.tiebreak && state.pointsA >= 3 && state.pointsB >= 3 && !state.adv,
      advantage: state.adv,
      gamesA: state.gamesA,
      gamesB: state.gamesB,
      setsA: setsWon(state, "A"),
      setsB: setsWon(state, "B"),
      setLines: state.sets.map(formatSet),
      tiebreak: state.tiebreak,
      changeEnds: changeEnds && !state.winner,
      winner: state.winner,
      noAd: state.noAd,
      bestOf: state.bestOf,
      canUndo: state.history.length > 0,
      inProgress: state.history.length > 0 && !state.winner,
    };
  }

  function formatSet(set) {
    if (set.tb) {
      const loserTb = Math.min(set.tb.a, set.tb.b);
      return set.a + "–" + set.b + "(" + loserTb + ")";
    }
    return set.a + "–" + set.b;
  }

  return {
    createMatch: blankMatch,
    awardPoint: awardPoint,
    undo: undo,
    setNoAd: setNoAd,
    rename: rename,
    view: view,
    serverKeyAt: serverKeyAt,
  };
});
