# 코트 시간 · Court clock

코트 예약의 시작, 길이, 워밍업, 끝나기 전 알림으로 시각 세 개를 계산합니다.  
Shows when warmup ends, when the last-game warning starts, and when the booking ends.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-court-clock/

기본값은 19:00 시작, 90분, 워밍업 10분, 알림 10분입니다. 연습은 19:10, 알림은 20:20, 끝은 20:30입니다.

## 쓰는 법 · Use

숫자를 바꿉니다. “지금 시각과 비교”가 켜져 있으면 이 기기의 시각으로 시작 전, 워밍업, 연습, 마지막 경기, 끝남을 표시합니다. 15초마다 다시 읽습니다.

## 실행 · Run

```bash
node --test test_booking.js
```

## 한계 · Limits

- 점수, 서버, 코트 변경은 다루지 않습니다.
- 자정을 넘는 예약은 끝난 시각까지(예를 들어 00:30)의 시계만 다음 날로 읽습니다. 그 시각을 지난 뒤의 시계는 날짜를 모르므로 다시 “시작 전”으로 보입니다.
- 서머타임은 없습니다. 기기의 시와 분만 사용합니다.
