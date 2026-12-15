(function () {
  const KEY = "cupping-card-v1";
  const $ = (id) => document.getElementById(id);
  const scores = {};
  const tags = new Set();
  let cards = [];
  CuppingCard.AXES.forEach((axis) => { scores[axis.id] = 6; });

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "null");
      if (data && data.v === 1 && Array.isArray(data.cards)) cards = data.cards;
    } catch (err) { /* ignore */ }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, cards: cards }));
    } catch (err) {
      $("avg").textContent = "저장 실패";
    }
  }

  function draw() {
    const svg = $("chart");
    svg.replaceChildren();
    const cx = 160;
    const cy = 160;
    const radius = 100;
    const ns = "http://www.w3.org/2000/svg";
    function add(tag, attrs) {
      const node = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach((key) => node.setAttribute(key, attrs[key]));
      svg.append(node);
      return node;
    }
    [0.5, 1].forEach((scale) => {
      const ring = CuppingCard.polygon(
        CuppingCard.AXES.reduce((acc, axis) => { acc[axis.id] = 10 * scale; return acc; }, {}),
        cx, cy, radius
      );
      add("polygon", { points: CuppingCard.pointsAttr(ring), fill: "none", stroke: "#e2d5c3", "stroke-width": "1" });
    });
    CuppingCard.AXES.forEach((axis, index) => {
      const end = CuppingCard.radarPoint(index, CuppingCard.AXES.length, 10, cx, cy, radius);
      add("line", { x1: cx, y1: cy, x2: end[0], y2: end[1], stroke: "#e2d5c3" });
      const labelAt = CuppingCard.radarPoint(index, CuppingCard.AXES.length, 10, cx, cy, radius + 28);
      const text = add("text", {
        x: labelAt[0], y: labelAt[1], "text-anchor": "middle", "dominant-baseline": "middle",
        fill: "#2a2118", "font-size": "12",
      });
      text.textContent = axis.ko;
    });
    const shape = CuppingCard.polygon(scores, cx, cy, radius);
    add("polygon", {
      points: CuppingCard.pointsAttr(shape),
      fill: "rgba(122, 75, 42, 0.25)",
      stroke: "#7a4b2a",
      "stroke-width": "2",
    });
    $("avg").textContent = String(CuppingCard.average(scores));
  }

  function renderSaved() {
    const list = $("saved");
    list.replaceChildren();
    if (!cards.length) {
      const li = document.createElement("li");
      li.textContent = "아직 없습니다. · None yet.";
      list.append(li);
      return;
    }
    cards.forEach((card) => {
      const li = document.createElement("li");
      const text = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = card.name;
      const meta = document.createElement("div");
      meta.textContent = (card.origin || "산지 없음") + " · " + card.average;
      text.append(title, meta);
      const open = document.createElement("button");
      open.type = "button";
      open.textContent = "열기";
      open.addEventListener("click", () => loadCard(card));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "삭제";
      remove.addEventListener("click", () => {
        cards = cards.filter((item) => item.id !== card.id);
        save();
        renderSaved();
      });
      const actions = document.createElement("div");
      actions.append(open, remove);
      li.append(text, actions);
      list.append(li);
    });
  }

  function loadCard(card) {
    $("coffee").value = card.name;
    $("roaster").value = card.roaster || "";
    $("origin").value = card.origin || "";
    $("note").value = card.note || "";
    tags.clear();
    (card.tags || []).forEach((id) => tags.add(id));
    CuppingCard.AXES.forEach((axis) => {
      scores[axis.id] = CuppingCard.clampScore(card.scores[axis.id]);
      const input = document.getElementById("score-" + axis.id);
      if (input) input.value = String(scores[axis.id]);
    });
    document.querySelectorAll("#tags button").forEach((button) => {
      button.setAttribute("aria-pressed", String(tags.has(button.dataset.tag)));
    });
    draw();
  }

  const sliders = $("sliders");
  CuppingCard.AXES.forEach((axis) => {
    const row = document.createElement("div");
    row.className = "slider-row";
    const name = document.createElement("span");
    name.textContent = axis.ko + " · " + axis.en;
    const input = document.createElement("input");
    input.type = "range";
    input.min = "0";
    input.max = "10";
    input.value = "6";
    input.id = "score-" + axis.id;
    const value = document.createElement("span");
    value.textContent = "6";
    input.addEventListener("input", () => {
      scores[axis.id] = CuppingCard.clampScore(input.value);
      value.textContent = String(scores[axis.id]);
      draw();
    });
    row.append(name, input, value);
    sliders.append(row);
  });

  const tagBox = $("tags");
  CuppingCard.TAGS.forEach((tag) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.tag = tag.id;
    button.textContent = tag.ko + " " + tag.en;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      if (tags.has(tag.id)) tags.delete(tag.id);
      else tags.add(tag.id);
      button.setAttribute("aria-pressed", String(tags.has(tag.id)));
    });
    tagBox.append(button);
  });

  $("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("coffee").value.trim();
    if (!name) return;
    cards.unshift({
      id: Date.now(),
      name: name,
      roaster: $("roaster").value.trim(),
      origin: $("origin").value.trim(),
      scores: Object.assign({}, scores),
      tags: Array.from(tags),
      note: $("note").value.trim(),
      average: CuppingCard.average(scores),
    });
    save();
    renderSaved();
  });

  $("export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(cards, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cupping-cards.json";
    link.click();
    URL.revokeObjectURL(url);
  });

  load();
  draw();
  renderSaved();
})();
