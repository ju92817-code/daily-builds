# 붓기 시간표 · Pour schedule

핸드드립의 원두 그램과 비율로 물 총량, 블룸(원두의 2배), 그다음 붓기 그램을 나눕니다.  
Splits a pour-over into bloom and later pours from a dose and a ratio.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-pour-schedule/

기본값 15g, 1:16, 블룸 40초, 이후 2번이면 물 240g이고 대략 2:30입니다.

## 쓰는 법 · Use

`index.html`을 엽니다. 숫자를 바꾸면 시간표가 바로 바뀝니다. 이 브라우저 밖에 저장하지 않습니다.

## 실행 · Run

브라우저에서 열면 됩니다. 계산만 확인하려면:

```bash
node --test test_pours.js
```

## 한계 · Limits

- 분쇄, 물 온도, 드리퍼에 맞춘 레시피가 아닙니다.
- 시각은 `90 + 원두 g × 4`초이고, 2분 30초보다 짧으면 2:30, 4분보다 길면 4:00입니다. 블룸이 끝난 시각부터 끝까지를 붓기 수로 균등하게 나눕니다.
- 그램이나 초가 나누어 떨어지지 않으면 앞쪽 구간에 1씩 더합니다.
