# 추출 기록 · Brew log

가짜 핸드드립 CSV를 읽어 원두별 잔 수, 평균 점수, 평균 비율과 120–210초 밖인 줄을 표시합니다.  
Reads a made-up pour-over CSV and prints averages plus rows outside 120–210 seconds.

## 실행 · Run

```bash
python3 brewlog.py sample_brews.csv
python3 -m unittest test_brewlog.py
```

예시 출력은 `example_output.txt`와 같습니다. 샘플은 10줄, 합계 점수가 아니라 원두별 평균입니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-brew-log/

페이지는 그 요약을 표로 보여줄 뿐, 스크립트를 실행하지 않습니다.

## 한계 · Limits

- 120초 이상 210초 이하는 이 스크립트가 정한 구간입니다. 맛의 정답이 아닙니다.
- 평균 비율은 각 줄의 물/원두를 더한 뒤 잔 수로 나눈 값입니다. 물 합계를 원두 합계로 나눈 값이 아닙니다.
- 최고 점수가 같으면 더 이른 날짜를 고르고, 날짜도 같으면 파일에서 먼저 나온 줄을 고릅니다.
- 샘플 원두 이름과 숫자는 만든 데이터입니다.
