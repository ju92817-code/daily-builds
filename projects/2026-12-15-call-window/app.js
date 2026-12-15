(function () {
  const KEY = "call-window-v1";
  const $ = (id) => document.getElementById(id);
  let homeId = "seoul";
  let awayId = "london";
  let startHour = 8;
  let endHour = 21;

  function fillSelect(select, selected) {
    select.replaceChildren();
    CallClock.CITIES.forEach((city) => {
      const option = document.createElement("option");
      option.value = city.id;
      const sign = city.offset >= 0 ? "+" : "";
      const hours = city.offset / 60;
      option.textContent = city.ko + " · " + city.en + " (UTC" + sign + hours + ")";
      select.append(option);
    });
    select.value = selected;
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!data || data.v !== 1) return;
      if (CallClock.findCity(data.homeId).id === data.homeId) homeId = data.homeId;
      if (CallClock.findCity(data.awayId).id === data.awayId) awayId = data.awayId;
      if (Number.isFinite(data.startHour)) startHour = data.startHour;
      if (Number.isFinite(data.endHour)) endHour = data.endHour;
    } catch (err) { /* ignore */ }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        v: 1, homeId: homeId, awayId: awayId, startHour: startHour, endHour: endHour,
      }));
    } catch (err) { /* the clocks still run */ }
  }

  function render() {
    const home = CallClock.findCity(homeId);
    const away = CallClock.findCity(awayId);
    const now = Date.now();
    $("home-name").textContent = home.ko + " · " + home.en;
    $("away-name").textContent = away.ko + " · " + away.en;
    $("home-clock").textContent = CallClock.formatClock(CallClock.wallClock(now, home.offset));
    $("away-clock").textContent = CallClock.formatClock(CallClock.wallClock(now, away.offset));
    const error = $("error");
    const list = $("ranges");
    const bar = $("bar");
    list.replaceChildren();
    bar.replaceChildren();
    if (!(startHour < endHour)) {
      error.textContent = "끝 시각은 시작보다 커야 합니다. 자정을 넘는 구간은 나누지 않습니다.";
      return;
    }
    error.textContent = "";
    const ranges = CallClock.overlapRanges(home.offset, away.offset, startHour * 60, endHour * 60);
    if (!ranges.length) {
      const li = document.createElement("li");
      li.textContent = "겹치는 시간이 없습니다. · No overlap in that window.";
      list.append(li);
    }
    ranges.forEach((range) => {
      const li = document.createElement("li");
      li.textContent = home.ko + " " + CallClock.formatMinute(range.homeStart) + "–" + CallClock.formatMinute(range.homeEnd)
        + " · " + away.ko + " " + CallClock.formatMinute(range.awayStart) + "–" + CallClock.formatMinute(range.awayEnd)
        + " (" + range.minutes + "분)";
      list.append(li);
    });
    for (let hour = 0; hour < 24; hour += 1) {
      const cell = document.createElement("i");
      const hit = ranges.some((range) => range.homeStart < (hour + 1) * 60 && range.homeEnd > hour * 60);
      if (hit) cell.className = "on";
      cell.title = String(hour);
      bar.append(cell);
    }
  }

  load();
  fillSelect($("home"), homeId);
  fillSelect($("away"), awayId);
  $("start-hour").value = String(startHour);
  $("end-hour").value = String(endHour);
  $("home").addEventListener("change", () => { homeId = $("home").value; save(); render(); });
  $("away").addEventListener("change", () => { awayId = $("away").value; save(); render(); });
  function readHours() {
    startHour = Math.max(0, Math.min(23, Number($("start-hour").value)));
    endHour = Math.max(1, Math.min(24, Number($("end-hour").value)));
    $("start-hour").value = String(startHour);
    $("end-hour").value = String(endHour);
    save();
    render();
  }
  $("start-hour").addEventListener("change", readHours);
  $("end-hour").addEventListener("change", readHours);
  render();
  setInterval(render, 1000);
})();
