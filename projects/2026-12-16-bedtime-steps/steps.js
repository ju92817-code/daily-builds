/* Evening checklist minutes. Not a sleep schedule. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.BedtimeSteps = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function cleanLabel(label) {
    if (typeof label !== "string") return "";
    return label.trim().replace(/\s+/g, " ");
  }

  function checkSteps(steps) {
    if (!Array.isArray(steps) || steps.length < 3 || steps.length > 8) return "count";
    const ids = [];
    for (const step of steps) {
      if (!step || !Number.isInteger(step.id) || step.id < 1 || ids.includes(step.id)) return "id";
      ids.push(step.id);
      const label = cleanLabel(step.label);
      if (label.length < 1 || label.length > 24) return "label";
      if (!Number.isInteger(step.minutes) || step.minutes < 1 || step.minutes > 20) return "minutes";
    }
    return "";
  }

  function defaults() {
    return [
      { id: 1, label: "목욕", minutes: 10 },
      { id: 2, label: "잠옷", minutes: 5 },
      { id: 3, label: "그림책", minutes: 8 },
      { id: 4, label: "불 끄기", minutes: 2 },
      { id: 5, label: "노래", minutes: 3 },
    ];
  }

  function view(steps, doneIds) {
    const problem = checkSteps(steps);
    if (problem) return { ok: false, error: problem };
    const known = new Set(steps.map((step) => step.id));
    const unique = [];
    (Array.isArray(doneIds) ? doneIds : []).forEach((id) => {
      if (known.has(id) && !unique.includes(id)) unique.push(id);
    });
    let total = 0;
    let doneMinutes = 0;
    let next = null;
    const rows = steps.map((step) => {
      const label = cleanLabel(step.label);
      total += step.minutes;
      const isDone = unique.includes(step.id);
      if (isDone) doneMinutes += step.minutes;
      else if (!next) next = { id: step.id, label: label, minutes: step.minutes };
      return { id: step.id, label: label, minutes: step.minutes, done: isDone };
    });
    return {
      ok: true,
      rows: rows,
      total: total,
      doneMinutes: doneMinutes,
      leftMinutes: total - doneMinutes,
      next: next,
      complete: next === null,
      doneIds: unique,
    };
  }

  function move(steps, id, dir) {
    const problem = checkSteps(steps);
    if (problem) return { ok: false, error: problem, steps: steps };
    if (dir !== -1 && dir !== 1) return { ok: false, error: "dir", steps: steps };
    const index = steps.findIndex((step) => step.id === id);
    const target = index + dir;
    if (index < 0 || target < 0 || target >= steps.length) return { ok: false, error: "edge", steps: steps };
    const copy = steps.slice();
    const held = copy[index];
    copy[index] = copy[target];
    copy[target] = held;
    return { ok: true, steps: copy };
  }

  function addStep(steps, label, minutes) {
    if (!Array.isArray(steps) || steps.length >= 8) return { ok: false, error: "count", steps: steps };
    const id = steps.reduce((max, step) => Math.max(max, step.id), 0) + 1;
    const next = steps.concat([{ id: id, label: label, minutes: minutes }]);
    const problem = checkSteps(next);
    if (problem) return { ok: false, error: problem, steps: steps };
    return { ok: true, steps: next };
  }

  function removeStep(steps, id) {
    if (!Array.isArray(steps) || steps.length <= 3) return { ok: false, error: "count", steps: steps };
    const next = steps.filter((step) => step.id !== id);
    if (next.length === steps.length) return { ok: false, error: "id", steps: steps };
    return { ok: true, steps: next };
  }

  return {
    defaults: defaults,
    view: view,
    move: move,
    addStep: addStep,
    removeStep: removeStep,
    cleanLabel: cleanLabel,
  };
});
