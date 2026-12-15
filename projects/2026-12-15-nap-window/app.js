(function () {
  const KEY = "nap-window-v1";
  let events = [];
  let windowMin = 210;

  const $ = (id) => document.getElementById(id);

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!data || data.v !== 1 || !Array.isArray(data.events)) return;
      events = data.events.filter((event) => event && typeof event.at === "number" && event.type);
      if (Number.isFinite(data.windowMin)) windowMin = Math.max(60, Math.min(360, data.windowMin));
    } catch (err) { /* ignore broken storage */ }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, events: events, windowMin: windowMin }));
    } catch (err) {
      $("phase").textContent = "이 브라우저에 저장하지 못했습니다.";
    }
  }

  function formatMs(ms) {
    const total = Math.floor(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  function label(type) {
    if (type === "wake") return "기상 · Wake";
    if (type === "nap-start") return "낮잠 시작 · Nap start";
    return "낮잠 끝 · Nap end";
  }

  function render() {
    const now = Date.now();
    const state = NapRhythm.status(events, now, windowMin);
    const clock = $("clock");
    clock.textContent = formatMs(state.ms || 0);
    clock.classList.toggle("over", Boolean(state.over));
    if (state.phase === "empty") $("phase").textContent = "아직 기록이 없습니다 · No events yet";
    else if (state.phase === "napping") $("phase").textContent = "낮잠 중 · Napping";
    else if (state.over) $("phase").textContent = "설정한 창을 넘겼습니다 · Past the window you set";
    else $("phase").textContent = "깨어 있는 중 · Awake, inside the window";
    $("btn-wake").disabled = !NapRhythm.canAdd(events, "wake");
    $("btn-nap").disabled = !NapRhythm.canAdd(events, "nap-start");
    $("btn-end").disabled = !NapRhythm.canAdd(events, "nap-end");
    $("btn-undo").disabled = events.length === 0;
    const log = $("log");
    log.replaceChildren();
    events.forEach((event) => {
      const li = document.createElement("li");
      const when = new Date(event.at);
      li.textContent = label(event.type) + " · " + when.toLocaleString();
      log.append(li);
    });
    const naps = NapRhythm.completedNaps(events);
    const napMinutes = naps.reduce((sum, nap) => sum + nap.minutes, 0);
    $("nap-summary").textContent = naps.length
      ? "끝난 낮잠 " + naps.length + "번, 합계 " + napMinutes + "분 · " + naps.length + " finished naps, " + napMinutes + " min"
      : "";
  }

  function push(type) {
    const step = NapRhythm.addEvent(events, type, Date.now());
    if (!step.ok) return;
    events = step.events;
    save();
    render();
  }

  load();
  $("window-min").value = String(windowMin);
  $("btn-wake").addEventListener("click", () => push("wake"));
  $("btn-nap").addEventListener("click", () => push("nap-start"));
  $("btn-end").addEventListener("click", () => push("nap-end"));
  $("btn-undo").addEventListener("click", () => {
    events = NapRhythm.undoEvent(events);
    save();
    render();
  });
  $("btn-clear").addEventListener("click", () => {
    if (!events.length) return;
    if (!window.confirm("오늘 기록을 지울까요?")) return;
    events = [];
    save();
    render();
  });
  $("window-min").addEventListener("change", () => {
    const next = Number($("window-min").value);
    if (!Number.isFinite(next)) return;
    windowMin = Math.max(60, Math.min(360, Math.round(next)));
    $("window-min").value = String(windowMin);
    save();
    render();
  });
  $("btn-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ windowMin: windowMin, events: events }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nap-window.json";
    link.click();
    URL.revokeObjectURL(url);
  });
  render();
  setInterval(render, 1000);
})();
