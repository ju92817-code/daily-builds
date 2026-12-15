/* Day log for a rough wake window. Not a medical model.
   A day starts with wake. Nap start follows wake or a finished nap.
   Nap end closes the open nap. After that the baby counts as awake again. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NapRhythm = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function last(events) {
    return events.length ? events[events.length - 1] : null;
  }

  function canAdd(events, type) {
    const prev = last(events);
    if (type === "wake") return !prev;
    if (type === "nap-start") return Boolean(prev) && (prev.type === "wake" || prev.type === "nap-end");
    if (type === "nap-end") return Boolean(prev) && prev.type === "nap-start";
    return false;
  }

  function addEvent(events, type, at) {
    if (!canAdd(events, type)) return { ok: false, events: events };
    const id = events.reduce((max, event) => Math.max(max, event.id), 0) + 1;
    return { ok: true, events: events.concat([{ id: id, type: type, at: at }]) };
  }

  function undoEvent(events) {
    return events.slice(0, -1);
  }

  function elapsedMs(events, now) {
    const prev = last(events);
    if (!prev) return 0;
    return Math.max(0, now - prev.at);
  }

  function status(events, now, windowMin) {
    const prev = last(events);
    const ms = elapsedMs(events, now);
    const minutes = Math.floor(ms / 60000);
    if (!prev) return { phase: "empty", minutes: 0, ms: 0, over: false };
    if (prev.type === "nap-start") return { phase: "napping", minutes: minutes, ms: ms, over: false };
    return { phase: "awake", minutes: minutes, ms: ms, over: minutes > windowMin, windowMin: windowMin };
  }

  function completedNaps(events) {
    const naps = [];
    let start = null;
    events.forEach((event) => {
      if (event.type === "nap-start") start = event;
      if (event.type === "nap-end" && start) {
        naps.push({
          start: start.at,
          end: event.at,
          minutes: Math.round((event.at - start.at) / 60000),
        });
        start = null;
      }
    });
    return naps;
  }

  return {
    canAdd: canAdd,
    addEvent: addEvent,
    undoEvent: undoEvent,
    status: status,
    completedNaps: completedNaps,
  };
});
