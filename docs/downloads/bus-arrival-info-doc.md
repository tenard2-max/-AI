# 버스도착정보 API 개발 매뉴얼

이 문서는 Cursor를 이용해 **버스 도착시간 조회 웹앱**을 실제로 개발할 수 있도록 만든 초보자용 개발 매뉴얼입니다.

목표는 단순히 API 주소를 알려주는 것이 아니라, 사용자가 Cursor에 이 문서를 넣고 “이 문서 기준으로 앱을 만들어줘”라고 요청했을 때 구현 방향을 이해할 수 있는 수준의 문서를 제공하는 것입니다.

---

## 1. 만들 앱의 목표

사용자가 정류소 ID를 입력하면 해당 정류장에 도착 예정인 버스 정보를 조회하고 화면에 보여주는 웹앱을 만든다.

확장하면 다음 기능까지 만들 수 있다.

- 정류소 ID로 버스 도착 예정 시간 조회
- 노선 ID로 현재 버스 위치 조회
- 자주 보는 정류장 즐겨찾기
- 도착 예정 시간이 가까운 버스 강조 표시
- 지도 API와 연결하여 버스 위치 표시
- 1분마다 자동 새로고침

---

## 2. 초보자 핵심 개념

API는 다른 서버에 있는 기능을 내 앱에서 빌려 쓰는 방법이다.

버스도착정보 API는 다음 질문에 답해준다.

> “이 정류장에 어떤 버스가 몇 분 뒤 도착하나요?”

앱은 사용자가 입력한 정류소 ID를 API 서버에 보내고, API 서버는 버스 도착 예정 정보를 JSON 또는 XML 형태로 돌려준다.

전체 흐름은 다음과 같다.

```text
사용자
  -> 정류소 ID 입력
  -> 프론트엔드가 백엔드에 요청
  -> 백엔드가 공공데이터 API 호출
  -> 백엔드가 응답을 정리
  -> 프론트엔드가 버스 도착 목록 표시
```

중요한 점은 **인증키를 프론트엔드에 직접 넣지 않는 것**이다. 인증키는 백엔드 서버의 환경변수에 보관해야 한다.

---

## 3. 기본 정보

| 항목 | 값 |
| --- | --- |
| 카테고리 | 교통 > 버스 |
| API명 | 버스도착정보 |
| 제공기관 | 공공데이터포털 / 지자체 교통정보 |
| 국가 | KR |
| 인증방식 | ServiceKey |
| 요금 | 무료 |
| 통신 방식 | REST |
| 응답 형식 | JSON 또는 XML |
| 권장 백엔드 | FastAPI |
| 권장 프론트엔드 | Next.js 또는 정적 HTML |

---

## 4. 주요 endpoint

### 4.1 정류소별 버스 도착 예정 정보 조회

```http
GET /busarrivalservice/getBusArrivalList
```

사용자가 특정 정류소를 선택했을 때 사용한다.

예시 화면:

```text
정류소 ID: 123456

도착 예정 버스
- 100번: 3분 후 도착
- 200번: 7분 후 도착
- 300번: 12분 후 도착
```

### 4.2 노선별 버스 위치 정보 조회

```http
GET /buslocationservice/getBusLocationList
```

특정 노선의 차량들이 현재 어느 위치에 있는지 보여줄 때 사용한다.

예시 화면:

```text
100번 버스 현재 위치
- 차량 1: 서울역 근처
- 차량 2: 시청역 근처
- 차량 3: 광화문 근처
```

---

## 5. 요청 URL을 읽는 법

예시 URL:

```text
https://apis.data.go.kr/busarrivalservice/getBusArrivalList?serviceKey=YOUR_SERVICE_KEY&stationId=123456&_type=json
```

이 URL은 네 부분으로 나뉜다.

| 부분 | 예시 | 의미 |
| --- | --- | --- |
| Base URL | `https://apis.data.go.kr` | API 서버 주소 |
| Endpoint | `/busarrivalservice/getBusArrivalList` | 사용할 기능 |
| 인증키 | `serviceKey=YOUR_SERVICE_KEY` | API 사용 권한 |
| 조회 조건 | `stationId=123456` | 어떤 정류소를 조회할지 |
| 응답 형식 | `_type=json` | JSON으로 받을지 XML로 받을지 |

초보자는 긴 URL을 통째로 외우지 말고, 위 표처럼 조각으로 나누어 읽어야 한다.

---

## 6. 요청 파라미터

