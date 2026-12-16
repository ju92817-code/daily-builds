# 추출 메모 · Brew note

짧은 추출 메모에서 정해 둔 맛·흐름 단어와 `15g` 같은 그램을 고릅니다. 기본은 규칙이라 키가 필요 없습니다.  
Picks taste and flow words from a short note. The default is a word list.

## 실행 · Run

```bash
python3 brew_note.py "15g, ran fast and sour"
python3 brew_note.py "너무 쓴맛이고 막힘 18 g"
python3 brew_note.py "nice afternoon cup"
python3 -m unittest test_brew_note.py
```

세 줄의 출력은 `example_output.txt`와 같습니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-brew-note/

Pages에서는 규칙 결과만 보입니다. API는 이 페이지에서 호출되지 않습니다.

API를 쓰려면 `--api`와 환경 변수 `AI_API_KEY`가 필요합니다. 주소는 `AI_API_BASE`(기본 `https://api.openai.com/v1`), 모델은 `AI_MODEL`(기본 `gpt-4o-mini`)입니다. 키는 이 저장소에 없습니다. 호출하면 그 계정의 사용량으로 비용이 생길 수 있습니다.

```bash
AI_API_KEY=... python3 brew_note.py "15g sour" --api
```

## 한계 · Limits

- 부정어를 모릅니다. `not sour`도 sour로 셉니다.
- 영어는 단어 단위이고, 한국어는 부분 문자열입니다. `breakfast`는 fast가 아닙니다.
- 그램은 앞에 숫자가 더 없는 1–2자리만 봅니다. `150g`은 빠집니다. 여러 개면 첫 값입니다.
- 메모는 240자까지입니다. 레시피를 고쳐 주지 않습니다.
- API 응답이 기대한 JSON이 아니면 원문을 그대로 보여 줍니다.
