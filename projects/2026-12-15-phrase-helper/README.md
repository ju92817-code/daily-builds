# 여행 문장 · Phrase helper

상황별로 짧은 한국어·영어 문장을 보여 줍니다. 기본은 파일에 적어 둔 목업이라 API 키가 필요 없습니다.  
Prints short Korean and English phrases. The default is a built-in mock list.

## 실행 · Run

```bash
python3 phrases.py
python3 phrases.py order-coffee
python3 -m unittest test_phrases.py
```

상황: `order-coffee`, `ask-platform`, `hotel-crib`, `book-court`, `pharmacy-baby`.

API를 쓰려면 `--api`와 환경 변수 `AI_API_KEY`가 필요합니다. 주소는 `AI_API_BASE`(기본 `https://api.openai.com/v1`), 모델은 `AI_MODEL`(기본 `gpt-4o-mini`)입니다. 키는 이 저장소에 없습니다. 호출하면 그 계정의 사용량으로 비용이 생길 수 있습니다.

```bash
AI_API_KEY=... python3 phrases.py "ask for a crib" --api
```

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-phrase-helper/

Pages에서는 목업 문장만 보입니다. API는 이 페이지에서 호출되지 않습니다.

## 한계 · Limits

- 목업은 다섯 상황뿐입니다. 번역가가 검수한 표현이 아닙니다.
- `pharmacy-baby`는 약사에게 말을 거는 문장입니다. 약 용량을 정하지 않습니다.
- API 응답이 JSON이 아니면 원문을 그대로 보여 주고, 기대한 형식이 아니라고 적습니다.
