(function () {
  const KEY = "packing-list-v1";
  const $ = (id) => document.getElementById(id);
  let nights = 4;
  let climate = "mild";
  let flags = { baby: false, tennis: false, beach: false, hiking: false };
  let checked = new Set();
  let custom = [];
  let customSeq = 1;

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!data || data.v !== 1) return;
      nights = Math.max(1, Math.min(21, Number(data.nights) || nights));
      climate = ["cold", "mild", "hot", "mixed"].indexOf(data.climate) === -1 ? climate : data.climate;
      flags = Object.assign(flags, data.flags || {});
      checked = new Set(data.checked || []);
      custom = Array.isArray(data.custom) ? data.custom : [];
      customSeq = custom.reduce((max, item) => Math.max(max, item.seq || 0), 0) + 1;
    } catch (err) { /* ignore */ }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        v: 1,
        nights: nights,
        climate: climate,
        flags: flags,
        checked: Array.from(checked),
        custom: custom,
      }));
    } catch (err) { /* list still works this visit */ }
  }

  function currentItems() {
    const built = PackingRules.buildList({ nights: nights, climate: climate, flags: flags });
    return built.concat(custom.map((item) => ({
      id: item.id, ko: item.ko, en: "custom", group: "추가", qty: "1",
    })));
  }

  function render() {
    const items = currentItems();
    const box = $("list");
    box.replaceChildren();
    const groups = [];
    items.forEach((item) => {
      if (groups.indexOf(item.group) === -1) groups.push(item.group);
    });
    groups.forEach((group) => {
      const section = document.createElement("section");
      section.className = "group";
      const heading = document.createElement("h2");
      heading.textContent = group;
      section.append(heading);
      items.filter((item) => item.group === group).forEach((item) => {
        const row = document.createElement("label");
        row.className = "item" + (checked.has(item.id) ? " done" : "");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = checked.has(item.id);
        input.addEventListener("change", () => {
          if (input.checked) checked.add(item.id);
          else checked.delete(item.id);
          save();
          render();
        });
        const name = document.createElement("span");
        name.textContent = item.ko + " · " + item.en;
        const qty = document.createElement("span");
        qty.className = "qty";
        qty.textContent = item.qty;
        row.append(input, name, qty);
        section.append(row);
      });
      box.append(section);
    });
    const done = items.filter((item) => checked.has(item.id)).length;
    $("progress").textContent = done + " / " + items.length + " 챙김 · packed";
  }

  function readFilters() {
    nights = Math.max(1, Math.min(21, Number($("nights").value) || 1));
    $("nights").value = String(nights);
    const picked = document.querySelector("input[name=climate]:checked");
    climate = picked ? picked.value : "mild";
    flags = {
      baby: $("flag-baby").checked,
      tennis: $("flag-tennis").checked,
      beach: $("flag-beach").checked,
      hiking: $("flag-hiking").checked,
    };
    save();
    render();
  }

  load();
  $("nights").value = String(nights);
  const climateInput = document.querySelector("input[name=climate][value='" + climate + "']");
  if (climateInput) climateInput.checked = true;
  $("flag-baby").checked = Boolean(flags.baby);
  $("flag-tennis").checked = Boolean(flags.tennis);
  $("flag-beach").checked = Boolean(flags.beach);
  $("flag-hiking").checked = Boolean(flags.hiking);
  document.querySelectorAll("#filters input").forEach((input) => {
    input.addEventListener("change", readFilters);
  });
  $("custom-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("custom-name").value.trim();
    if (!name) return;
    custom.push({ id: "custom-" + customSeq, seq: customSeq, ko: name });
    customSeq += 1;
    $("custom-name").value = "";
    save();
    render();
  });
  render();
})();
