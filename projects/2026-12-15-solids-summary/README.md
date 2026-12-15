# 이유식 기록 요약 · Solids summary

가짜 이유식 JSON을 읽어, 처음 먹은 날, 반응이 적힌 항목, 알레르기 이름 등장 여부를 텍스트로 뽑습니다.  
Reads a fictional solids log and prints first tastes, noted reactions, and which allergen names appear.

## 실행 · Run

```bash
python3 summarize.py sample_meals.json
python3 -m unittest test_summarize.py
```

예시 출력은 `example_output.txt`와 같습니다. 브라우저용 페이지는 그 출력을 보여 줄 뿐, 스크립트를 실행하지는 않습니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-solids-summary/

## 한계 · Limits

- 의학적 조언이 아닙니다. `rash` 같은 값은 기록일 뿐 진단이 아닙니다.
- 음식 이름이 표와 정확히 같을 때만 알레르기 그룹에 넣습니다. `eggplant`는 `egg`가 아닙니다.
- 샘플은 만든 데이터입니다.
