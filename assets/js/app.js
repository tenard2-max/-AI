(function () {
  const data = window.API_UNIVERSE_DATA;
  const treeEl = document.querySelector("#tree");
  const searchInput = document.querySelector("#searchInput");
  const breadcrumbEl = document.querySelector("#breadcrumb");
  const categoryDetailEl = document.querySelector("#categoryDetail");
  const childGridEl = document.querySelector("#childGrid");
  const detailPanelEl = document.querySelector("#detailPanel");

  const registry = new Map();

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-manual-download]");
    if (!trigger) return;

    event.preventDefault();
    event.stopPropagation();
    downloadManualFromElement(trigger);
  });

  window.downloadApiUniverseManualFromButton = function (button) {
    downloadManualFromElement(button);
  };

  data.categories.forEach((category) => {
    registry.set(category.id, { ...category, type: "category", parent: null });
    category.children.forEach((child) => {
      const childNode = {
        ...child,
        type: "child",
        parent: category,
        description: child.description || `${category.name} 영역의 세부 API 후보입니다.`,
        children: [],
      };
      registry.set(child.id, childNode);

      const apiNodes = (child.apis || []).length
        ? child.apis.map((api) => ({
          ...api,
          type: "api",
          parent: childNode,
          category,
          children: [],
          providers: [api.provider],
          group: childNode.name,
        }))
        : (child.providers || []).map((provider) => createVirtualApiNode(childNode, category, provider));

      childNode.apis = apiNodes;
      apiNodes.forEach((apiNode) => {
        registry.set(apiNode.id, apiNode);
      });
    });
  });

  function getSelectedId() {
    const hash = decodeURIComponent(window.location.hash.replace("#", ""));
    if (registry.has(hash)) return hash;
    return "public-data";
  }

  function includesTerm(item, term) {
    const haystack = [
      item.name,
      item.description,
      ...(item.providers || []),
      ...((item.children || []).flatMap((child) => [
        child.name,
        ...(child.providers || []),
        ...((child.apis || []).flatMap((api) => [api.name, api.provider, api.description])),
      ])),
      ...((item.apis || []).flatMap((api) => [api.name, api.provider, api.description])),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(term.toLowerCase());
  }

  function renderTree() {
    const selectedId = getSelectedId();
    const term = searchInput.value.trim();
    treeEl.innerHTML = "";

    data.categories.forEach((category) => {
      const categoryMatches = !term || includesTerm(category, term);
      const matchingChildren = category.children.filter((child) => !term || includesTerm(child, term));

      if (!categoryMatches && matchingChildren.length === 0) return;

      treeEl.appendChild(createTreeButton(category, selectedId, false));

      const childrenToRender = term ? matchingChildren : category.children;
      childrenToRender.forEach((child) => {
        treeEl.appendChild(createTreeButton(child, selectedId, true));
        const childNode = registry.get(child.id);
        const apiNodes = childNode?.apis || [];
        const apisToRender = term ? apiNodes.filter((api) => includesTerm(api, term)) : apiNodes;

        apisToRender.forEach((api) => {
          treeEl.appendChild(createTreeButton(api, selectedId, "api"));
        });
      });
    });
  }

  function createTreeButton(item, selectedId, isChild) {
    const button = document.createElement("button");
    const levelClass = isChild === "api" ? " api" : isChild ? " child" : "";
    button.type = "button";
    button.className = `tree-item${levelClass}${selectedId === item.id ? " active" : ""}`;
    button.setAttribute("data-id", item.id);
    button.innerHTML = `
      <span>${isChild === "api" ? "└ " : isChild ? "↳ " : `${item.icon || "•"} `}${item.name}</span>
      <span class="tree-count">${getItemCount(item)}</span>
    `;
    button.addEventListener("click", () => {
      selectItem(item.id);
    });
    return button;
  }

  function getItemCount(item) {
    if (item.apis) return item.apis.length;
    if (item.children) return item.children.length;
    if (item.endpoints) return item.endpoints.length;
    return (item.providers || []).length;
  }

  function createVirtualApiNode(childNode, category, provider) {
    const params = new URLSearchParams({
      category: category.name,
      group: childNode.name,
      api: provider,
    });
    return {
      id: `${childNode.id}-${slugify(provider)}`,
      name: provider,
      provider: `${category.name} / ${childNode.name}`,
      country: category.name === "국가공공데이터" || category.name === "교통" ? "KR" : "Global",
      authType: "API Key / ServiceKey",
      pricing: "무료/유료 확인 필요",
      protocols: ["REST"],
      type: "api",
      parent: childNode,
      category,
      group: childNode.name,
      children: [],
      providers: [provider],
      description: `${provider}는 ${category.name} > ${childNode.name} 영역에서 사용할 수 있는 API 후보입니다. 공식 문서, 인증 방식, 요청 파라미터, 응답 구조를 확인해 실제 서비스 개발에 연결할 수 있습니다.`,
      links: {
        usePage: `./pages/api-detail.html?${params.toString()}`,
        docDownload: "inline-docx",
      },
      endpoints: [
        {
          method: "GET",
          path: `/${slugify(childNode.name)}/${slugify(provider)}/search`,
          summary: `${provider} 관련 데이터를 검색하거나 조회하는 기본 endpoint 예시입니다.`,
        },
        {
          method: "GET",
          path: `/${slugify(childNode.name)}/${slugify(provider)}/detail`,
          summary: `${provider}에서 선택한 항목의 상세 데이터를 조회하는 endpoint 예시입니다.`,
        },
      ],
    };
  }

  function selectItem(id) {
    if (!registry.has(id)) return;
    history.replaceState(null, "", `#${encodeURIComponent(id)}`);
    render();
    document.querySelector("#catalog").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function render() {
    const selected = registry.get(getSelectedId());
    renderTree();
    renderMain(selected);
    renderDetailPanel(selected);
  }

  function renderMain(item) {
    const parent = item.parent;
    breadcrumbEl.textContent =
      item.type === "api"
        ? `API Universe > ${item.category.name} > ${parent.name} > ${item.name}`
        : parent
          ? `API Universe > ${parent.name} > ${item.name}`
          : `API Universe > ${item.name}`;

    categoryDetailEl.innerHTML = `
      <h3>${item.icon || item.category?.icon || parent?.icon || "API"} ${item.name}</h3>
      <p>${item.description}</p>
      <div class="meta-row">
        ${createMetaPills(item)}
      </div>
      ${item.type === "api" ? createApiActions(item) : createLearningActions(item)}
    `;

    const children = item.children || [];
    if (item.type === "api") {
      childGridEl.innerHTML = createEndpointCards(item);
      return;
    }

    if (children.length === 0) {
      childGridEl.innerHTML = createProviderCards(item);
      bindApiCards();
      return;
    }

    childGridEl.innerHTML = children
      .map(
        (child) => {
          const learningUrl = createLearningUrl(child);

          return `
          <article class="category-card" data-card-id="${child.id}" tabindex="0" role="button">
            <h4>${child.name}</h4>
            <p>${(child.providers || []).slice(0, 4).join(" · ")}</p>
            <div class="card-actions">
              <a href="${learningUrl}">학습 페이지</a>
              ${createManualDownloadLink({
                name: `${child.name} API 카테고리`,
                category: item.name,
                group: child.name,
                description: child.description || `${item.name} > ${child.name} 영역의 API 개발 매뉴얼입니다.`,
              }, "개발 매뉴얼")}
            </div>
          </article>
        `;
        },
      )
      .join("");

    childGridEl.querySelectorAll("[data-card-id]").forEach((card) => {
      const id = card.getAttribute("data-card-id");
      card.addEventListener("click", (event) => {
        if (event.target.closest("a, button, [data-manual-download]")) return;
        selectItem(id);
      });
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") selectItem(id);
      });
    });
  }

  function bindApiCards() {
    childGridEl.querySelectorAll("[data-card-id]").forEach((card) => {
      const id = card.getAttribute("data-card-id");
      card.addEventListener("click", (event) => {
        if (event.target.closest("a, button, [data-manual-download]")) return;
        if (registry.has(id)) {
          selectItem(id);
          return;
        }

        const usePage = card.querySelector("a")?.getAttribute("href");
        if (usePage) window.location.href = usePage;
      });
      card.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        if (registry.has(id)) {
          selectItem(id);
          return;
        }

        const usePage = card.querySelector("a")?.getAttribute("href");
        if (usePage) window.location.href = usePage;
      });
    });
  }

  function createProviderCards(item) {
    if (item.apis?.length) {
      return item.apis
        .map((api) => {
          const manualApi = {
            ...api,
            category: item.parent?.name || item.category?.name || item.name,
            group: item.name,
          };

          return `
            <article class="category-card api-card" data-card-id="${api.id}" tabindex="0" role="button">
              <h4>${api.name}</h4>
              <p>${api.description}</p>
              <div class="card-actions">
                ${api.links?.usePage ? `<a href="${api.links.usePage}">API 사용 페이지</a>` : ""}
                ${api.links?.docDownload ? createManualDownloadLink(manualApi, "개발 매뉴얼") : ""}
              </div>
            </article>
          `;
        })
        .join("");
    }

    return (item.providers || [])
      .map((provider) => {
        const virtualApi = createVirtualApi(item, provider);

        return `
          <article class="category-card api-card" data-card-id="${virtualApi.id}" tabindex="0" role="button">
            <h4>${provider}</h4>
            <p>${item.name} 관련 API 후보입니다. 초보자용 사용 설명, 인증 방식, 예제 코드, 수집 대상 DOC를 확인할 수 있습니다.</p>
            <div class="card-actions">
              <a href="${virtualApi.links.usePage}">사용 페이지</a>
              ${createManualDownloadLink({
                name: provider,
                category: categoryFromItem(item).name,
                group: item.name,
                description: `${item.name} 관련 API 후보입니다.`,
              }, "개발 매뉴얼")}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function createVirtualApi(item, provider) {
    const category = item.parent || item.category || item;
    const params = new URLSearchParams({
      category: category.name,
      group: item.name,
      api: provider,
    });

    return {
      id: `${item.id}-${slugify(provider)}`,
      links: {
        usePage: `./pages/api-detail.html?${params.toString()}`,
        docDownload: "inline-docx",
      },
    };
  }

  function slugify(value) {
    return String(value)
      .toLowerCase()
      .replace(/[^a-z0-9가-힣]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function createMetaPills(item) {
    const values =
      item.type === "api"
        ? [item.provider, item.country, item.authType, item.pricing, ...(item.protocols || [])]
        : (item.providers || []).slice(0, 12);

    return values.filter(Boolean).map((value) => `<span class="pill">${value}</span>`).join("");
  }

  function createApiActions(api) {
    return `
      <div class="api-actions">
        ${api.links?.usePage ? `<a class="button primary" href="${api.links.usePage}">API 사용 페이지 열기</a>` : ""}
        ${api.links?.docDownload ? createManualDownloadLink(api, "개발 매뉴얼 다운로드", "button ghost") : ""}
        ${api.links?.officialDocs ? `<a class="button ghost" href="${api.links.officialDocs}" target="_blank" rel="noreferrer">공식 문서</a>` : ""}
      </div>
    `;
  }

  function createLearningActions(item) {
    const url = createLearningUrl(item);
    const category = item.parent || item;

    return `
      <div class="api-actions">
        <a class="button primary" href="${url}">학습 페이지 열기</a>
        ${createManualDownloadLink({
          name: `${item.name} API 카테고리`,
          category: category.name,
          group: item.parent ? item.name : "전체",
          description: item.description,
        }, "개발 매뉴얼 다운로드", "button ghost")}
      </div>
    `;
  }

  function createManualDownloadLink(item, label, className = "") {
    const category = item.category?.name || item.category || categoryFromItem(item).name || "API";
    const group = item.group || item.parent?.name || item.name || "General";
    const apiName = item.name || "API 개발 매뉴얼";
    const description = item.description || `${apiName}를 이용해 개발 가능한 API 연동 기능입니다.`;

    return `<button type="button" class="${className || "manual-link"}" data-manual-download data-manual-category="${escapeAttribute(category)}" data-manual-group="${escapeAttribute(group)}" data-manual-api="${escapeAttribute(apiName)}" data-manual-description="${escapeAttribute(description)}" onclick="window.downloadApiUniverseManualFromButton(this)">${label}</button>`;
  }

  function categoryFromItem(item) {
    return item.category || item.parent || item;
  }

  function downloadManualFromElement(element) {
    const context = {
      category: element.dataset.manualCategory || "API",
      group: element.dataset.manualGroup || "General",
      api: element.dataset.manualApi || "API 개발 매뉴얼",
      description: element.dataset.manualDescription || "API 연동 기능을 개발하기 위한 매뉴얼입니다.",
    };
    const markdown = createDashboardManualMarkdown(context);

    try {
      if (!window.ApiUniverseDocx?.downloadMarkdownAsDocx) {
        throw new Error("DOCX generator is not loaded");
      }

      window.ApiUniverseDocx.downloadMarkdownAsDocx({
        filename: `${slugify(context.api)}-api-manual.docx`,
        title: `${context.api} 개발 매뉴얼`,
        markdown,
      });
    } catch (error) {
      console.error("Dashboard DOCX download failed", error);
      alert("DOCX 생성기가 로드되지 않았습니다. 페이지를 새로고침한 뒤 다시 시도해주세요.");
    }
  }

  function createDashboardManualMarkdown(context) {
    return `# ${context.api} 개발 매뉴얼

## 1. 개요

${context.description}

이 문서는 Cursor를 이용해 ${context.category} > ${context.group} 영역의 ${context.api} 연동 기능을 실제로 개발하기 위한 DOCX 매뉴얼입니다.

## 2. 개발 목표

- 사용자가 검색어 또는 ID를 입력한다.
- 프론트엔드는 내 백엔드 API만 호출한다.
- 백엔드는 환경변수에 저장된 인증키로 외부 API를 호출한다.
- 응답 결과를 카드, 표, 지도, 차트 등 사용자가 이해하기 쉬운 UI로 표시한다.
- 로딩, 에러, 빈 결과 상태를 모두 처리한다.

## 3. Cursor 개발 프롬프트

이 문서를 기준으로 ${context.api}를 사용하는 웹앱을 만들어줘.

요구사항:
1. 사용자가 검색어 또는 ID를 입력할 수 있어야 한다.
2. 프론트엔드는 백엔드 프록시 API만 호출해야 한다.
3. 백엔드는 환경변수 PROVIDER_API_KEY를 사용해 외부 API를 호출해야 한다.
4. 인증키가 프론트엔드나 GitHub에 노출되면 안 된다.
5. 응답 결과는 초보자가 이해하기 쉬운 카드 UI로 보여줘.
6. 로딩, 에러, 빈 결과 상태를 모두 구현해줘.

## 4. 권장 프로젝트 구조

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

## 5. FastAPI 백엔드 예시

\`\`\`py
import os
import httpx
from fastapi import FastAPI, HTTPException, Query

app = FastAPI(title="${context.api} Proxy")

@app.get("/api/search")
async def search_api(query: str = Query(..., min_length=1)):
    api_key = os.getenv("PROVIDER_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="PROVIDER_API_KEY is not configured")

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get("https://api.example.com/search", params={"apiKey": api_key, "query": query})

    if response.status_code >= 400:
        raise HTTPException(status_code=response.status_code, detail="External API request failed")

    return response.json()
\`\`\`

## 6. 프론트엔드 예시

\`\`\`js
const response = await fetch("http://localhost:8000/api/search?query=sample");
const data = await response.json();
console.log(data);
\`\`\`

## 7. 보안 원칙

- 인증키는 프론트엔드에 넣지 않는다.
- .env 파일은 GitHub에 올리지 않는다.
- 백엔드에서만 외부 API를 호출한다.
- 호출 실패와 빈 결과를 사용자에게 친절하게 보여준다.

## 8. 완료 기준

- 검색 입력 UI가 있다.
- 백엔드 프록시가 동작한다.
- 인증키가 노출되지 않는다.
- 결과 UI가 표시된다.
- 로딩, 에러, 빈 결과 상태가 있다.
`;
  }

  function escapeAttribute(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function createLearningUrl(item) {
    const category = item.parent || item;
    const params = new URLSearchParams({
      category: category.name,
      group: item.parent ? item.name : "전체",
      api: `${item.name} API 카테고리`,
    });

    return `./pages/api-detail.html?${params.toString()}`;
  }

  function createEndpointCards(api) {
    return (api.endpoints || [])
      .map(
        (endpoint) => `
          <article class="category-card endpoint-card" onclick="window.location.href='${api.links.usePage}'" tabindex="0" role="button">
            <span class="method">${endpoint.method}</span>
            <h4>${endpoint.path}</h4>
            <p>${endpoint.summary}</p>
            <p class="helper-text">이 endpoint를 자세히 배우려면 카드를 클릭해 API 사용 페이지로 이동하세요.</p>
          </article>
        `,
      )
      .join("");
  }

  function renderDetailPanel(item) {
    const parent = item.category || item.parent || item;
    detailPanelEl.innerHTML = `
      <h3>상세 구조</h3>
      <div class="detail-group">
        <h4>카탈로그 필드</h4>
        <ul class="detail-list">
          ${data.commonFields.map((field) => `<li>${field}</li>`).join("")}
        </ul>
      </div>
      <div class="detail-group">
        <h4>문서 수집 대상</h4>
        <ul class="detail-list">
          ${data.commonCollectionTargets.map((target) => `<li>${target}</li>`).join("")}
        </ul>
      </div>
      <div class="detail-group">
        <h4>수집 항목</h4>
        <ul class="detail-list">
          ${data.documentFields.map((field) => `<li>${field}</li>`).join("")}
        </ul>
      </div>
      <div class="detail-group">
        <h4>${parent.name} 추천 분석</h4>
        <ul class="detail-list">
          ${getAnalysisItems(parent.id).map((field) => `<li>${field}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  function getAnalysisItems(categoryId) {
    if (categoryId === "real-asset") {
      return [
        "원자재 가격 변동 원인 분석",
        "공급망 리스크 분석",
        "곡물가격 예측",
        "에너지 수급 전망",
        "희토류 공급 위험 분석",
        "국가별 자원 의존도 분석",
      ];
    }

    if (categoryId === "ai") {
      return ["모델 가격 비교", "컨텍스트 길이 비교", "SDK 품질 비교", "예제 코드 생성", "API 추천"];
    }

    if (categoryId === "maps") {
      return ["지오코딩 품질 비교", "지도 타일 가격 비교", "경로 탐색 기능 비교", "SDK 지원 비교"];
    }

    if (categoryId === "finance") {
      return ["인증 방식 비교", "요금/한도 비교", "실시간성 비교", "보안 요구사항 요약"];
    }

    return ["API 설명 자동 생성", "인증 방법 요약", "Python 예제 생성", "JavaScript 예제 생성", "Curl 예제 생성"];
  }

  searchInput.addEventListener("input", renderTree);
  window.addEventListener("hashchange", render);
  render();
})();
