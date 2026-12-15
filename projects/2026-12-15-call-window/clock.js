/* Fixed standard-time offsets. This does not apply daylight saving. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CallClock = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const CITIES = [
    { id: "seoul", ko: "서울", en: "Seoul", offset: 540 },
    { id: "tokyo", ko: "도쿄", en: "Tokyo", offset: 540 },
    { id: "singapore", ko: "싱가포르", en: "Singapore", offset: 480 },
    { id: "bangkok", ko: "방콕", en: "Bangkok", offset: 420 },
    { id: "delhi", ko: "델리", en: "Delhi", offset: 330 },
    { id: "dubai", ko: "두바이", en: "Dubai", offset: 240 },
    { id: "paris", ko: "파리", en: "Paris", offset: 60 },
    { id: "london", ko: "런던", en: "London", offset: 0 },
    { id: "new-york", ko: "뉴욕", en: "New York", offset: -300 },
    { id: "chicago", ko: "시카고", en: "Chicago", offset: -360 },
    { id: "denver", ko: "덴버", en: "Denver", offset: -420 },
    { id: "los-angeles", ko: "로스앤젤레스", en: "Los Angeles", offset: -480 },
    { id: "honolulu", ko: "호놀룰루", en: "Honolulu", offset: -600 },
    { id: "sydney", ko: "시드니", en: "Sydney", offset: 600 },
  ];

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function wallClock(utcMs, offsetMin) {
    const shifted = new Date(utcMs + offsetMin * 60000);
    return {
      hour: shifted.getUTCHours(),
      minute: shifted.getUTCMinutes(),
      second: shifted.getUTCSeconds(),
    };
  }

  function formatClock(parts) {
    const pad = (n) => String(n).padStart(2, "0");
    return pad(parts.hour) + ":" + pad(parts.minute) + ":" + pad(parts.second);
  }

  function formatMinute(minuteOfDay) {
    const m = mod(minuteOfDay, 1440);
    const pad = (n) => String(n).padStart(2, "0");
    return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  }

  /* Home-local ranges where both cities fall inside [startMin, endMin). */
  function overlapRanges(homeOffset, awayOffset, startMin, endMin) {
    if (!(startMin < endMin)) return [];
    const open = [];
    let run = null;
    for (let home = 0; home < 1440; home += 15) {
      const away = mod(home - homeOffset + awayOffset, 1440);
      const both = home >= startMin && home < endMin && away >= startMin && away < endMin;
      if (both && !run) run = home;
      if (!both && run !== null) {
        open.push({ homeStart: run, homeEnd: home });
        run = null;
      }
    }
    if (run !== null) open.push({ homeStart: run, homeEnd: 1440 });
    return open.map((range) => ({
      homeStart: range.homeStart,
      homeEnd: range.homeEnd,
      awayStart: mod(range.homeStart - homeOffset + awayOffset, 1440),
      awayEnd: mod(range.homeEnd - homeOffset + awayOffset, 1440),
      minutes: range.homeEnd - range.homeStart,
    }));
  }

  function findCity(id) {
    return CITIES.find((city) => city.id === id) || CITIES[0];
  }

  return {
    CITIES: CITIES,
    wallClock: wallClock,
    formatClock: formatClock,
    formatMinute: formatMinute,
    overlapRanges: overlapRanges,
    findCity: findCity,
  };
});
