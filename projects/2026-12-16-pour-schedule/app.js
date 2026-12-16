(function () {
  const ERRORS = {
    dose: "원두는 8–40g 정수입니다.",
    ratio: "비율은 12–18 정수입니다.",
    pours: "블룸 다음 붓기는 1–4번입니다.",
    bloom: "블룸은 20–60초입니다.",
  };
  const NAMES = { bloom: "블룸", finish: "끝" };
  const error = document.querySelector("#error");
  const result = document.querySelector("#result");

  function integerField(id) {
    const value = document.querySelector(id).value.trim();
    if (!/^-?\d+$/.test(value)) return Number.NaN;
    return Number(value);
  }

  function draw() {
    const plan = PourSchedule.schedule({
      doseG: integerField("#dose"),
      ratio: integerField("#ratio"),
      laterPours: integerField("#pours"),
      bloomSeconds: integerField("#bloom"),
    });
    result.replaceChildren();
    if (!plan.ok) {
      error.textContent = ERRORS[plan.error] || "값을 다시 확인해 주세요.";
      return;
    }
    error.textContent = "";
    const head = document.createElement("p");
    head.className = "total";
    head.textContent = "물 " + plan.waterG + " g · 대략 " + PourSchedule.clock(plan.totalS);
    const list = document.createElement("ol");
    list.className = "timeline";
    plan.steps.forEach((step) => {
      const item = document.createElement("li");
      const when = document.createElement("span");
      when.className = "when";
      when.textContent = PourSchedule.clock(step.at);
      const name = document.createElement("span");
      name.textContent = step.kind === "pour" ? "붓기 " + step.index : NAMES[step.kind];
      const grams = document.createElement("span");
      grams.textContent = step.kind === "finish" ? "" : step.grams + " g";
      const track = document.createElement("span");
      track.className = "track";
      const bar = document.createElement("span");
      bar.className = "bar";
      const width = step.kind === "finish" ? 0 : Math.round((step.grams / plan.waterG) * 100);
      bar.style.width = width + "%";
      track.append(bar);
      item.append(when, name, grams, track);
      list.append(item);
    });
    const note = document.createElement("p");
    note.className = "fine";
    note.textContent = "시각은 90초에 원두 1g당 4초를 더한 뒤 2:30–4:00으로 맞추고, 블룸 뒤를 같은 간격으로 나눈 값입니다.";
    result.append(head, list, note);
  }

  document.querySelector("#form").addEventListener("input", draw);
  draw();
})();
