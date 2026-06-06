# 노선정보 API 개발 매뉴얼

이 문서는 Cursor를 이용해 **버스 노선 검색 기능**을 구현할 수 있도록 만든 초보자용 개발 매뉴얼입니다.

## 1. 기능 목표

사용자가 버스 번호나 노선명을 입력하면 관련 노선 목록을 조회하고, 선택한 노선의 `routeId`를 확보한다.

`routeId`는 이후 버스 위치 조회, 도착정보 조회, 노선 상세 조회에 연결되는 핵심 값이다.

```text
사용자 입력: 100
  -> 노선정보 API 호출
  -> 100번 관련 노선 목록 표시
  -> 사용자가 노선 선택
  -> routeId 저장
  -> 버스 위치/도착정보 API와 연결
```

## 2. 기본 정보

| 항목 | 값 |
| --- | --- |
| 카테고리 | 교통 > 버스 |
| API명 | 노선정보 |
| 제공기관 | 공공데이터포털 / 지자체 교통정보 |
| 인증방식 | ServiceKey |
| 권장 백엔드 | FastAPI |
| 권장 프론트엔드 | Next.js 또는 정적 HTML |

## 3. 주요 endpoint

```http
GET /busrouteservice/getBusRouteList
```

노선명 또는 검색어를 기준으로 버스 노선 목록을 조회한다.

## 4. 요청 파라미터

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| serviceKey | Y | 공공데이터포털 또는 제공기관에서 발급받은 인증키 |
| routeName | N | 사용자가 검색한 노선명 |
| routeId | N | 특정 노선의 고유 ID |
| _type | N | `json` 또는 `xml` |

## 5. Cursor 개발 프롬프트

```text
이 문서를 기준으로 버스 노선 검색 기능을 만들어줘.

요구사항:
1. 사용자가 노선명을 입력할 수 있어야 한다.
2. 백엔드는 환경변수 BUS_API_SERVICE_KEY를 사용해야 한다.
3. 프론트엔드에는 인증키가 노출되면 안 된다.
4. 검색 결과는 노선명, 기점, 종점, routeId를 카드로 보여줘.
5. 사용자가 노선을 선택하면 routeId를 저장하고 버스 위치 API에 넘길 수 있게 설계해줘.
6. 로딩, 에러, 빈 결과 상태를 처리해줘.
```

## 6. FastAPI 백엔드 예시

```py
import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query

app = FastAPI(title="Bus Route API Proxy")


@app.get("/api/bus-routes")
async def get_bus_routes(route_name: str = Query(..., min_length=1)) -> dict[str, Any]:
    service_key = os.getenv("BUS_API_SERVICE_KEY")
    if not service_key:
        raise HTTPException(status_code=500, detail="BUS_API_SERVICE_KEY is not configured")

    url = "https://apis.data.go.kr/busrouteservice/getBusRouteList"
    params = {
        "serviceKey": service_key,
        "routeName": route_name,
        "_type": "json",
    }

    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(url, params=params)

    if response.status_code >= 400:
        raise HTTPException(status_code=response.status_code, detail="Public API request failed")

    return response.json()
```

## 7. 프론트엔드 처리 전략

처음에는 응답 전체를 화면에 JSON으로 출력한다.

그 다음 아래 필드를 찾아 카드 UI로 바꾼다.

- 노선명
- 기점
- 종점
- 배차 간격
- routeId

예시 정규화 함수:

```js
function normalizeRoute(item) {
  return {
    routeName: item.routeName || item.busRouteNm || "노선명 없음",
    startPoint: item.startPoint || item.stStationNm || "기점 정보 없음",
    endPoint: item.endPoint || item.edStationNm || "종점 정보 없음",
    routeId: item.routeId || item.busRouteId || "routeId 없음",
  };
}
```

## 8. 버스도착정보 API와 연결

노선정보 API는 단독으로도 의미가 있지만, 실제 앱에서는 다른 API와 연결될 때 가치가 커진다.

```text
노선 검색
  -> routeId 확보
  -> 노선 위치 API 호출
  -> 지도에 차량 위치 표시
```

또는:

```text
정류소 검색
  -> stationId 확보
  -> 버스도착정보 API 호출
  -> 도착 예정 시간 표시
```

## 9. 보안과 운영 주의사항

- 인증키는 백엔드 환경변수에 저장한다.
- 프론트엔드에는 인증키를 절대 넣지 않는다.
- API 호출 실패 시 사용자에게 친절한 오류 메시지를 보여준다.
- 검색 결과가 없을 때 “검색 결과가 없습니다” 상태를 만든다.
- 호출량 제한이 있는 경우 캐싱을 고려한다.

## 10. 완료 기준

- 노선명 입력 가능
- 백엔드 프록시 호출 가능
- 인증키 프론트엔드 미노출
- 노선 검색 결과 표시
- routeId를 후속 API에 넘길 수 있는 구조 확보
- 로딩/에러/빈 결과 상태 구현
