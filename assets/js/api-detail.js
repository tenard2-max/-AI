(function () {
  const params = new URLSearchParams(window.location.search);
  const context = {
    category: params.get("category") || "API",
    group: params.get("group") || "General",
    api: params.get("api") || "API 후보",
  };

  window.downloadApiDetailManual = function () {
    const markdown = `# ${context.api} 개발 매뉴얼

## 개요

${context.category} > ${context.group} 항목의 개발 매뉴얼입니다.

## Cursor 개발 프롬프트

이 API를 사용하는 웹앱을 만들어줘. 프론트엔드는 백엔드만 호출하고, 백엔드는 환경변수 인증키로 외부 API를 호출하게 해줘.
`;

    if (!window.ApiUniverseDocx?.downloadMarkdownAsDocx) {
      alert("DOCX 생성기가 아직 로드되지 않았습니다. 페이지를 새로고침한 뒤 다시 눌러주세요.");
      return;
    }

    window.ApiUniverseDocx.downloadMarkdownAsDocx({
      filename: `${slugify(context.api)}-api-manual.docx`,
      title: `${context.api} 개발 매뉴얼`,
      markdown,
    });
  };

  const guide = createGuide(context);
  const sampleUrl = `${guide.baseUrl}?apiKey=YOUR_API_KEY&query=sample`;

  window.downloadApiDetailManual = function () {
    downloadDocxManual();
  };

  document.title = `${context.api} | API Universe Dashboard`;
  setText("#pageBrand", context.api);
  setText("#breadcrumbText", `API Universe > ${context.category} > ${context.group}`);
  setText("#apiTitle", `${context.api} 사용 가이드`);
  setText("#apiDescription", guide.description);
  setText("#useCaseIntro", guide.useCaseIntro);
  setText("#requestExplanation", guide.requestExplanation);
  setValue("#baseUrl", guide.baseUrl);
  setText("#curlExample", `curl "${sampleUrl}"`);
  setText(
    "#jsExample",
    `const response = await fetch("${sampleUrl}");\nconst data = await response.json();\nconsole.log(data);`,
  );
  setText(
    "#pythonExample",
    `import requests\n\nurl = "${guide.baseUrl}"\nparams = {"apiKey": "YOUR_API_KEY", "query": "sample"}\ndata = requests.get(url, params=params, timeout=10).json()\nprint(data)`,
  );

  renderSummary();
  renderUseCases();
  renderSteps();
  renderEndpointConcepts();

  document.querySelector("#buildUrl").addEventListener("click", buildUrl);
  document.querySelector("#downloadDoc").addEventListener("click", downloadDocxManual);
  document.querySelector("#downloadDocTop").addEventListener("click", downloadDocxManual);

  function createGuide(item) {
    const categoryGuides = {
      교통: {
        baseUrl: "https://api.example.com/transport/search",
        useCases: ["실시간 이동 정보 앱", "노선/정류소 검색", "도착 예정 시간 알림"],
        analysis: "위치, 시간, 노선 ID처럼 자주 바뀌는 값을 파라미터로 보내는 경우가 많습니다.",
        endpoints: [
          ["GET", "/transport/search", "검색어, 위치, 시간 조건으로 교통 데이터를 조회합니다."],
          ["GET", "/transport/status", "현재 운행 상태나 실시간 위치 데이터를 조회합니다."],
        ],
      },
      금융: {
        baseUrl: "https://api.example.com/finance/query",
        useCases: ["계좌/거래 조회", "시세 모니터링", "결제/정산 자동화"],
        analysis: "보안과 인증이 가장 중요하며, 운영 전 테스트 환경과 권한 범위를 반드시 확인해야 합니다.",
        endpoints: [
          ["GET", "/finance/products", "상품, 시세, 계좌, 거래 같은 금융 데이터를 조회합니다."],
          ["GET", "/finance/limits", "호출 한도, 권한 범위, 사용 가능 기능을 확인합니다."],
        ],
      },
      AI: {
        baseUrl: "https://api.example.com/ai/generate",
        useCases: ["텍스트 생성", "문서 요약", "챗봇/Agent 개발"],
        analysis: "입력 토큰, 출력 토큰, 모델별 비용, 응답 지연 시간을 함께 비교해야 합니다.",
        endpoints: [
          ["POST", "/ai/generate", "프롬프트를 보내고 모델의 응답을 생성합니다."],
          ["GET", "/ai/models", "사용 가능한 모델 목록, 가격, 기능을 조회합니다."],
        ],
      },
      지도: {
        baseUrl: "https://api.example.com/maps/search",
        useCases: ["주소 검색", "지도 표시", "경로 탐색"],
        analysis: "지도 API는 좌표계, 호출량, 클라이언트 키 제한을 먼저 이해하는 것이 중요합니다.",
        endpoints: [
          ["GET", "/maps/geocode", "주소를 위도/경도 좌표로 변환합니다."],
          ["GET", "/maps/routes", "출발지와 목적지 사이의 경로를 조회합니다."],
        ],
      },
      의료: {
        baseUrl: "https://api.example.com/health/query",
        useCases: ["의료기관 검색", "의약품 정보 조회", "공공 보건 데이터 분석"],
        analysis: "개인정보와 의료 규제를 고려하고, 공공 통계 데이터와 개인 의료정보를 구분해야 합니다.",
        endpoints: [
          ["GET", "/health/facilities", "의료기관, 약국, 공공 보건 시설 정보를 조회합니다."],
          ["GET", "/health/statistics", "질병, 처방, 공공 보건 통계 데이터를 조회합니다."],
        ],
      },
      부동산: {
        baseUrl: "https://api.example.com/real-estate/search",
        useCases: ["실거래가 조회", "지도 기반 매물 분석", "지역별 가격 추세 분석"],
        analysis: "법정동 코드, 날짜 범위, 건물 유형 같은 파라미터를 정확히 맞추는 것이 핵심입니다.",
        endpoints: [
          ["GET", "/real-estate/transactions", "지역과 기간을 기준으로 실거래가 데이터를 조회합니다."],
          ["GET", "/real-estate/regions", "법정동 코드와 지역 목록을 조회합니다."],
        ],
      },
      "실물자산 및 원자재 데이터": {
        baseUrl: "https://api.example.com/resource-intelligence/query",
        useCases: ["원자재 가격 모니터링", "공급망 위험 분석", "국가별 자원 의존도 분석"],
        analysis: "가격, 재고, 생산량, 수출입량을 함께 봐야 실제 경제 흐름을 이해할 수 있습니다.",
        endpoints: [
          ["GET", "/resources/prices", "원자재, 에너지, 농산물의 가격 데이터를 조회합니다."],
          ["GET", "/resources/supply-risk", "국가별 생산량, 수출입량, 공급망 위험도를 조회합니다."],
        ],
      },
    };

    const fallback = {
      baseUrl: "https://api.example.com/v1/search",
      useCases: ["데이터 검색", "업무 자동화", "대시보드 연동"],
      analysis: "공식 문서에서 인증 방식, 요청 파라미터, 응답 예시를 먼저 확인하세요.",
      endpoints: [
        ["GET", "/v1/search", "검색어 또는 ID를 기준으로 필요한 데이터를 조회합니다."],
        ["GET", "/v1/detail", "선택한 항목의 상세 데이터를 조회합니다."],
      ],
    };

    const matched = categoryGuides[item.category] || fallback;

    return {
      ...matched,
      description: `${item.api}는 ${item.category} > ${item.group} 영역에서 사용할 수 있는 API 후보입니다. 이 페이지는 30년차 AI 강사가 초보 개발자에게 설명하듯, 이 API를 어디에 쓰고 어떻게 호출하며 어떤 점을 조심해야 하는지 순서대로 안내합니다.`,
      useCaseIntro: `${item.api}를 사용하면 ${item.group} 관련 데이터를 앱, 웹서비스, 자동화 도구, 분석 대시보드에 연결할 수 있습니다. 처음에는 작은 샘플 요청을 성공시키고, 그 다음 검색 조건과 응답 필드를 늘려가는 방식으로 학습하세요.`,
      requestExplanation: `요청 URL은 API 서버와 대화하기 위한 문장입니다. 사람은 "${item.api} 데이터가 필요해"라고 말하지만, 컴퓨터는 정해진 주소와 파라미터로만 요청할 수 있습니다. 그래서 base URL은 서버 위치, endpoint는 사용할 기능, query parameter는 검색 조건, API Key는 출입증 역할을 합니다. 이 구조를 이해하면 어떤 API 문서를 보더라도 "주소는 어디인가, 필수 입력값은 무엇인가, 응답은 어떤 모양인가"를 빠르게 찾을 수 있습니다.`,
    };
  }

  function renderSummary() {
    const summary = [
      `카테고리: ${context.category}`,
      `세부영역: ${context.group}`,
      `API 후보: ${context.api}`,
      "권장 학습 순서: 개념 이해 > 인증키 준비 > 샘플 요청 > 응답 분석 > 앱 연결",
    ];

    document.querySelector("#summaryList").innerHTML = summary.map((item) => `<li>${item}</li>`).join("");
  }

  function renderUseCases() {
    document.querySelector("#useCaseGrid").innerHTML = guide.useCases
      .map(
        (useCase) => `
          <article>
            <h3>${useCase}</h3>
            <p>${context.api} 데이터를 활용해 ${useCase} 기능을 구현할 수 있습니다.</p>
          </article>
        `,
      )
      .join("");
  }

  function renderSteps() {
    const steps = [
      ["공식 문서 확인", "제공기관, 요금, 인증 방식, 호출 제한을 먼저 확인합니다."],
      ["인증키 발급", "ServiceKey, API Key, OAuth 등 필요한 인증 정보를 준비합니다."],
      ["샘플 요청 실행", "가장 단순한 endpoint를 호출해 정상 응답을 확인합니다."],
      ["응답 구조 분석", "필요한 필드, 에러 코드, 페이지네이션 방식을 정리합니다."],
      ["앱에 연결", "백엔드에서 API를 호출하고 프론트엔드에는 필요한 데이터만 전달합니다."],
    ];

    document.querySelector("#stepTimeline").innerHTML = steps
      .map(
        ([title, body], index) => `
          <article>
            <span>${String(index + 1).padStart(2, "0")}</span>
            <h3>${title}</h3>
            <p>${body}</p>
          </article>
        `,
      )
      .join("");
  }

  function renderEndpointConcepts() {
    const grid = document.querySelector("#endpointConceptGrid");
    const explanation = document.querySelector("#endpointConceptExplanation");

    grid.innerHTML = guide.endpoints
      .map(
        ([method, path, summary], index) => `
          <article class="category-card endpoint-card${index === 0 ? " selected" : ""}" data-endpoint-index="${index}" tabindex="0" role="button">
            <span class="method">${method}</span>
            <h4>${path}</h4>
            <p>${summary}</p>
          </article>
        `,
      )
      .join("");

    grid.querySelectorAll("[data-endpoint-index]").forEach((card) => {
      card.addEventListener("click", () => selectEndpointConcept(Number(card.dataset.endpointIndex)));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") selectEndpointConcept(Number(card.dataset.endpointIndex));
      });
    });

    selectEndpointConcept(0);

    function selectEndpointConcept(index) {
      const [method, path, summary] = guide.endpoints[index];
      grid.querySelectorAll("[data-endpoint-index]").forEach((card) => {
        card.classList.toggle("selected", Number(card.dataset.endpointIndex) === index);
      });

      explanation.innerHTML = `
        <h3>${method} ${path}</h3>
        <p>${summary}</p>
        <div class="explanation-grid">
          <article>
            <h4>왜 이 카드가 필요한가?</h4>
            <p>API 문서에는 여러 endpoint가 나열됩니다. 초보자는 먼저 "내가 원하는 기능이 어느 endpoint인지"를 고르는 연습이 필요합니다. 이 카드는 그 선택 과정을 화면에서 직접 연습하도록 만든 것입니다.</p>
          </article>
          <article>
            <h4>${method}의 의미</h4>
            <p>${method === "GET" ? "GET은 서버에 이미 있는 정보를 조회하는 방식입니다. 검색, 목록 조회, 상세 조회처럼 데이터를 읽는 기능에 주로 사용합니다." : "POST는 서버에 요청 내용을 본문으로 보내 결과를 생성하거나 작업을 실행할 때 사용합니다. AI 생성 API처럼 입력 내용이 길거나 복잡한 경우 자주 쓰입니다."}</p>
          </article>
          <article>
            <h4>실무에서 확인할 것</h4>
            <p>공식 문서에서 필수 파라미터, 인증 방식, 응답 예시, 에러 코드, 호출 제한을 반드시 확인하세요. 이 다섯 가지가 실제 개발 속도를 결정합니다.</p>
          </article>
        </div>
      `;
    }
  }

  function buildUrl() {
    const baseUrl = document.querySelector("#baseUrl").value.trim() || guide.baseUrl;
    const apiKey = document.querySelector("#apiKey").value.trim() || "YOUR_API_KEY";
    const query = document.querySelector("#queryValue").value.trim() || "sample";
    const url = `${baseUrl}?apiKey=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}`;

    setText("#resultUrl", url);
  }

  function downloadDocxManual() {
    const markdown = safeCreateMarkdownDoc();
    const filename = `${slugify(context.api)}-api-manual.docx`;

    try {
      if (!window.ApiUniverseDocx?.downloadMarkdownAsDocx) {
        throw new Error("DOCX generator is not loaded");
      }

      window.ApiUniverseDocx.downloadMarkdownAsDocx({
        filename,
        title: `${context.api} 개발 매뉴얼`,
        markdown,
      });
    } catch (error) {
      console.error("DOCX download failed", error);
      alert("DOCX 파일 생성에 실패했습니다. Ctrl+F5로 새로고침한 뒤 다시 시도해주세요.");
    }
  }

  function safeCreateMarkdownDoc() {
    try {
      return createMarkdownDoc();
    } catch (error) {
      console.error("Manual markdown generation failed", error);
      return `# ${context.api} 개발 매뉴얼

## 1. 개요

${context.api}는 ${context.category} > ${context.group} 영역의 API 후보입니다.

## 2. Cursor 개발 프롬프트

이 문서를 기준으로 ${context.api}를 사용하는 웹앱을 만들어줘.

요구사항:
1. 사용자가 검색어 또는 ID를 입력할 수 있어야 한다.
2. 백엔드는 환경변수의 인증키로 외부 API를 호출해야 한다.
3. 프론트엔드에는 인증키가 노출되면 안 된다.
4. 로딩, 에러, 빈 결과 상태를 모두 구현해줘.

## 3. 완료 기준

- 검색 입력 UI
- 백엔드 프록시
- API 응답 표시
- 보안 처리
`;
    }
  }

  function createMarkdownDoc() {
    return `# ${context.api} 개발 매뉴얼

이 문서는 Cursor를 이용해 **${context.api} 기반 기능 또는 웹앱**을 개발할 수 있도록 만든 초보자용 실전 매뉴얼입니다.

목표는 API 개념 설명에서 끝나는 것이 아니라, Cursor에 이 문서를 전달했을 때 프로젝트 구조, 백엔드 호출 방식, 프론트엔드 화면, 보안 주의사항까지 이어서 개발할 수 있도록 돕는 것입니다.

---

## 1. 만들 기능의 목표

${guide.description}

사용자는 이 API를 이용해 다음 유형의 기능을 만들 수 있습니다.

${guide.useCases.map((item) => `- ${item}`).join("\n")}

---

## 2. 분류

- 카테고리: ${context.category}
- 세부영역: ${context.group}
- API 후보: ${context.api}
- 권장 개발 방식: 프론트엔드에서 직접 외부 API를 호출하지 않고, 백엔드 프록시를 통해 호출
- 권장 백엔드: FastAPI
- 권장 프론트엔드: Next.js, 정적 HTML, 또는 사용 중인 웹 프레임워크

---

## 3. 초보자 핵심 개념

API는 다른 서버의 기능을 내 앱에서 빌려 쓰는 방법입니다.

사용자는 화면에서 버튼을 누르거나 검색어를 입력하지만, 실제 앱은 다음 흐름으로 동작합니다.

\`\`\`text
사용자 입력
  -> 프론트엔드가 내 백엔드에 요청
  -> 백엔드가 외부 API에 인증키와 파라미터를 붙여 요청
  -> 외부 API가 JSON 또는 XML 응답 반환
  -> 백엔드가 필요한 데이터만 정리
  -> 프론트엔드가 카드, 표, 지도, 차트로 표시
\`\`\`

중요한 원칙:

- 인증키는 프론트엔드에 넣지 않습니다.
- 공식 문서의 endpoint, parameter, response schema를 확인합니다.
- 처음에는 가장 작은 샘플 요청을 성공시키는 것에 집중합니다.
- 응답 구조를 확인한 뒤 UI를 설계합니다.

---

## 4. 초보자 사용 순서

1. 공식 문서에서 인증 방식과 요금 확인
2. API Key 또는 ServiceKey 발급
3. 가장 단순한 endpoint로 샘플 요청 실행
4. 응답 JSON/XML 구조 분석
5. 백엔드에서 API 호출 후 프론트엔드에 연결

---

## 5. Cursor 개발 프롬프트

Cursor 채팅창에 아래 프롬프트를 넣고 개발을 시작할 수 있습니다.

\`\`\`text
이 문서를 기준으로 ${context.api}를 사용하는 웹앱을 만들어줘.

요구사항:
1. 사용자가 검색어 또는 ID를 입력할 수 있어야 한다.
2. 프론트엔드는 내 백엔드 API만 호출해야 한다.
3. 백엔드는 환경변수 API_SERVICE_KEY 또는 PROVIDER_API_KEY를 사용해 외부 API를 호출해야 한다.
4. 인증키가 프론트엔드 코드나 GitHub에 노출되면 안 된다.
5. 응답 결과를 초보자가 이해하기 쉬운 카드 UI로 보여줘.
6. 로딩, 에러, 빈 결과 상태를 모두 구현해줘.
7. API 응답 필드가 없을 때 앱이 죽지 않도록 기본값을 처리해줘.
8. 코드에는 초보자가 이해할 수 있는 주석을 필요한 곳에만 달아줘.
\`\`\`

---

## 6. 권장 프로젝트 구조

\`\`\`text
${slugify(context.api)}-app
├─ backend
│  ├─ main.py
│  ├─ services
│  │  └─ external_api.py
│  └─ .env
├─ frontend
│  ├─ index.html
│  ├─ styles.css
│  └─ app.js
└─ README.md
\`\`\`

Next.js를 사용할 경우:

\`\`\`text
${slugify(context.api)}-app
├─ frontend
│  ├─ app
│  │  └─ page.tsx
│  └─ components
│     └─ ApiSearchPanel.tsx
├─ backend
│  ├─ main.py
│  └─ services
│     └─ external_api.py
└─ README.md
\`\`\`

---

## 7. 환경변수 설계

\`\`\`env
PROVIDER_API_KEY=YOUR_API_KEY
PROVIDER_BASE_URL=${guide.baseUrl}
\`\`\`

주의:

- `.env` 파일은 GitHub에 올리지 않습니다.
- `.gitignore`에 `.env`를 추가합니다.
- 프론트엔드 JavaScript 또는 React 코드에 실제 인증키를 쓰지 않습니다.

\`\`\`gitignore
.env
node_modules/
__pycache__/
.next/
\`\`\`

---

## 8. 예시 요청 URL

\`\`\`text
${guide.baseUrl}?apiKey=YOUR_API_KEY&query=sample
\`\`\`

읽는 법:

- \`${guide.baseUrl}\`: API 서버 또는 백엔드 프록시 주소
- \`apiKey=YOUR_API_KEY\`: 인증 정보
- \`query=sample\`: 사용자가 입력한 검색어나 조회 조건

---

## 9. FastAPI 백엔드 예시

\`\`\`py
import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="${context.api} Proxy")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/search")
async def search_api(query: str = Query(..., min_length=1)) -> dict[str, Any]:
    api_key = os.getenv("PROVIDER_API_KEY")
    base_url = os.getenv("PROVIDER_BASE_URL", "${guide.baseUrl}")

    if not api_key:
        raise HTTPException(status_code=500, detail="PROVIDER_API_KEY is not configured")

    params = {
        "apiKey": api_key,
        "query": query,
    }

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(base_url, params=params)

    if response.status_code >= 400:
        raise HTTPException(status_code=response.status_code, detail="External API request failed")

    return response.json()
\`\`\`

실행:

\`\`\`bash
uvicorn main:app --reload
\`\`\`

---

## 10. Curl 예시

\`\`\`bash
curl "${guide.baseUrl}?apiKey=YOUR_API_KEY&query=sample"
\`\`\`

내 백엔드 프록시를 테스트할 때:

\`\`\`bash
curl "http://localhost:8000/api/search?query=sample"
\`\`\`

Curl은 앱 화면을 만들기 전에 API 연결이 되는지 확인하는 가장 빠른 도구입니다.

---

## 11. JavaScript 예시

\`\`\`js
const form = document.querySelector("#searchForm");
const input = document.querySelector("#queryInput");
const result = document.querySelector("#result");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = input.value.trim();
  if (!query) {
    result.textContent = "검색어 또는 ID를 입력하세요.";
    return;
  }

  result.textContent = "조회 중입니다...";

  try {
    const response = await fetch(\`http://localhost:8000/api/search?query=\${encodeURIComponent(query)}\`);

    if (!response.ok) {
      throw new Error("API 요청에 실패했습니다.");
    }

    const data = await response.json();
    result.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    result.textContent = \`오류: \${error.message}\`;
  }
});
\`\`\`

JavaScript는 사용자가 버튼을 누르거나 검색어를 입력했을 때 백엔드 API를 호출하고 화면을 갱신하는 역할을 합니다.

---

## 12. Python 예시

\`\`\`py
import requests

url = "http://localhost:8000/api/search"
params = {"query": "sample"}
data = requests.get(url, params=params, timeout=10).json()
print(data)
\`\`\`

Python은 API 응답을 수집, 저장, 분석, 리포트 생성, AI 분석 파이프라인에 연결할 때 유용합니다.

---

## 13. 응답 데이터 처리 전략

처음부터 완벽한 UI를 만들려고 하지 마세요.

권장 순서:

1. 응답 전체를 JSON으로 출력합니다.
2. 실제로 필요한 필드를 찾습니다.
3. 필드가 없을 때 기본값을 정합니다.
4. 카드 UI나 표 UI로 변환합니다.
5. 에러 응답과 빈 결과를 처리합니다.

예시:

\`\`\`js
function normalizeItem(item) {
  return {
    title: item.title || item.name || "제목 없음",
    description: item.description || item.summary || "설명 없음",
    source: item.provider || item.source || "제공기관 정보 없음",
  };
}
\`\`\`

---

## 14. 화면 상태 설계

반드시 다음 상태를 구현하세요.

| 상태 | 설명 |
| --- | --- |
| 초기 | 사용자가 아직 검색하지 않은 상태 |
| 로딩 | API 요청 중 |
| 성공 | 결과가 있는 상태 |
| 빈 결과 | 요청은 성공했지만 표시할 데이터가 없는 상태 |
| 에러 | 인증 실패, 네트워크 실패, 서버 오류 |

---

## 15. 강사 코멘트

${guide.analysis}

운영 서비스에서는 인증키를 프론트엔드에 직접 노출하지 말고 백엔드 서버에서 안전하게 관리하세요.

---

## 16. 완료 기준

이 API 연동이 완료되었다고 판단하려면 다음이 되어야 합니다.

- 사용자가 검색어 또는 ID를 입력할 수 있음
- 프론트엔드가 내 백엔드 API를 호출함
- 백엔드가 환경변수의 인증키로 외부 API를 호출함
- 인증키가 프론트엔드에 노출되지 않음
- 로딩/성공/빈 결과/에러 상태가 구현됨
- 응답 데이터가 사람이 읽을 수 있는 UI로 표시됨
- README에 실행 방법과 환경변수 설명이 있음

---

## 17. 요청 URL을 읽는 법

요청 URL은 서버 주소, 기능 주소, 검색 조건, 인증 정보로 이루어져 있습니다. 초보자는 긴 URL을 한 번에 외우려고 하지 말고 `base URL`, `endpoint`, `parameter`, `API Key`로 나누어 읽으면 됩니다.
`;
  }

  function setText(selector, value) {
    document.querySelector(selector).textContent = value;
  }

  function setValue(selector, value) {
    document.querySelector(selector).value = value;
  }

  function slugify(value) {
    return String(value)
      .toLowerCase()
      .replace(/[^a-z0-9가-힣]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
})();
