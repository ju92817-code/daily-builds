# 낮잠 창 · Nap window

12개월 전후 하루를 적을 때 쓰는 깨어 있는 시간 시계입니다.  
A wake-window clock for logging a day with a baby around 12 months old.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-nap-window/

## 쓰는 법 · Use

1. **기상**으로 하루를 시작합니다.
2. **낮잠 시작**과 **낮잠 끝**으로 낮잠을 닫습니다. 순서가 아니면 버튼이 꺼집니다.
3. 창(분)을 넘기면 시계 색이 바뀝니다. 기본 210분은 자주 말하는 3–4시간 사이의 시작값일 뿐입니다.
4. 기록은 이 브라우저 `localStorage`에만 있습니다. JSON으로 내려받을 수 있습니다.

## 한계 · Limits

- 의학적 조언, 수면 진단, 월령별 처방이 아닙니다.
- 밤잠 길이는 재지 않습니다. 하루를 지우면 기록이 사라집니다.
- 두 기기 사이 동기화는 없습니다.

## 테스트 · Test

```bash
node --test test_rhythm.js
```
