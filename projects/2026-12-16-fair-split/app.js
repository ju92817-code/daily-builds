(function () {
  const ERRORS = {
    people: "사람은 2–6명입니다.",
    name: "이름은 1–16자이고, 서로 달라야 합니다.",
    items: "항목은 1–12개입니다.",
    label: "항목 이름은 1–24자입니다.",
    amount: "금액은 1원부터 1,000,000원까지 정수입니다.",
    payer: "낸 사람을 고르세요.",
    shares: "나눌 사람을 한 명 이상 고르세요.",
    id: "사람 번호가 잘못되었습니다.",
  };
  const state = {
    people: [
      { id: "p1", name: "나" },
      { id: "p2", name: "동행" },
    ],
    items: [
      { id: "i1", label: "저녁", amount: 18600, paidBy: "p1", shares: ["p1", "p2"] },
      { id: "i2", label: "택시", amount: 6400, paidBy: "p2", shares: ["p1", "p2"] },
    ],
  };
  const peopleEl = document.querySelector("#people");
  const itemsEl = document.querySelector("#items");
  const resultEl = document.querySelector("#result");
  const errorEl = document.querySelector("#error");

  function won(amount) {
    return amount.toLocaleString("ko-KR") + "원";
  }

  function nextId(rows, prefix) {
    const n = rows.reduce((max, row) => Math.max(max, Number(String(row.id).slice(1)) || 0), 0) + 1;
    return prefix + n;
  }

  function paintPeople() {
    peopleEl.replaceChildren();
    state.people.forEach((person) => {
      const row = document.createElement("div");
      row.className = "person";
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 16;
      input.value = person.name;
      input.autocomplete = "off";
      input.setAttribute("aria-label", "이름");
      input.dataset.person = person.id;
      input.dataset.field = "name";
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "빼기";
      button.dataset.removePerson = person.id;
      button.disabled = state.people.length <= 2;
      row.append(input, button);
      peopleEl.append(row);
    });
  }

  function paintItems() {
    itemsEl.replaceChildren();
    state.items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "item";
      const label = document.createElement("input");
      label.type = "text";
      label.maxLength = 24;
      label.value = item.label;
      label.autocomplete = "off";
      label.dataset.item = item.id;
      label.dataset.field = "label";
      label.setAttribute("aria-label", "항목 이름");
      const amount = document.createElement("input");
      amount.type = "number";
      amount.min = "1";
      amount.max = "1000000";
      amount.step = "1";
      amount.inputMode = "numeric";
      amount.value = String(item.amount);
      amount.dataset.item = item.id;
      amount.dataset.field = "amount";
      amount.setAttribute("aria-label", "금액 원");
      const payer = document.createElement("select");
      payer.dataset.item = item.id;
      payer.dataset.field = "paidBy";
      payer.setAttribute("aria-label", "낸 사람");
      state.people.forEach((person) => {
        const option = document.createElement("option");
        option.value = person.id;
        option.textContent = person.name.trim() || person.id;
        option.selected = person.id === item.paidBy;
        payer.append(option);
      });
      const shares = document.createElement("div");
      shares.className = "shares";
      state.people.forEach((person) => {
        const wrap = document.createElement("label");
        const box = document.createElement("input");
        box.type = "checkbox";
        box.dataset.item = item.id;
        box.dataset.field = "share";
        box.value = person.id;
        box.checked = item.shares.includes(person.id);
        wrap.append(box, document.createTextNode(" " + (person.name.trim() || person.id)));
        shares.append(wrap);
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "항목 빼기";
      remove.dataset.removeItem = item.id;
      remove.disabled = state.items.length <= 1;
      card.append(label, amount, payer, shares, remove);
      itemsEl.append(card);
    });
  }

  function paintResult() {
    const settled = FairSplit.settle(state.people, state.items);
    resultEl.replaceChildren();
    if (!settled.ok) {
      errorEl.textContent = ERRORS[settled.error] || "계산할 수 없습니다.";
      return;
    }
    errorEl.textContent = "";
    const list = document.createElement("ul");
    state.people.forEach((person) => {
      const net = settled.net[person.id];
      const word = net > 0 ? "받을 돈" : net < 0 ? "보낼 돈" : "정산 끝";
      const item = document.createElement("li");
      item.textContent = settled.names[person.id] + " · 냄 " + won(settled.paid[person.id]) + " · 몫 " + won(settled.owed[person.id]) + " · " + word + " " + won(Math.abs(net));
      list.append(item);
    });
    const pay = document.createElement("div");
    pay.className = "pays";
    if (!settled.transfers.length) {
      const line = document.createElement("p");
      line.textContent = "서로 보낼 돈이 없습니다.";
      pay.append(line);
    } else {
      settled.transfers.forEach((row) => {
        const line = document.createElement("p");
        line.textContent = settled.names[row.from] + " → " + settled.names[row.to] + " " + won(row.amount);
        pay.append(line);
      });
    }
    resultEl.append(list, pay);
  }

  function paint() {
    paintPeople();
    paintItems();
    paintResult();
    document.querySelector("#add-person").disabled = state.people.length >= 6;
    document.querySelector("#add-item").disabled = state.items.length >= 12;
  }

  document.querySelector("#add-person").addEventListener("click", () => {
    if (state.people.length >= 6) return;
    const id = nextId(state.people, "p");
    state.people.push({ id: id, name: "사람" + id.slice(1) });
    paint();
  });

  document.querySelector("#add-item").addEventListener("click", () => {
    if (state.items.length >= 12) return;
    state.items.push({
      id: nextId(state.items, "i"),
      label: "항목",
      amount: 1000,
      paidBy: state.people[0].id,
      shares: state.people.map((person) => person.id),
    });
    paint();
  });

  function onEdit(event) {
    const target = event.target;
    if (target.dataset.person && target.dataset.field === "name") {
      const person = state.people.find((row) => row.id === target.dataset.person);
      person.name = target.value;
      paintItems();
      paintResult();
      return;
    }
    const item = state.items.find((row) => row.id === target.dataset.item);
    if (!item) return;
    if (target.dataset.field === "label") item.label = target.value;
    if (target.dataset.field === "amount") item.amount = Number(target.value);
    if (target.dataset.field === "paidBy") item.paidBy = target.value;
    if (target.dataset.field === "share") {
      if (target.checked && !item.shares.includes(target.value)) item.shares.push(target.value);
      if (!target.checked) item.shares = item.shares.filter((id) => id !== target.value);
    }
    paintResult();
  }

  document.querySelector("main").addEventListener("input", onEdit);
  document.querySelector("main").addEventListener("change", onEdit);

  document.querySelector("main").addEventListener("click", (event) => {
    const personId = event.target.dataset.removePerson;
    if (personId) {
      if (state.people.length <= 2) return;
      state.people = state.people.filter((person) => person.id !== personId);
      const fallback = state.people[0].id;
      state.items.forEach((item) => {
        item.shares = item.shares.filter((id) => id !== personId);
        if (!item.shares.length) item.shares = state.people.map((person) => person.id);
        if (item.paidBy === personId) item.paidBy = fallback;
      });
      paint();
      return;
    }
    const itemId = event.target.dataset.removeItem;
    if (itemId && state.items.length > 1) {
      state.items = state.items.filter((item) => item.id !== itemId);
      paint();
    }
  });

  paint();
})();
