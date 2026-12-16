(function () {
  const ERRORS = {
    start: "시작 시각은 00:00–23:59입니다.",
    booking: "예약은 30–180분입니다.",
    warmup: "워밍업은 0–40분입니다.",
    warn: "끝 알림은 5–30분입니다.",
    fit: "워밍업과 끝 알림을 더한 값이 예약보다 짧아야 합니다.",
    clock: "지금 시각을 읽지 못했습니다.",
  };
  const PHASES = {
    before: "시작 전",
    warmup: "워밍업",
    play: "연습",
    warning: "마지막 경기",
    done: "끝남",
  };
  const error = document.querySelector("#error");
  const result = document.querySelector("#result");

  function integerField(id) {
    const value = document.querySelector(id).value.trim();
    if (!/^-?\d+$/.test(value)) return Number.NaN;
    return Number(value);
  }

  function draw() {
    const parsed = CourtClock.parseHHMM(document.querySelector("#start").value);
    const plan = parsed.ok
      ? CourtClock.buildPlan({
          startMin: parsed.startMin,
          bookingMin: integerField("#booking"),
          warmupMin: integerField("#warmup"),
          warnMin: integerField("#warn"),
        })
      : parsed;
    result.replaceChildren();
    if (!plan.ok) {
      error.textContent = ERRORS[plan.error] || "값을 다시 확인해 주세요.";
      return;
    }
    error.textContent = "";
    const phase = document.createElement("p");
    phase.className = "phase";
    if (document.querySelector("#live").checked) {
      const now = new Date();
      const clockMin = now.getHours() * 60 + now.getMinutes();
      const resolved = CourtClock.resolveNow(plan, clockMin);
      const at = CourtClock.phaseAt(plan, resolved.nowMin);
      phase.textContent = PHASES[at.phase] + " · 끝까지 " + at.untilEnd + "분";
    } else {
      phase.textContent = "시각만 표시";
    }
    const times = document.createElement("p");
    times.className = "times";
    times.textContent = "시작 " + CourtClock.formatMin(plan.startMin)
      + " · 연습 " + CourtClock.formatMin(plan.playStartMin)
      + " · 알림 " + CourtClock.formatMin(plan.warnAtMin)
      + " · 끝 " + CourtClock.formatMin(plan.endMin);
    const bar = document.createElement("div");
    bar.className = "bar";
    [["warmup", plan.warmupMin], ["play", plan.bookingMin - plan.warmupMin - plan.warnMin], ["warning", plan.warnMin]].forEach((part) => {
      const slice = document.createElement("span");
      slice.className = part[0];
      slice.style.width = (part[1] / plan.bookingMin) * 100 + "%";
      bar.append(slice);
    });
    const legend = document.createElement("p");
    legend.className = "legend";
    legend.textContent = "연한 주황 워밍업 · 진한 주황 연습 · 갈색 마지막 구간";
    result.append(phase, times, bar, legend);
  }

  document.querySelector("#form").addEventListener("input", draw);
  document.querySelector("#live").addEventListener("change", draw);
  draw();
  window.setInterval(draw, 15000);
})();
