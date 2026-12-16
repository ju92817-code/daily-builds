/* Court booking slices: warmup, play, and a last-game warning. Not a scoreboard. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CourtClock = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function buildPlan(input) {
    const startMin = input.startMin;
    const bookingMin = input.bookingMin;
    const warmupMin = input.warmupMin;
    const warnMin = input.warnMin;
    if (!Number.isInteger(startMin) || startMin < 0 || startMin > 1439) return { ok: false, error: "start" };
    if (!Number.isInteger(bookingMin) || bookingMin < 30 || bookingMin > 180) return { ok: false, error: "booking" };
    if (!Number.isInteger(warmupMin) || warmupMin < 0 || warmupMin > 40) return { ok: false, error: "warmup" };
    if (!Number.isInteger(warnMin) || warnMin < 5 || warnMin > 30) return { ok: false, error: "warn" };
    if (warmupMin + warnMin >= bookingMin) return { ok: false, error: "fit" };
    const endMin = startMin + bookingMin;
    return {
      ok: true,
      startMin: startMin,
      endMin: endMin,
      playStartMin: startMin + warmupMin,
      warnAtMin: endMin - warnMin,
      bookingMin: bookingMin,
      warmupMin: warmupMin,
      warnMin: warnMin,
    };
  }

  function resolveNow(plan, clockMin) {
    if (!Number.isInteger(clockMin) || clockMin < 0 || clockMin > 1439) return { ok: false, error: "clock" };
    const spill = plan.endMin - 1440;
    const nowMin = spill > 0 && clockMin <= spill ? clockMin + 1440 : clockMin;
    return { ok: true, nowMin: nowMin };
  }

  function phaseAt(plan, nowMin) {
    let phase = "before";
    if (nowMin >= plan.endMin) phase = "done";
    else if (nowMin >= plan.warnAtMin) phase = "warning";
    else if (nowMin >= plan.playStartMin) phase = "play";
    else if (nowMin >= plan.startMin) phase = "warmup";
    return { phase: phase, untilEnd: Math.max(0, plan.endMin - nowMin) };
  }

  function formatMin(min) {
    const day = Math.floor(min / 1440);
    const clock = ((min % 1440) + 1440) % 1440;
    const text = String(Math.floor(clock / 60)).padStart(2, "0") + ":" + String(clock % 60).padStart(2, "0");
    if (day > 0) return text + " +" + day;
    return text;
  }

  function parseHHMM(text) {
    const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(text || "");
    if (!match) return { ok: false, error: "start" };
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    const second = match[3] === undefined ? 0 : Number(match[3]);
    if (hour > 23 || minute > 59 || second > 59) return { ok: false, error: "start" };
    return { ok: true, startMin: hour * 60 + minute };
  }

  return {
    buildPlan: buildPlan,
    resolveNow: resolveNow,
    phaseAt: phaseAt,
    formatMin: formatMin,
    parseHHMM: parseHHMM,
  };
});
