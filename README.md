# API Universe Dashboard

전세계 공개 API, 공공 API, 기업 API, AI API, 금융 API, 지도 API, 교통 API, 의료 API, 클라우드 API, 개발 API, SaaS API, 실물자산 API를 통합 탐색하는 개발자용 웹 대시보드입니다.

최종 목표는 **개발자가 API를 찾기 위해 구글 검색을 할 필요가 없는 상태**를 만드는 것입니다.

## 주요 기능

- API 카탈로그 트리 탐색
- 카테고리별 세부 항목 이동
- API 제공기관 및 수집 대상 표시
- 공식 문서, OpenAPI, Swagger, Postman, GitHub, Developer Portal 수집 구조
- AI 문서 분석 및 예제 코드 생성 설계
- Real Asset Intelligence 확장 카테고리
- GitHub Pages 배포 가능한 정적 웹 구조

## 폴더 구조

```text
.
├─ index.html
├─ README.md
├─ assets
│  ├─ css
│  │  └─ styles.css
│  └─ js
│     ├─ app.js
│     ├─ api-detail.js
│     └─ docx-generator.js
├─ data
│  └─ apis.js
├─ pages
│  ├─ api-detail.html
│  └─ apis
│     ├─ bus-arrival-info.html
│     └─ bus-route-info.html
└─ docs
   ├─ architecture.md
   └─ downloads
      ├─ bus-arrival-info-doc.md
      └─ bus-route-info-doc.md
```

`docs/downloads/*.md` 파일은 사용자가 직접 다운로드하는 파일이 아니라, 브라우저에서 `.docx` 개발 매뉴얼을 생성할 때 사용하는 원본 문서입니다.

## 로컬 실행

별도 빌드 과정 없이 `index.html`을 브라우저에서 열면 됩니다.

VS Code / Cursor에서 Live Server 확장을 사용한다면 루트 폴더에서 `index.html`을 실행하세요.

## 클릭 구조

대시보드의 모든 주요 항목은 같은 학습 흐름을 가집니다.

```text
카테고리 클릭
  -> 학습 페이지 열기
  -> 개발 매뉴얼 다운로드

세부항목 클릭
  -> 관련 API 후보 카드 표시
  -> 사용 페이지 열기
  -> 개발 매뉴얼 다운로드

API 후보 클릭
  -> 초보자용 상세 설명
  -> 요청 URL 구조
  -> Curl / JavaScript / Python 예제
  -> DOCX 개발 매뉴얼 다운로드
```

`pages/api-detail.html`은 공통 상세 페이지입니다. URL 파라미터로 선택 항목을 받아 설명과 개발 매뉴얼을 자동 생성합니다.

개발 매뉴얼 버튼은 실제 파일이 연결되어 있거나, 브라우저에서 Word `.docx` 매뉴얼을 생성할 수 있는 경우에만 표시합니다. 단순하고 쓸모없는 빈 문서 버튼은 표시하지 않는 것을 원칙으로 합니다.

왼쪽 트리는 3단 구조를 지원합니다.

```text
교통
  ↳ 버스
    └ 버스도착정보

AI
  ↳ OpenAI
    └ GPT
```

```text
pages/api-detail.html?category=AI&group=OpenAI&api=GPT
```

## GitHub Pages 배포

1. GitHub 저장소를 생성합니다.
2. 이 폴더의 파일을 저장소에 push합니다.
3. GitHub 저장소의 `Settings > Pages`로 이동합니다.
4. `Deploy from a branch`를 선택합니다.
5. Branch는 `main`, folder는 `/root`를 선택합니다.
6. 발급된 GitHub Pages URL에서 웹 대시보드를 확인합니다.

## 데이터 수정 위치

카테고리, 하위 항목, 제공기관은 `data/apis.js`에서 수정합니다.

```js
{
  id: "ai",
  name: "AI",
  providers: ["OpenAI", "Anthropic", "Google"],
  children: [
    { id: "openai", name: "OpenAI", providers: ["GPT", "Embeddings"] }
  ]
}
```

실제 API 상세 페이지와 DOCX 개발 매뉴얼 생성 링크는 각 API 객체의 `links`에 연결합니다.

```js
{
  id: "bus-arrival-info",
  name: "버스도착정보",
  links: {
    usePage: "./pages/apis/bus-arrival-info.html",
    docDownload: "./pages/apis/bus-arrival-info.html#download-doc",
    officialDocs: "https://www.data.go.kr/"
  }
}
```

별도 상세 페이지가 없는 항목은 자동으로 `pages/api-detail.html`을 사용합니다. 따라서 새 카테고리를 추가하면 초보자용 설명 페이지와 DOCX 개발 매뉴얼 다운로드 흐름도 자동으로 적용됩니다.

## 다음 개발 단계

- 실제 API 카탈로그 DB 설계
- OpenAPI / Swagger 자동 파서
- Playwright 기반 Developer Portal 크롤러
- 검색 엔진 연동
- AI 요약 및 예제 코드 생성
- API 비교기
- Force Graph 관계도
- 사용자 즐겨찾기와 메모
- 실시간 API 상태 및 변경 이력
