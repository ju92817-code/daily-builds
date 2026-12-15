(function () {
  const STORAGE_KEY = "tennis-doubles-scoreboard-v1";
  const DEFAULTS = { A1: "선수 A1", A2: "선수 A2", B1: "선수 B1", B2: "선수 B2" };
  const SLOTS = ["A1", "A2", "B1", "B2"];

  const $ = (id) => document.getElementById(id);

  let match = TennisScore.createMatch({ names: DEFAULTS, bestOf: 3, firstServer: "A1" });
  let rotationNames = ["", "", "", ""];
  let schedule = null;
  let rotationError = "";
  let tab = "score";

  function slotName(slot) {
    const value = $( "name-" + slot.toLowerCase() ).value.trim();
    return value || DEFAULTS[slot];
  }

  function namesFromForm() {
    return { A1: slotName("A1"), A2: slotName("A2"), B1: slotName("B1"), B2: slotName("B2") };
  }

  function locked() {
    return match.history.length > 0;
  }

  function rebuild() {
    match = TennisScore.createMatch({
      names: namesFromForm(),
      bestOf: Number($("best-of").value) === 1 ? 1 : 3,
      firstServer: $("first-server").value,
      noAd: $("no-ad").checked,
    });
  }

  function fillFormFromMatch() {
    SLOTS.forEach((slot) => {
      $("name-" + slot.toLowerCase()).value = match.names[slot];
    });
    $("best-of").value = String(match.bestOf);
    $("no-ad").checked = Boolean(match.noAd);
    fillServerOptions();
    $("first-server").value = match.rotation[0];
  }

  function fillServerOptions() {
    const select = $("first-server");
    const current = select.value || match.rotation[0];
    select.replaceChildren();
    const labels = { A1: "A 선수 1", A2: "A 선수 2", B1: "B 선수 1", B2: "B 선수 2" };
    SLOTS.forEach((slot) => {
      const option = document.createElement("option");
      option.value = slot;
      option.textContent = labels[slot] + " · " + slotName(slot);
      select.append(option);
    });
    if (SLOTS.indexOf(current) !== -1) select.value = current;
  }

  function renderBoard() {
    const view = TennisScore.view(match);
    $("players-a").textContent = view.names.A1 + " · " + view.names.A2;
    $("players-b").textContent = view.names.B1 + " · " + view.names.B2;
    $("point-names-a").textContent = view.names.A1 + " · " + view.names.A2;
    $("point-names-b").textContent = view.names.B1 + " · " + view.names.B2;
    $("sets-a").textContent = String(view.setsA);
    $("sets-b").textContent = String(view.setsB);
    $("games-a").textContent = String(view.gamesA);
    $("games-b").textContent = String(view.gamesB);
    $("points-a").textContent = view.pointsA;
    $("points-b").textContent = view.pointsB;
    $("col-a").classList.toggle("serving", view.serverTeam === "A" && !view.winner);
    $("col-b").classList.toggle("serving", view.serverTeam === "B" && !view.winner);
    $("serve-a").textContent = view.serverTeam === "A" && !view.winner ? "서브 · " + view.serverName : "";
    $("serve-b").textContent = view.serverTeam === "B" && !view.winner ? "서브 · " + view.serverName : "";
    $("set-lines").textContent = view.setLines.length ? "끝난 세트 · " + view.setLines.join("   ") : "";
    $("point-a").disabled = Boolean(view.winner);
    $("point-b").disabled = Boolean(view.winner);
    $("undo").disabled = !view.canUndo;

    const bits = [];
    if (view.winner) {
      const won = view.winner === "A"
        ? view.names.A1 + " · " + view.names.A2
        : view.names.B1 + " · " + view.names.B2;
      bits.push(won + " 승 · wins");
    } else if (view.tiebreak) {
      bits.push("타이브레이크 · Tiebreak (7점, 2점 차)");
    } else if (view.advantage === "A") {
      bits.push("어드밴티지 · Advantage 팀 A");
    } else if (view.advantage === "B") {
      bits.push("어드밴티지 · Advantage 팀 B");
    } else if (view.deuce) {
      bits.push(view.noAd ? "노애드 · 다음 점이 게임" : "듀스 · Deuce");
    }
    if (view.changeEnds) bits.push("엔드 체인지 · Change ends");
    $("banner").textContent = bits.join(" · ");
    $("status").textContent = view.winner ? "되돌리기로 마지막 점을 취소할 수 있습니다." : "";

    const isLocked = locked();
    $("first-server").disabled = isLocked;
    $("best-of").disabled = isLocked;
    $("swap-a").disabled = isLocked;
    $("swap-b").disabled = isLocked;
  }

  function showTab(next) {
    tab = next;
    $("panel-score").hidden = next !== "score";
    $("panel-rotation").hidden = next !== "rotation";
    $("tab-score").setAttribute("aria-selected", String(next === "score"));
    $("tab-rotation").setAttribute("aria-selected", String(next === "rotation"));
  }

  function save() {
    const payload = {
      v: 1,
      match: match,
      rotationNames: rotationNames,
      tab: tab,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      $("status").textContent = "이 브라우저에 저장하지 못했습니다.";
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || data.v !== 1 || !data.match || !Array.isArray(data.match.rotation)) return;
      if (!data.match.names || !Array.isArray(data.match.history)) return;
      match = data.match;
      if (Array.isArray(data.rotationNames) && data.rotationNames.length >= 4 && data.rotationNames.length <= 8) {
        rotationNames = data.rotationNames.map((name) => String(name));
      }
      if (data.tab === "rotation") tab = "rotation";
    } catch (err) {
      /* keep defaults */
    }
  }

  function persistAndRender() {
    renderBoard();
    save();
  }

  function renderNameEditor() {
    const wrap = $("name-rows");
    wrap.replaceChildren();
    rotationNames.forEach((name, index) => {
      const row = document.createElement("div");
      row.className = "name-row";
      const num = document.createElement("span");
      num.textContent = String(index + 1);
      const input = document.createElement("input");
      input.value = name;
      input.maxLength = 16;
      input.autocomplete = "off";
      input.spellcheck = false;
      input.placeholder = "선수 " + (index + 1);
      input.setAttribute("aria-label", "로테이션 선수 " + (index + 1));
      input.addEventListener("input", () => {
        rotationNames[index] = input.value;
        updateStale();
        save();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "tiny";
      remove.textContent = "빼기";
      remove.disabled = rotationNames.length <= 4;
      remove.addEventListener("click", () => {
        rotationNames.splice(index, 1);
        renderNameEditor();
        updateStale();
        save();
      });
      row.append(num, input, remove);
      wrap.append(row);
    });
    $("add-name").disabled = rotationNames.length >= 8;
    updateStale();
  }

  function trimmedRotationNames() {
    return rotationNames.map((name) => name.trim()).filter((name) => name.length > 0);
  }

  function updateStale() {
    const stale = $("stale");
    if (!schedule) {
      stale.hidden = true;
      return;
    }
    stale.hidden = trimmedRotationNames().join("\n") === schedule.names.join("\n");
  }

  function rotationMessage(err) {
    const text = String(err && err.message || "");
    if (text.indexOf("Duplicate") === 0) {
      return "같은 이름이 두 번 있습니다: " + text.replace("Duplicate name: ", "");
    }
    if (trimmedRotationNames().length < 4) return "4명 이상 적어 주세요. 빈 칸은 세지 않습니다.";
    return "이름은 4명에서 8명까지입니다.";
  }

  function balanceCopy(balance, count) {
    const parts = [];
    parts.push(balance.sitGap === 0 ? "쉬는 횟수는 모두 같습니다." : "쉬는 횟수 차이는 " + balance.sitGap + "입니다.");
    if (balance.partnerGap === 0 && balance.maxPartner <= 1) {
      parts.push("파트너로는 서로 한 번만 만납니다.");
    } else {
      parts.push("같은 파트너와 만난 횟수 차이는 최대 " + balance.partnerGap + "입니다.");
    }
    parts.push("같은 상대와 만난 횟수 차이는 최대 " + balance.opponentGap + "입니다.");
    if (count === 8) parts.push("다른 코트에 선 사람은 상대 횟수에 넣지 않습니다.");
    return parts.join(" ");
  }

  function renderSchedule() {
    const out = $("schedule-out");
    out.replaceChildren();
    $("rotation-error").textContent = rotationError;
    if (!schedule) {
      $("stale").hidden = true;
      return;
    }
    const intro = document.createElement("p");
    intro.className = "balance";
    intro.textContent = schedule.rounds.length + "라운드 · 코트 " + schedule.courtsPerRound + "개. " + balanceCopy(schedule.balance, schedule.names.length);
    out.append(intro);

    schedule.rounds.forEach((round, index) => {
      const card = document.createElement("article");
      card.className = "round";
      const title = document.createElement("h3");
      title.textContent = "라운드 " + (index + 1) + " · Round " + (index + 1);
      card.append(title);
      const sit = document.createElement("p");
      sit.className = "sit";
      sit.textContent = round.sit.length ? "쉬는 사람 · Out: " + round.sit.join(", ") : "쉬는 사람 없음 · Nobody sits";
      card.append(sit);
      round.courts.forEach((court, courtIndex) => {
        const row = document.createElement("div");
        row.className = "court";
        const text = document.createElement("p");
        const left = document.createElement("span");
        left.textContent = (schedule.courtsPerRound > 1 ? "코트 " + (courtIndex + 1) + " " : "") + court.a.join(" · ");
        const vs = document.createElement("span");
        vs.className = "vs";
        vs.textContent = "vs";
        const right = document.createElement("span");
        right.textContent = court.b.join(" · ");
        text.append(left, vs, right);
        const send = document.createElement("button");
        send.type = "button";
        send.className = "tiny";
        send.textContent = "점수판으로";
        send.addEventListener("click", () => sendCourtToBoard(court));
        row.append(text, send);
        card.append(row);
      });
      out.append(card);
    });

    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    const table = document.createElement("table");
    const caption = document.createElement("caption");
    caption.textContent = "칸은 파트너 횟수 / 상대 횟수입니다. P / O.";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["선수", "경기", "휴식"].concat(schedule.names).forEach((label) => {
      const th = document.createElement("th");
      th.textContent = label;
      th.scope = "col";
      headRow.append(th);
    });
    head.append(headRow);
    const body = document.createElement("tbody");
    schedule.names.forEach((name, i) => {
      const tr = document.createElement("tr");
      const who = document.createElement("th");
      who.textContent = name;
      who.scope = "row";
      tr.append(who);
      [schedule.counts.played[i], schedule.counts.sit[i]].forEach((value) => {
        const td = document.createElement("td");
        td.textContent = String(value);
        tr.append(td);
      });
      schedule.names.forEach((_, j) => {
        const td = document.createElement("td");
        td.textContent = i === j ? "—" : schedule.counts.partner[i][j] + " / " + schedule.counts.opp[i][j];
        tr.append(td);
      });
      body.append(tr);
    });
    table.append(caption, head, body);
    wrap.append(table);
    out.append(wrap);
    updateStale();
  }

  function buildSchedule() {
    try {
      schedule = DoublesRotation.makeSchedule(rotationNames);
      rotationError = "";
    } catch (err) {
      schedule = null;
      rotationError = rotationMessage(err);
    }
    renderSchedule();
    save();
  }

  function sendCourtToBoard(court) {
    const view = TennisScore.view(match);
    if (view.inProgress) {
      const ok = window.confirm("진행 중인 점수를 지우고 이 네 명으로 바꿀까요?");
      if (!ok) return;
    }
    const teams = DoublesRotation.courtToTeams(court);
    SLOTS.forEach((slot) => {
      $("name-" + slot.toLowerCase()).value = teams[slot];
    });
    $("first-server").value = "A1";
    fillServerOptions();
    $("first-server").value = "A1";
    rebuild();
    showTab("score");
    $("setup").open = true;
    persistAndRender();
  }

  function swapSlots(first, second) {
    if (locked()) return;
    const a = $("name-" + first.toLowerCase());
    const b = $("name-" + second.toLowerCase());
    const hold = a.value;
    a.value = b.value;
    b.value = hold;
    const select = $("first-server");
    if (select.value === first) select.value = second;
    else if (select.value === second) select.value = first;
    fillServerOptions();
    rebuild();
    persistAndRender();
  }

  function onKey(event) {
    if (event.repeat) return;
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (tab !== "score") return;
    const key = event.key.toLowerCase();
    if (key === "a" || key === "1") {
      event.preventDefault();
      score("A");
    } else if (key === "b" || key === "2") {
      event.preventDefault();
      score("B");
    } else if (key === "u" || key === "z") {
      event.preventDefault();
      match = TennisScore.undo(match);
      persistAndRender();
    }
  }

  function score(team) {
    match = TennisScore.awardPoint(match, team);
    persistAndRender();
  }

  function bind() {
    $("tab-score").addEventListener("click", () => { showTab("score"); save(); });
    $("tab-rotation").addEventListener("click", () => { showTab("rotation"); save(); });
    $("point-a").addEventListener("click", () => score("A"));
    $("point-b").addEventListener("click", () => score("B"));
    $("undo").addEventListener("click", () => {
      match = TennisScore.undo(match);
      persistAndRender();
    });
    $("reset").addEventListener("click", () => {
      if (locked() && !window.confirm("이 경기 점수를 지울까요?")) return;
      rebuild();
      persistAndRender();
    });
    SLOTS.forEach((slot) => {
      $("name-" + slot.toLowerCase()).addEventListener("input", () => {
        fillServerOptions();
        if (locked()) match = TennisScore.rename(match, namesFromForm());
        else rebuild();
        persistAndRender();
      });
    });
    $("swap-a").addEventListener("click", () => swapSlots("A1", "A2"));
    $("swap-b").addEventListener("click", () => swapSlots("B1", "B2"));
    $("first-server").addEventListener("change", () => {
      if (locked()) return;
      rebuild();
      persistAndRender();
    });
    $("best-of").addEventListener("change", () => {
      if (locked()) return;
      rebuild();
      persistAndRender();
    });
    $("no-ad").addEventListener("change", () => {
      match = TennisScore.setNoAd(match, $("no-ad").checked);
      persistAndRender();
    });
    $("add-name").addEventListener("click", () => {
      if (rotationNames.length >= 8) return;
      rotationNames.push("");
      renderNameEditor();
      save();
    });
    $("sample-names").addEventListener("click", () => {
      rotationNames = ["민아", "준호", "하나", "솔", "아리", "렌"];
      renderNameEditor();
      buildSchedule();
    });
    $("make-schedule").addEventListener("click", buildSchedule);
    document.addEventListener("keydown", onKey);
  }

  load();
  fillFormFromMatch();
  bind();
  renderNameEditor();
  showTab(tab);
  renderBoard();
  if (trimmedRotationNames().length >= 4) {
    try {
      schedule = DoublesRotation.makeSchedule(rotationNames);
      rotationError = "";
    } catch (err) {
      schedule = null;
    }
  }
  renderSchedule();
})();
