const test = require("node:test");
const assert = require("node:assert/strict");
const split = require("./split.js");

const people = [
  { id: "p1", name: "나" },
  { id: "p2", name: "동행" },
];

test("the sample dinner and taxi settle to one payment", () => {
  const result = split.settle(people, [
    { label: "저녁", amount: 18600, paidBy: "p1", shares: ["p1", "p2"] },
    { label: "택시", amount: 6400, paidBy: "p2", shares: ["p1", "p2"] },
  ]);
  assert.equal(result.ok, true);
  assert.equal(result.net.p1, 6100);
  assert.equal(result.net.p2, -6100);
  assert.deepEqual(result.transfers, [{ from: "p2", to: "p1", amount: 6100 }]);
});

test("a leftover won goes to the earliest id", () => {
  assert.deepEqual(split.shareAmounts(100, ["p2", "p1", "p3"]), { p1: 34, p2: 33, p3: 33 });
  const result = split.settle(
    [
      { id: "p1", name: "가" },
      { id: "p2", name: "나" },
      { id: "p3", name: "다" },
    ],
    [{ label: "간식", amount: 100, paidBy: "p2", shares: ["p1", "p2", "p3"] }]
  );
  assert.equal(result.owed.p1, 34);
  assert.equal(result.net.p2, 67);
  assert.equal(result.net.p1 + result.net.p2 + result.net.p3, 0);
  assert.deepEqual(result.transfers, [
    { from: "p1", to: "p2", amount: 34 },
    { from: "p3", to: "p2", amount: 33 },
  ]);
});

test("a payer who does not share is paid back in full", () => {
  const result = split.settle(people, [
    { label: "표", amount: 1000, paidBy: "p1", shares: ["p2"] },
  ]);
  assert.deepEqual(result.transfers, [{ from: "p2", to: "p1", amount: 1000 }]);
  assert.equal(result.net.p1, 1000);
});

test("bad rows are refused without a partial total", () => {
  assert.equal(split.settle(people, []).error, "items");
  assert.equal(
    split.settle(people, [{ label: "물", amount: 1.5, paidBy: "p1", shares: ["p1", "p2"] }]).error,
    "amount"
  );
  assert.equal(
    split.settle(people, [{ label: "물", amount: 1000, paidBy: "p1", shares: ["p1", "p1"] }]).error,
    "shares"
  );
  assert.equal(split.settle([{ id: "p1", name: "혼자" }], [{ label: "물", amount: 1, paidBy: "p1", shares: ["p1"] }]).error, "people");
  assert.equal(
    split.settle(
      [
        { id: "p1", name: "같은" },
        { id: "p2", name: " 같은 " },
      ],
      [{ label: "물", amount: 100, paidBy: "p1", shares: ["p1", "p2"] }]
    ).error,
    "name"
  );
});
