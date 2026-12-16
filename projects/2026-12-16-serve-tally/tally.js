/* Practice serve counts for two players. Not a match score. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ServeTally = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const KINDS = {
    "first-in": { from: "first", field: "firstIn", next: "first" },
    "first-miss": { from: "first", field: "firstMiss", next: "second" },
    "second-in": { from: "second", field: "secondIn", next: "first" },
    "double-fault": { from: "second", field: "doubleFault", next: "first" },
  };

  function clone(session) {
    return JSON.parse(JSON.stringify(session));
  }

  function cleanName(name) {
    if (typeof name !== "string") return { ok: false };
    const trimmed = name.trim().replace(/\s+/g, " ");
    if (trimmed.length < 1 || trimmed.length > 16) return { ok: false };
    return { ok: true, name: trimmed };
  }

  function blank(name) {
    return {
      name: name,
      phase: "first",
      firstIn: 0,
      firstMiss: 0,
      secondIn: 0,
      doubleFault: 0,
      log: [],
    };
  }

  function fresh(nameA, nameB) {
    const a = cleanName(nameA);
    const b = cleanName(nameB);
    if (!a.ok || !b.ok || a.name === b.name) return { ok: false, error: "name" };
    return { ok: true, session: { players: [blank(a.name), blank(b.name)] } };
  }

  function rate(hits, attempts) {
    if (attempts === 0) return null;
    return { hits: hits, attempts: attempts, pct: Math.round((100 * hits) / attempts) };
  }

  function stats(player) {
    return {
      first: rate(player.firstIn, player.firstIn + player.firstMiss),
      second: rate(player.secondIn, player.secondIn + player.doubleFault),
    };
  }

  function apply(session, index, kind) {
    const spec = KINDS[kind];
    if (!spec || (index !== 0 && index !== 1)) return { ok: false, error: "input", session: session };
    if (session.players[index].phase !== spec.from) return { ok: false, error: "phase", session: session };
    const next = clone(session);
    const player = next.players[index];
    player.log.push({ kind: kind, field: spec.field, prevPhase: player.phase });
    player[spec.field] += 1;
    player.phase = spec.next;
    return { ok: true, session: next };
  }

  function undo(session, index) {
    if (index !== 0 && index !== 1) return { ok: false, error: "input", session: session };
    if (!session.players[index].log.length) return { ok: false, error: "empty", session: session };
    const next = clone(session);
    const player = next.players[index];
    const last = player.log.pop();
    player[last.field] -= 1;
    player.phase = last.prevPhase;
    return { ok: true, session: next };
  }

  function rename(session, index, name) {
    const cleaned = cleanName(name);
    if (index !== 0 && index !== 1) return { ok: false, error: "input", session: session };
    if (!cleaned.ok) return { ok: false, error: "name", session: session };
    const other = session.players[index === 0 ? 1 : 0].name;
    if (cleaned.name === other) return { ok: false, error: "name", session: session };
    const next = clone(session);
    next.players[index].name = cleaned.name;
    return { ok: true, session: next };
  }

  return { fresh: fresh, apply: apply, undo: undo, rename: rename, stats: stats, cleanName: cleanName };
});
