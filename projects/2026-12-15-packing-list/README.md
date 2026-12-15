# 짐 목록 · Packing list

여행 일수, 날씨, 아이·테니스·바다·걷기에 따라 짧은 체크리스트를 만듭니다.  
Builds a short checklist from nights, climate, and a few trip flags.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-packing-list/

## 쓰는 법 · Use

필터를 바꾸면 목록이 다시 만들어집니다. 체크는 같은 항목 id가 남아 있으면 유지됩니다. 직접 추가한 항목은 필터와 별개로 붙습니다. 이 브라우저에만 저장됩니다.

기저귀 수량은 “하루 5장 전후”라고만 적습니다. 실제 사용량으로 바꾸면 됩니다.

## 한계 · Limits

- 항공사 수하물 규정, 액체 용량, 비자 규칙을 검사하지 않습니다.
- 더운 날씨면 양말을 목록에서 빼는데, 필요할 수 있습니다. 직접 추가하세요.
- 완전한 짐 목록이 아닙니다.

## 테스트 · Test

```bash
node --test test_pack.js
```
