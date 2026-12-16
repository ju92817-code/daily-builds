# 서브 연습 집계 · Serve tally

복식 연습에서 두 사람의 1차 서브 인과 아웃, 2차 서브 인, 더블폴트만 셉니다.  
Counts first-serve in/out, second-serve in, and double faults for two people.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-serve-tally/

게임, 세트, 듀스, 로테이션은 없습니다. 그 점수판은 2026-12-15 프로젝트에 있습니다.

## 쓰는 법 · Use

1차 아웃을 누른 뒤에만 2차 버튼이 켜집니다. 2차가 끝나면 다시 1차입니다. 집계는 이 브라우저에만 남습니다. 이름과 숫자는 서버로 보내지 않습니다.

## 실행 · Run

```bash
node --test test_tally.js
```

## 한계 · Limits

- 에이스와 리턴 득점을 구분하지 않습니다. 1차 인은 들어간 1차 서브일 뿐입니다.
- 퍼센트는 반올림한 정수입니다. 시도가 없으면 `—`입니다.
- 1차 2/3은 67%입니다.
