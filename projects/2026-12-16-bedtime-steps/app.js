(function () {
  const KEY = "daily-builds-bedtime-steps-2026-12-16";
  const ERRORS = {
    count: "순서는 3–8개입니다.",
    label: "이름은 1–24자입니다.",
    minutes: "분은 1–20 정수입니다.",
    id: "순서를 찾지 못했습니다.",
  };
  const list = document.querySelector("#list");
  const summary = document.querySelector("#summary");
  const error = document.querySelector("#error");
  let saved = load();
  let steps = saved.steps;
  let doneIds = saved.doneIds;

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "null");
      const view = data && BedtimeSteps.view(data.steps, data.doneIds);
      if (view && view.ok) {
        return {
          steps: view.rows.map((row) => ({ id: row.id, label: row.label, minutes: row.minutes })),
          doneIds: view.doneIds,
        };
      }
    } catch (err) {
      /* ignore broken storage */
    }
    return { steps: BedtimeSteps.defaults(), doneIds: [] };
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ steps: steps, doneIds: doneIds }));
    } catch (err) {
      /* private mode */
    }
  }

  function apply(nextSteps, nextDone) {
    const view = BedtimeSteps.view(nextSteps, nextDone || doneIds);
    if (!view.ok) {
      error.textContent = ERRORS[view.error] || "저장하지 않았습니다.";
      return null;
    }
    steps = view.rows.map((row) => ({ id: row.id, label: row.label, minutes: row.minutes }));
    doneIds = view.doneIds;
    error.textContent = "";
    save();
    paint(view);
    return view;
  }

  function paint(view) {
    const shown = view || BedtimeSteps.view(steps, doneIds);
    summary.textContent = shown.complete
      ? "남은 분 0 · 전부 체크함 · 합계 " + shown.total + "분"
      : "다음 " + shown.next.label + " · 남은 " + shown.leftMinutes + "분 · 합계 " + shown.total + "분";
    list.replaceChildren();
    shown.rows.forEach((row, index) => {
      const item = document.createElement("li");
      if (row.done) item.className = "done";
      const check = document.createElement("button");
      check.type = "button";
      check.className = "check";
      check.textContent = row.done ? "됨" : "하기";
      check.addEventListener("click", () => {
        const next = row.done ? doneIds.filter((id) => id !== row.id) : doneIds.concat([row.id]);
        apply(steps, next);
      });
      const label = document.createElement("input");
      label.type = "text";
      label.value = row.label;
      label.maxLength = 24;
      label.autocomplete = "off";
      label.setAttribute("aria-label", "이름");
      label.addEventListener("change", () => {
        const copy = steps.map((step) => (step.id === row.id ? { id: step.id, label: label.value, minutes: step.minutes } : step));
        if (!apply(copy, doneIds)) label.value = row.label;
      });
      const minutes = document.createElement("input");
      minutes.type = "number";
      minutes.min = "1";
      minutes.max = "20";
      minutes.step = "1";
      minutes.value = String(row.minutes);
      minutes.setAttribute("aria-label", "분");
      minutes.addEventListener("change", () => {
        const value = Number(minutes.value);
        const copy = steps.map((step) => (step.id === row.id ? { id: step.id, label: step.label, minutes: value } : step));
        if (!apply(copy, doneIds)) minutes.value = String(row.minutes);
      });
      const up = document.createElement("button");
      up.type = "button";
      up.textContent = "위";
      up.disabled = index === 0;
      up.addEventListener("click", () => {
        const moved = BedtimeSteps.move(steps, row.id, -1);
        if (moved.ok) apply(moved.steps, doneIds);
      });
      const down = document.createElement("button");
      down.type = "button";
      down.textContent = "아래";
      down.disabled = index === shown.rows.length - 1;
      down.addEventListener("click", () => {
        const moved = BedtimeSteps.move(steps, row.id, 1);
        if (moved.ok) apply(moved.steps, doneIds);
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "빼기";
      remove.disabled = shown.rows.length <= 3;
      remove.addEventListener("click", () => {
        const removed = BedtimeSteps.removeStep(steps, row.id);
        if (removed.ok) apply(removed.steps, doneIds.filter((id) => id !== row.id));
      });
      item.append(check, label, minutes, up, down, remove);
      list.append(item);
    });
    document.querySelector("#add").disabled = steps.length >= 8;
  }

  document.querySelector("#add-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const added = BedtimeSteps.addStep(
      steps,
      document.querySelector("#new-label").value,
      Number(document.querySelector("#new-minutes").value)
    );
    if (!added.ok) {
      error.textContent = ERRORS[added.error] || "더하지 않았습니다.";
      return;
    }
    document.querySelector("#new-label").value = "";
    apply(added.steps, doneIds);
  });

  paint();
})();
