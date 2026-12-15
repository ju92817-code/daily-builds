/* Personal tasting scores. The scale is 0–10 for the person logging the cup.
   It is not an SCA cupping form and it does not compute a brew recipe. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CuppingCard = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const AXES = [
    { id: "aroma", ko: "향", en: "Aroma" },
    { id: "flavor", ko: "맛", en: "Flavor" },
    { id: "aftertaste", ko: "애프터", en: "Aftertaste" },
    { id: "acidity", ko: "산미", en: "Acidity" },
    { id: "body", ko: "바디", en: "Body" },
    { id: "balance", ko: "밸런스", en: "Balance" },
  ];

  const TAGS = [
    { id: "citrus", ko: "시트러스", en: "citrus" },
    { id: "berry", ko: "베리", en: "berry" },
    { id: "stone", ko: "핵과", en: "stone fruit" },
    { id: "floral", ko: "꽃", en: "floral" },
    { id: "tea", ko: "홍차", en: "tea-like" },
    { id: "caramel", ko: "캐러멜", en: "caramel" },
    { id: "chocolate", ko: "초콜릿", en: "chocolate" },
    { id: "nut", ko: "견과", en: "nut" },
    { id: "spice", ko: "스파이스", en: "spice" },
  ];

  function clampScore(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(10, Math.round(n)));
  }

  function average(scores) {
    const values = AXES.map((axis) => clampScore(scores[axis.id]));
    const sum = values.reduce((total, value) => total + value, 0);
    return Math.round((sum / values.length) * 10) / 10;
  }

  function radarPoint(index, total, score, cx, cy, radius) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
    const reach = radius * (clampScore(score) / 10);
    return [cx + reach * Math.cos(angle), cy + reach * Math.sin(angle)];
  }

  function polygon(scores, cx, cy, radius) {
    return AXES.map((axis, index) => radarPoint(index, AXES.length, scores[axis.id], cx, cy, radius));
  }

  function pointsAttr(points) {
    return points.map((point) => point[0].toFixed(1) + "," + point[1].toFixed(1)).join(" ");
  }

  return {
    AXES: AXES,
    TAGS: TAGS,
    clampScore: clampScore,
    average: average,
    radarPoint: radarPoint,
    polygon: polygon,
    pointsAttr: pointsAttr,
  };
});
