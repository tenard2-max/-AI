# Architecture

## Product Goal

API Universe Dashboard는 API의 위키피디아, GitHub, Stack Overflow, ChatGPT를 합친 형태의 개발자용 API 탐색 플랫폼을 목표로 합니다.

## MVP Scope

1. API 카탈로그
2. 카테고리/트리 탐색
3. 문서 수집 대상 관리
4. AI 분석 결과 표시
5. API 비교기 설계
6. Real Asset Intelligence 카테고리 확장

## Future Stack

```text
Frontend
- Next.js
- TypeScript
- Tailwind CSS

Backend
- FastAPI
- SQLAlchemy
- Celery or Dramatiq

Database
- PostgreSQL
- pgvector

Search
- Elasticsearch or OpenSearch

Crawler
- Playwright
- HTTPX
- BeautifulSoup
- OpenAPI parser

LLM
- OpenAI
- Claude
- Gemini
```

## Core Tables

```text
apis
- id
- name
- provider
- description
- category_id
- country
- auth_type
- pricing_type
- supports_rest
- supports_graphql
- supports_websocket
- has_openapi
- has_sdk
- official_docs_url
- developer_portal_url
- github_url
- postman_url
- status
- created_at
- updated_at
```

```text
api_documents
- id
- api_id
- source_type
- source_url
- raw_content
- parsed_content
- openapi_schema
- last_crawled_at
```

```text
api_endpoints
- id
- api_id
- path
- method
- summary
- parameters
- response_schema
- auth_required
- rate_limit
```

```text
resource_datasets
- id
- api_id
- resource_type
- commodity
- data_frequency
- supports_realtime_price
- supports_futures_price
- supports_inventory
- supports_production
- supports_import_export
- supports_supply_risk
```

## Crawling Pipeline

```text
Seed URLs
  -> Developer Portal crawler
  -> OpenAPI / Swagger parser
  -> GitHub README collector
  -> Postman Collection collector
  -> Normalizer
  -> AI summarizer
  -> Search index
  -> Dashboard
```

## AI Analysis

- API 설명 자동 생성
- 인증 방식 요약
- Rate limit 요약
- Python 예제 생성
- JavaScript 예제 생성
- Curl 예제 생성
- 유사 API 추천
- API 비교 분석
- 실물자산 공급망 리스크 분석

## Real Asset Intelligence

수집 대상:

- FAO
- World Bank
- IMF
- OECD
- USDA
- EIA
- USGS
- NOAA
- Eurostat
- KOSIS
- 관세청
- 한국은행
- 산업통상자원부
- 한국광해광업공단
- 농림축산식품부
- 해양수산부

분석 대상:

- 실시간 가격
- 선물가격
- 현물가격
- 재고량
- 생산량
- 수출입량
- 소비량
- 공급망 위험도
- 국가별 점유율
