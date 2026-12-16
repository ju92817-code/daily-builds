# 하루 밀도 · Day density

가짜 일정 JSON에서 쉬는 시간을 뺀 분, 빈 간격, 쉬는 블록이 있는지를 표시합니다.  
Marks busy minutes, gaps, and rest blocks in a made-up day plan.

## 실행 · Run

```bash
python3 density.py sample_days.json
python3 -m unittest test_density.py
```

예시 출력은 `example_output.txt`와 같습니다. 샘플 여행 이름은 Jeju weekend이고, 사람 이름은 없습니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-day-density/

페이지의 막대는 그 출력의 분 수를 360분 기준으로 줄인 것입니다. 브라우저가 JSON을 다시 읽지는 않습니다.

## 한계 · Limits

- `full`은 쉬는 블록이 아닌 분이 300 이상일 때입니다. 아이 일정에 대한 조언이 아닙니다.
- 블록이 딱 붙으면 간격이 아닙니다. 다음 시작이 이전 끝보다 이르면 오류입니다.
- 종류는 `move`, `see`, `eat`, `rest`만 받습니다.
- 샘플은 만든 데이터입니다.
