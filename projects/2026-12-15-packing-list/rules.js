/* A short packing list from trip length, climate, and a few activities.
   Quantities are starter counts, not a rule for every traveler. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PackingRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function shirtCount(nights) {
    if (nights <= 2) return "2";
    if (nights <= 6) return "4";
    return "6";
  }

  const ITEMS = [
    { id: "passport", ko: "여권 또는 신분증", en: "Passport or ID", group: "서류", qty: () => "1", when: () => true },
    { id: "cards", ko: "카드와 소액 현금", en: "Card and a little cash", group: "서류", qty: () => "1", when: () => true },
    { id: "adapter", ko: "플러그 어댑터 (콘센트가 다를 때)", en: "Plug adapter if the outlet differs", group: "서류", qty: () => "1", when: () => true },
    { id: "tops", ko: "상의", en: "Tops", group: "옷", qty: (n) => shirtCount(n), when: () => true },
    { id: "bottoms", ko: "하의", en: "Bottoms", group: "옷", qty: (n) => (n <= 3 ? "1" : "2"), when: () => true },
    { id: "underwear", ko: "속옷", en: "Underwear", group: "옷", qty: (n) => String(Math.min(n + 1, 8)), when: () => true },
    { id: "socks", ko: "양말", en: "Socks", group: "옷", qty: (n) => String(Math.min(n + 1, 8)), when: (c) => c !== "hot" },
    { id: "coat", ko: "두꺼운 외투", en: "Warm coat", group: "옷", qty: () => "1", when: (c) => c === "cold" || c === "mixed" },
    { id: "layer", ko: "얇은 겉옷", en: "Light layer", group: "옷", qty: () => "1", when: (c) => c === "mild" || c === "mixed" || c === "cold" },
    { id: "rain", ko: "가벼운 우비", en: "Compact rain jacket", group: "옷", qty: () => "1", when: (c) => c === "mild" || c === "mixed" },
    { id: "sunhat", ko: "모자", en: "Hat", group: "옷", qty: () => "1", when: (c, f) => c === "hot" || f.beach },
    { id: "swim", ko: "수영복", en: "Swimwear", group: "옷", qty: () => "1", when: (c, f) => c === "hot" || f.beach },
    { id: "shoes", ko: "걷기 편한 신발", en: "Walking shoes", group: "옷", qty: () => "1", when: () => true },
    { id: "meds", ko: "개인 상비약", en: "Personal meds", group: "건강", qty: () => "1", when: () => true },
    { id: "brush", ko: "칫솔", en: "Toothbrush", group: "건강", qty: () => "1", when: () => true },
    { id: "sunscreen", ko: "선크림", en: "Sunscreen", group: "건강", qty: () => "1", when: (c, f) => c === "hot" || c === "mild" || f.beach || f.tennis },
    { id: "charger", ko: "충전기", en: "Phone charger", group: "건강", qty: () => "1", when: () => true },
    { id: "racket", ko: "테니스 라켓", en: "Tennis racket", group: "활동", qty: () => "1", when: (c, f) => f.tennis },
    { id: "balls", ko: "테니스 공", en: "Tennis balls", group: "활동", qty: () => "1캔", when: (c, f) => f.tennis },
    { id: "court-shoes", ko: "코트화", en: "Court shoes", group: "활동", qty: () => "1", when: (c, f) => f.tennis },
    { id: "trail", ko: "등산화", en: "Trail shoes", group: "활동", qty: () => "1", when: (c, f) => f.hiking },
    { id: "bottle", ko: "물병", en: "Water bottle", group: "활동", qty: () => "1", when: (c, f) => f.hiking || f.tennis },
    { id: "diapers", ko: "기저귀", en: "Diapers", group: "아이", qty: (n) => "하루 5장 전후 × " + n + "일", when: (c, f) => f.baby },
    { id: "wipes", ko: "물티슈", en: "Wipes", group: "아이", qty: (n) => (n <= 3 ? "1팩" : "2팩"), when: (c, f) => f.baby },
    { id: "spoon", ko: "아이 숟가락과 간식", en: "Spoon and snacks", group: "아이", qty: () => "1세트", when: (c, f) => f.baby },
    { id: "sleep", ko: "잠옷 또는 수면조끼", en: "Sleep clothes", group: "아이", qty: () => "1", when: (c, f) => f.baby },
    { id: "carrier", ko: "아기띠 또는 유모차", en: "Carrier or stroller", group: "아이", qty: () => "1", when: (c, f) => f.baby },
  ];

  function buildList(options) {
    const nights = Math.max(1, Math.min(21, Math.round(Number(options.nights) || 1)));
    const climate = options.climate || "mild";
    const flags = options.flags || {};
    return ITEMS.filter((item) => item.when(climate, flags, nights)).map((item) => ({
      id: item.id,
      ko: item.ko,
      en: item.en,
      group: item.group,
      qty: item.qty(nights, climate, flags),
    }));
  }

  return { buildList: buildList };
});
