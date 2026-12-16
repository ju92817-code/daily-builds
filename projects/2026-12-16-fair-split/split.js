/* Split whole-won items and list who pays whom. Remainder won goes to the earliest id. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.FairSplit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function shareAmounts(amount, ids) {
    const base = Math.floor(amount / ids.length);
    let rem = amount % ids.length;
    const shares = {};
    ids.forEach((id) => {
      shares[id] = base;
    });
    ids.slice().sort().forEach((id) => {
      if (rem > 0) {
        shares[id] += 1;
        rem -= 1;
      }
    });
    return shares;
  }

  function transfersOf(net) {
    const creditors = [];
    const debtors = [];
    Object.keys(net).sort().forEach((id) => {
      if (net[id] > 0) creditors.push({ id: id, left: net[id] });
      if (net[id] < 0) debtors.push({ id: id, left: -net[id] });
    });
    const transfers = [];
    let c = 0;
    let d = 0;
    while (c < creditors.length && d < debtors.length) {
      const pay = Math.min(creditors[c].left, debtors[d].left);
      transfers.push({ from: debtors[d].id, to: creditors[c].id, amount: pay });
      creditors[c].left -= pay;
      debtors[d].left -= pay;
      if (creditors[c].left === 0) c += 1;
      if (debtors[d].left === 0) d += 1;
    }
    return transfers;
  }

  function settle(people, items) {
    if (!Array.isArray(people) || people.length < 2 || people.length > 6) return { ok: false, error: "people" };
    const ids = [];
    const names = {};
    const seenNames = [];
    for (const person of people) {
      if (!person || typeof person.id !== "string" || !/^[a-z0-9]{1,8}$/.test(person.id)) {
        return { ok: false, error: "id" };
      }
      if (ids.includes(person.id)) return { ok: false, error: "id" };
      const name = typeof person.name === "string" ? person.name.trim() : "";
      if (name.length < 1 || name.length > 16 || seenNames.includes(name)) return { ok: false, error: "name" };
      ids.push(person.id);
      names[person.id] = name;
      seenNames.push(name);
    }
    if (!Array.isArray(items) || items.length < 1 || items.length > 12) return { ok: false, error: "items" };
    const paid = {};
    const owed = {};
    ids.forEach((id) => {
      paid[id] = 0;
      owed[id] = 0;
    });
    const cleaned = [];
    for (const item of items) {
      const label = typeof item.label === "string" ? item.label.trim() : "";
      if (label.length < 1 || label.length > 24) return { ok: false, error: "label" };
      if (!Number.isInteger(item.amount) || item.amount < 1 || item.amount > 1000000) {
        return { ok: false, error: "amount" };
      }
      if (!ids.includes(item.paidBy)) return { ok: false, error: "payer" };
      if (!Array.isArray(item.shares) || item.shares.length < 1) return { ok: false, error: "shares" };
      const seen = [];
      for (const share of item.shares) {
        if (!ids.includes(share) || seen.includes(share)) return { ok: false, error: "shares" };
        seen.push(share);
      }
      const parts = shareAmounts(item.amount, seen);
      paid[item.paidBy] += item.amount;
      seen.forEach((id) => {
        owed[id] += parts[id];
      });
      cleaned.push({ label: label, amount: item.amount, paidBy: item.paidBy, parts: parts });
    }
    const net = {};
    ids.forEach((id) => {
      net[id] = paid[id] - owed[id];
    });
    return {
      ok: true,
      names: names,
      paid: paid,
      owed: owed,
      net: net,
      transfers: transfersOf(net),
      items: cleaned,
    };
  }

  return { settle: settle, shareAmounts: shareAmounts, transfersOf: transfersOf };
});
