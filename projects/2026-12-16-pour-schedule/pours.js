/* Gram splits for a hand-drip pour. Times are even slices of a rough target, not a lab recipe. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PourSchedule = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function splitInt(total, parts) {
    const base = Math.floor(total / parts);
    let extra = total % parts;
    const out = [];
    for (let i = 0; i < parts; i += 1) {
      const add = extra > 0 ? 1 : 0;
      extra -= add;
      out.push(base + add);
    }
    return out;
  }

  function targetSeconds(doseG) {
    const raw = 90 + doseG * 4;
    if (raw < 150) return 150;
    if (raw > 240) return 240;
    return raw;
  }

  function clock(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes + ":" + String(seconds).padStart(2, "0");
  }

  function schedule(input) {
    const doseG = input.doseG;
    const ratio = input.ratio;
    const laterPours = input.laterPours;
    const bloomSeconds = input.bloomSeconds;
    if (!Number.isInteger(doseG) || doseG < 8 || doseG > 40) return { ok: false, error: "dose" };
    if (!Number.isInteger(ratio) || ratio < 12 || ratio > 18) return { ok: false, error: "ratio" };
    if (!Number.isInteger(laterPours) || laterPours < 1 || laterPours > 4) return { ok: false, error: "pours" };
    if (!Number.isInteger(bloomSeconds) || bloomSeconds < 20 || bloomSeconds > 60) {
      return { ok: false, error: "bloom" };
    }
    const waterG = doseG * ratio;
    const bloomG = doseG * 2;
    const pourGrams = splitInt(waterG - bloomG, laterPours);
    const totalS = targetSeconds(doseG);
    const gaps = splitInt(totalS - bloomSeconds, laterPours);
    const steps = [{ kind: "bloom", grams: bloomG, at: 0 }];
    let at = bloomSeconds;
    for (let i = 0; i < laterPours; i += 1) {
      steps.push({ kind: "pour", grams: pourGrams[i], at: at, index: i + 1 });
      at += gaps[i];
    }
    steps.push({ kind: "finish", grams: 0, at: totalS });
    return { ok: true, doseG: doseG, ratio: ratio, waterG: waterG, bloomG: bloomG, totalS: totalS, steps: steps };
  }

  return { schedule: schedule, clock: clock, splitInt: splitInt, targetSeconds: targetSeconds };
});
