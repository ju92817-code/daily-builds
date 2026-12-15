# 여행 지출 합계 · Trip spend

가짜 여행 지출 CSV를 카테고리·날짜별 합계로 바꿉니다. 금액은 만든 원화입니다.  
Sums a fictional trip CSV by category and day.

## 실행 · Run

```bash
python3 rollup.py sample_expenses.csv
python3 rollup.py sample_expenses.csv --out summary.json
python3 -m unittest test_rollup.py
```

샘플 합계는 237,400원입니다. 가장 큰 항목은 숙소 88,000원입니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-trip-spend/

브라우저 페이지는 예시 출력만 보여 줍니다.

## 한계 · Limits

- 환율, 카드 수수료, 예산 알림은 없습니다.
- 금액이 음수면 에러입니다.
- 열 이름은 `date,place,category,amount_krw,note` 이어야 합니다.