| 이름 | 필수 | 설명 | 예시 |
| --- | --- | --- | --- |
| serviceKey | Y | 공공데이터포털 또는 제공기관에서 발급받은 인증키 | `YOUR_SERVICE_KEY` |
| stationId | Y | 정류소 고유 ID | `123456` |
| routeId | N | 노선 고유 ID | `ROUTE_ID` |
| _type | N | 응답 형식 | `json` |

주의할 점:

- `stationId`는 정류장 이름이 아니라 시스템이 사용하는 고유 ID다.
- 정류장 이름 검색 API가 따로 필요할 수 있다.
- 지자체 API마다 파라미터 이름이 다를 수 있다.
- 실제 운영 전 반드시 공식 문서의 최신 파라미터명을 확인해야 한다.

---

## 7. Cursor에서 개발할 때 추천 프롬프트

Cursor 채팅창에 다음처럼 요청하면 된다.

```text
이 문서를 기준으로 버스 도착정보 조회 웹앱을 만들어줘.

요구사항:
1. 사용자가 정류소 ID를 입력할 수 있어야 한다.
2. 조회 버튼을 누르면 백엔드 API를 호출해야 한다.
3. 백엔드는 환경변수 BUS_API_SERVICE_KEY를 사용해 공공데이터 API를 호출해야 한다.
4. 프론트엔드에는 인증키가 노출되면 안 된다.
5. 응답 결과는 버스 번호, 도착 예정 시간, 남은 정류장 수를 카드로 보여줘.
6. 로딩, 에러, 빈 결과 상태를 모두 처리해줘.
7. 초보자가 이해할 수 있도록 코드에 필요한 주석을 달아줘.
```

---

## 8. 권장 프로젝트 구조

FastAPI + 정적 프론트엔드 예시:

```text
bus-arrival-app
├─ backend
│  ├─ main.py
│  ├─ services
│  │  └─ bus_api.py
│  └─ .env
├─ frontend
│  ├─ index.html
│  ├─ styles.css
│  └─ app.js
└─ README.md
```

Next.js + FastAPI 예시:

```text
bus-arrival-app
├─ frontend
│  ├─ app
│  │  └─ page.tsx
│  └─ components
│     └─ BusArrivalSearch.tsx
├─ backend
│  ├─ main.py
│  └─ services
│     └─ bus_api.py
└─ README.md
```

---

## 9. 환경변수

백엔드 `.env` 파일:

```env
BUS_API_SERVICE_KEY=YOUR_SERVICE_KEY
BUS_API_BASE_URL=https://apis.data.go.kr
```

프론트엔드에는 인증키를 넣지 않는다.

잘못된 예:

```js
const serviceKey = "실제_인증키";
```

올바른 예:

```text
프론트엔드 -> 내 백엔드 호출 -> 백엔드가 인증키로 공공데이터 API 호출
```

---

## 10. FastAPI 백엔드 예시

```py
import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Bus Arrival API Proxy")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/bus-arrivals")
async def get_bus_arrivals(station_id: str = Query(..., min_length=1)) -> dict[str, Any]:
    service_key = os.getenv("BUS_API_SERVICE_KEY")
    base_url = os.getenv("BUS_API_BASE_URL", "https://apis.data.go.kr")

    if not service_key:
        raise HTTPException(status_code=500, detail="BUS_API_SERVICE_KEY is not configured")

    url = f"{base_url}/busarrivalservice/getBusArrivalList"
    params = {
        "serviceKey": service_key,
        "stationId": station_id,
        "_type": "json",
    }

    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(url, params=params)

    if response.status_code >= 400:
        raise HTTPException(status_code=response.status_code, detail="Public API request failed")

    return response.json()
```

실행:

```bash
uvicorn main:app --reload
```

테스트:

```bash
curl "http://localhost:8000/api/bus-arrivals?station_id=123456"
```

---

## 11. 프론트엔드 JavaScript 예시

