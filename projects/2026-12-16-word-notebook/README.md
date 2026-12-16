# 단어 수첩 · Word notebook

가짜 단어 JSON을 읽어 처음 들은 날, 횟수, clear 횟수, 기준일까지의 7일을 나눕니다.  
Counts a made-up word log. Not a language assessment.

## 실행 · Run

```bash
python3 notebook.py sample_words.json --today 2026-12-16
python3 -m unittest test_notebook.py
```

`--today`를 생략하면 샘플에 맞춘 2026-12-16입니다. 예시 출력은 `example_output.txt`와 같습니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-word-notebook/

페이지는 그 요약을 보여줄 뿐, 스크립트를 실행하지 않습니다.

## 한계 · Limits

- 발달 평가가 아닙니다. `clear`는 기록한 사람이 적은 값입니다.
- 라틴 문자는 소문자로 합칩니다. 샘플의 `Ball`과 `ball`은 한 단어입니다.
- 7일은 기준일을 포함한 이전 6일입니다. 기준일보다 늦은 날짜가 있으면 멈춥니다.
- 샘플은 만든 데이터입니다.
