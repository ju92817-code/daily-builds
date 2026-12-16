(function () {
  const KEY = "daily-builds-serve-tally-2026-12-16";
  const ACTIONS = [
    ["first-in", "1차 인"],
    ["first-miss", "1차 아웃"],
    ["second-in", "2차 인"],
    ["double-fault", "더블폴트"],
  ];
  const error = document.querySelector("#error");
  const courts = document.querySelector("#courts");
  let session = load();

  function valid(data) {
    if (!data || !Array.isArray(data.players) || data.players.length !== 2) return false;
    const names = [];
    for (const player of data.players) {
      if (!player || (player.phase !== "first" && player.phase !== "second")) return false;
      const cleaned = ServeTally.cleanName(player.name);
      if (!cleaned.ok) return false;
      names.push(cleaned.name);
      const counts = ["firstIn", "firstMiss", "secondIn", "doubleFault"];
      for (const key of counts) {
        if (!Number.isInteger(player[key]) || player[key] < 0) return false;
      }
      if (!Array.isArray(player.log)) return false;
    }
    return names[0] !== names[1];
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (valid(saved)) return saved;
    } catch (err) {
      /* ignore broken storage */
    }
    return ServeTally.fresh("왼", "오른").session;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(session));
    } catch (err) {
      /* private mode */
    }
  }

  function rateText(rate) {
    if (!rate) return "—";
    return rate.pct + "% (" + rate.hits + "/" + rate.attempts + ")";
  }

  function paint() {
    courts.replaceChildren();
    session.players.forEach((player, index) => {
      const card = document.createElement("section");
      card.className = "player";
      const name = document.createElement("input");
      name.value = player.name;
      name.maxLength = 16;
      name.autocomplete = "off";
      name.setAttribute("aria-label", "이름");
      name.addEventListener("change", () => {
        const step = ServeTally.rename(session, index, name.value);
        if (!step.ok) {
          error.textContent = "이름은 1–16자이고, 둘은 달라야 합니다.";
          name.value = player.name;
          return;
        }
        error.textContent = "";
        session = step.session;
        save();
        paint();
      });
      const phase = document.createElement("p");
      phase.className = "phase";
      phase.textContent = player.phase === "first" ? "지금: 1차 서브" : "지금: 2차 서브";
      const rates = document.createElement("div");
      rates.className = "rates";
      const stats = ServeTally.stats(player);
      [["1차", stats.first], ["2차", stats.second]].forEach((pair) => {
        const block = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = rateText(pair[1]);
        block.append(pair[0], document.createElement("br"), strong);
        rates.append(block);
      });
      const counts = document.createElement("p");
      counts.textContent = "인 " + player.firstIn + " · 아웃 " + player.firstMiss + " · 2차 인 " + player.secondIn + " · 더블폴트 " + player.doubleFault;
      const pad = document.createElement("div");
      pad.className = "pad";
      ACTIONS.forEach((action) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = action[1];
        const needs = action[0].startsWith("second") || action[0] === "double-fault" ? "second" : "first";
        button.disabled = player.phase !== needs;
        button.addEventListener("click", () => {
          const step = ServeTally.apply(session, index, action[0]);
          if (!step.ok) return;
          error.textContent = "";
          session = step.session;
          save();
          paint();
        });
        pad.append(button);
      });
      const undo = document.createElement("button");
      undo.type = "button";
      undo.className = "ghost";
      undo.textContent = "이 사람 취소";
      undo.disabled = player.log.length === 0;
      undo.addEventListener("click", () => {
        const step = ServeTally.undo(session, index);
        if (!step.ok) return;
        session = step.session;
        save();
        paint();
      });
      card.append(name, phase, rates, counts, pad, undo);
      courts.append(card);
    });
  }

  document.querySelector("#reset").addEventListener("click", () => {
    if (!window.confirm("두 사람의 집계를 지울까요?")) return;
    session = ServeTally.fresh(session.players[0].name, session.players[1].name).session;
    error.textContent = "";
    save();
    paint();
  });

  paint();
})();
