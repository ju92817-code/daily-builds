# 환승 간격 · Layover gap

가짜 여정 JSON에서 구간 사이 시간을 계산하고, 기준(기본 75분)보다 짧으면 `short`, 날짜가 바뀌면 `overnight`으로 표시합니다.  
Computes connection gaps in a fictional itinerary.

## 실행 · Run

```bash
python3 layover.py sample_trip.json
python3 layover.py sample_trip.json --threshold 90
python3 -m unittest test_layover.py
```

샘플에서는 후쿠오카 40분, 하네다 50분이 짧고, 오사카에서 다음날 아침은 하룻밤입니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-layover-gap/

## 한계 · Limits

- 공항의 최소 환승시간(MCT)을 모릅니다. 기준 분은 사용자가 정합니다.
- 시각은 `2026-04-02T09:10+09:00`처럼 오프셋이 있어야 합니다. 시간대 이름(Asia/Seoul)은 받지 않습니다.
- 항공편이 지연되는지는 알지 못합니다. 샘플은 만든 일정입니다.
