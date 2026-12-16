# 같이 낸 돈 · Fair split

여행 중 같이 쓴 금액을 사람 수로 나누고, 누가 누구에게 보낼지 계산합니다.  
Splits shared costs in whole won and lists the payments that settle them.

데모 · Demo: https://ju92817-code.github.io/daily-builds/projects/2026-12-16-fair-split/

처음 화면은 저녁 18,600원을 내가 내고, 택시 6,400원을 동행이 낸 예시입니다. 둘 다 반씩이면 동행이 나에게 6,100원을 보냅니다.

## 쓰는 법 · Use

이름, 금액, 낸 사람, 나눌 사람을 고칩니다. 새로고침하면 예시로 돌아갑니다. 이 페이지는 금액을 저장하지 않고 어디로도 보내지 않습니다.

## 실행 · Run

```bash
node --test test_split.js
```

## 한계 · Limits

- 원 단위 정수만 다룹니다. 1원부터 1,000,000원까지입니다.
- 나누어 떨어지지 않는 1원은 id 문자순으로 앞선 사람에게 갑니다. `p1`이 `p2`보다 앞입니다.
- 비율 나누기, 수수료, 환율은 없습니다. 2026-12-15 지출 합계와 달리 날짜별 가계부가 아닙니다.