```js
const form = document.querySelector("#searchForm");
const input = document.querySelector("#stationId");
const result = document.querySelector("#result");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const stationId = input.value.trim();
  if (!stationId) {
    result.textContent = "정류소 ID를 입력하세요.";
    return;
  }

  result.textContent = "조회 중입니다...";

  try {
    const response = await fetch(`http://localhost:8000/api/bus-arrivals?station_id=${encodeURIComponent(stationId)}`);

    if (!response.ok) {
      throw new Error("API 요청에 실패했습니다.");
    }

    const data = await response.json();
    result.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    result.textContent = `오류: ${error.message}`;
  }
});
```

초기에는 응답 전체를 JSON으로 보여주고, 실제 응답 구조를 확인한 뒤 필요한 필드만 카드로 가공하는 것이 좋다.

---

## 12. Curl 예시

공공데이터 API 직접 호출:

```bash
curl "https://apis.data.go.kr/busarrivalservice/getBusArrivalList?serviceKey=YOUR_SERVICE_KEY&stationId=123456&_type=json"
```

내 백엔드 프록시 호출:

```bash
curl "http://localhost:8000/api/bus-arrivals?station_id=123456"
```

초보자는 먼저 내 백엔드 프록시 호출이 되는지 확인하는 것이 좋다. 그래야 프론트엔드에 인증키를 넣지 않고도 앱을 만들 수 있다.

---

## 13. 응답 데이터 처리 전략

공공 API 응답은 제공기관마다 구조가 다르다.

처음에는 다음 순서로 처리한다.

1. 응답 전체를 콘솔에 출력한다.
2. 버스 번호에 해당하는 필드를 찾는다.
3. 도착 예정 시간에 해당하는 필드를 찾는다.
4. 남은 정류장 수에 해당하는 필드를 찾는다.
5. 없는 값이 있을 때 기본 문구를 표시한다.

예시 정규화 함수:

```js
function normalizeArrival(item) {
  return {
    routeName: item.routeName || item.busRouteNm || "노선 정보 없음",
    arrivalTime: item.arrivalTime || item.arrmsg1 || "도착 정보 없음",
    remainingStops: item.remainingStops || item.staOrd || "정보 없음",
  };
}
```

---

## 14. 화면 상태 설계

초보자가 자주 빠뜨리는 부분은 로딩, 에러, 빈 결과 상태다.

반드시 다음 상태를 만든다.

| 상태 | 화면 문구 |
| --- | --- |
| 초기 | 정류소 ID를 입력하세요 |
| 로딩 | 버스 도착 정보를 조회 중입니다 |
| 성공 | 도착 예정 버스 목록 표시 |
| 빈 결과 | 표시할 버스 도착 정보가 없습니다 |
| 에러 | API 요청 중 문제가 발생했습니다 |

---

## 15. 보안 주의사항

- 인증키는 GitHub에 올리지 않는다.
- 인증키는 프론트엔드 JavaScript에 넣지 않는다.
- `.env` 파일은 `.gitignore`에 추가한다.
- 백엔드에서만 공공데이터 API를 호출한다.
- 운영 서비스에서는 호출량 제한과 에러 재시도 정책을 만든다.

`.gitignore` 예시:

```gitignore
.env
__pycache__/
node_modules/
.next/
```

---

## 16. Cursor 작업 체크리스트

Cursor에서 구현할 때 다음 순서로 작업한다.

1. 프로젝트 폴더 생성
2. FastAPI 백엔드 생성
3. `.env`에 인증키 저장
4. `/api/bus-arrivals` endpoint 구현
5. curl로 백엔드 테스트
6. 프론트엔드 입력 폼 구현
7. fetch로 백엔드 호출
8. 로딩/에러/빈 결과 상태 구현
9. 응답 필드 확인 후 카드 UI로 정리
10. README에 실행 방법 작성

---

## 17. Cursor에 추가로 요청할 수 있는 개선 프롬프트

```text
현재 버스 도착정보 앱에 즐겨찾기 기능을 추가해줘.
정류소 ID와 정류소 이름을 localStorage에 저장하고,
즐겨찾기 버튼을 누르면 바로 조회되게 만들어줘.
```

```text
버스 도착정보 결과를 카드 UI로 예쁘게 보여줘.
3분 이내 도착 버스는 강조 색상으로 표시해줘.
```

```text
API 응답 구조가 바뀌어도 앱이 죽지 않도록 방어 코드를 추가해줘.
값이 없으면 "정보 없음"으로 표시해줘.
```

---

## 18. 완료 기준

이 API 연동이 완료되었다고 판단하려면 다음이 되어야 한다.

- 정류소 ID 입력 가능
- 조회 버튼 동작
- 백엔드가 인증키로 공공데이터 API 호출
- 프론트엔드에 인증키 미노출
- 성공/로딩/에러/빈 결과 상태 표시
- 응답 데이터를 사람이 읽을 수 있는 카드로 표시
- README에 실행 방법과 환경변수 설명 포함
