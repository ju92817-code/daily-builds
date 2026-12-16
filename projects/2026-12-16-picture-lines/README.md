# 그림책 네 줄 · Picture lines

단어 1–4개로 네 줄을 만듭니다. 기본은 고정된 틀이라 키가 필요 없습니다.  
Builds four lines from one to four words. The default frames need no key.

## 실행 · Run

```bash
python3 picture_lines.py cup rain shoe bus
python3 picture_lines.py ball 공
python3 -m unittest test_picture_lines.py
```

두 명령의 출력은 `example_output.txt`와 같습니다. 단어가 4개보다 적으면 마지막 단어를 반복합니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-picture-lines/

Pages에서는 틀 문장만 보입니다. API는 이 페이지에서 호출되지 않습니다.

API를 쓰려면 `--api`와 환경 변수 `AI_API_KEY`가 필요합니다. 주소는 `AI_API_BASE`(기본 `https://api.openai.com/v1`), 모델은 `AI_MODEL`(기본 `gpt-4o-mini`)입니다. 키는 이 저장소에 없습니다. 호출하면 그 계정의 사용량으로 비용이 생길 수 있습니다.

```bash
AI_API_KEY=... python3 picture_lines.py cup rain --api
```

## 한계 · Limits

- 이야기 생성기가 아니라 네 칸 틀입니다. 한글이 하나라도 있으면 한국어 틀을 쓰고, 아니면 영어 틀을 씁니다.
- 조사 변화를 하지 않습니다. `3쪽. 공 봐.`처럼 단어를 그대로 붙입니다.
- 단어는 한글 또는 라틴 문자로 시작하고, 하이픈만 더 허용합니다. 최대 12자, 숫자는 거절합니다.
- API가 네 줄 JSON이 아니면 원문을 그대로 보여 줍니다.
