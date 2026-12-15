# 읽어 주기 · Read aloud

한 단어를 반복하는 짧은 여덟 줄을 만듭니다. 1살에게 소리 내어 읽어 주는 용도이고, 발달 프로그램은 아닙니다.  
Eight short repeated lines for reading aloud. Not a development program.

## 실행 · Run

```bash
python3 read_aloud.py ball
python3 read_aloud.py 공
python3 read_aloud.py --list
python3 -m unittest test_read_aloud.py
```

적어 둔 주제: ball, 공, duck, 오리, bus, 버스, rain, 비. 그 외의 짧은 단어는 같은 뼈대로 반복만 합니다. 한국어 조사는 맞추지 않습니다.

`--api`를 주면 `AI_API_KEY`로 OpenAI 호환 chat completions를 호출합니다. `AI_API_BASE`, `AI_MODEL`은 phrase helper와 같습니다. 키가 없으면 종료 코드 2입니다. 응답이 8줄이 아니면 원문을 그대로 보여 줍니다. 아이에게 읽기 전에 내용을 확인하세요. API를 호출하면 계정 비용이 생길 수 있습니다.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-read-aloud/

## 한계 · Limits

- 목업 문장은 고정입니다. 운율이나 교육 효과를 검증하지 않았습니다.
- 줄바꿈이나 24자를 넘는 주제는 거절합니다.
- Pages 페이지는 `ball` 목업만 보여 주고 API를 부르지 않습니다.
