# 커핑 카드 · Cupping card

커피를 마신 뒤 향, 맛, 애프터, 산미, 바디, 밸런스를 0–10으로 적는 카드입니다.  
A personal tasting card with six scores and a small chart.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-15-cupping-card/

추출 비율, 물 양, 붓는 순서를 계산하지 않습니다.

## 쓰는 법 · Use

이름을 적고 슬라이더를 움직인 다음 저장합니다. 맛 태그는 여러 개 고를 수 있습니다. 카드는 이 브라우저에만 남고, JSON으로 내릴 수 있습니다. 열기로 다시 불러옵니다.

## 한계 · Limits

- SCA 커핑 점수나 자격 심사 양식이 아닙니다. 평균은 여섯 점수의 산술 평균입니다.
- 차트는 점수를 다각형으로 보여줄 뿐, 맛의 우열을 판정하지 않습니다.
- 다른 브라우저와 동기화하지 않습니다.

## 테스트 · Test

```bash
node --test test_card.js
```
