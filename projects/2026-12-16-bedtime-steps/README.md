# 저녁 순서 · Bedtime steps

목욕, 잠옷, 그림책처럼 적은 순서를 체크하고, 적어 둔 분을 더합니다.  
A short evening checklist that adds the minutes you type.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-bedtime-steps/

기본 다섯 개의 합은 28분입니다. 체크한 분의 합을 전체에서 뺍니다.

## 쓰는 법 · Use

순서를 체크하거나, 이름을 고치거나, 위·아래로 바꿉니다. 3개보다 줄이거나 8개보다 늘릴 수 없습니다. 이 브라우저에만 남습니다.

## 실행 · Run

```bash
node --test test_steps.js
```

## 한계 · Limits

- 수면 교육이나 낮잠 창이 아닙니다. 깨어 있는 시간을 재지 않습니다.
- 분은 사용자가 적은 정수일 뿐, 실제로 지난 시간이 아닙니다.
- 분은 1–20, 이름은 1–24자입니다.
