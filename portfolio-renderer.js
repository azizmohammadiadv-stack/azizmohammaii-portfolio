/* Responsive bilingual web presentation; original source decks remain unchanged. */
function portfolioLanguage() {
  return document.documentElement.lang === "fa" ? "fa" : "en";
}

function createNativePlate(slideNumber, inDialog = false) {
  const lang = portfolioLanguage();
  const entry = SLIDE_CONTENT[String(slideNumber)];
  if (!entry || !entry[lang]) throw new Error(`Missing localized slide ${slideNumber}`);
  const copy = entry[lang];
  const article = document.createElement("article");
  article.className = `native-plate${entry.assets.length ? "" : " native-plate-text"}`;
  article.dataset.slide = String(slideNumber);
  const layout = document.createElement("div");
  layout.className = "native-plate-layout";
  const text = document.createElement("div");
  text.className = "native-plate-copy";
  const eyebrow = document.createElement("p");
  eyebrow.className = "native-plate-eyebrow";
  eyebrow.textContent = copy.eyebrow;
  text.appendChild(eyebrow);
  const heading = document.createElement(inDialog ? "h2" : "h4");
  heading.className = "native-plate-title";
  heading.textContent = lang === "fa" ? copy.title.replace(/\s*\n\s*/g, " ") : copy.title;
  text.appendChild(heading);
  const body = document.createElement("div");
  body.className = "native-plate-body";
  copy.blocks.forEach(block => {
    const node = document.createElement("p");
    node.className = `native-block native-block-${block.kind}`;
    node.textContent = block.text;
    const websites = block.text.split("\n");
    if (websites.every(value => ["nikan.hospital", "ipd.nikan.hospital"].includes(value))) {
      node.replaceChildren();
      websites.forEach(host => {
        const link = document.createElement("a");
        link.href = `https://${host}/`;
        link.textContent = host;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "native-site-link";
        node.appendChild(link);
      });
      node.dir = "ltr";
    }
    if (/^[+\d\s.@_-]+$/.test(block.text)) node.dir = "ltr";
    body.appendChild(node);
  });
  text.appendChild(body);
  layout.appendChild(text);
  if (entry.assets.length) {
    const media = document.createElement("div");
    media.className = "native-plate-media";
    entry.assets.forEach((asset, index) => {
      const figure = document.createElement("figure");
      const image = document.createElement("img");
      image.src = asset.src;
      image.width = asset.width;
      image.height = asset.height;
      image.loading = inDialog ? "eager" : "lazy";
      image.decoding = "async";
      image.alt = asset.label?.[lang] || (lang === "fa" ? `تصویر ${index + 1}؛ ${copy.title}` : `Illustration ${index + 1}: ${copy.title}`);
      figure.appendChild(image);
      if (asset.label?.[lang]) {
        const label = document.createElement("figcaption");
        label.textContent = asset.label[lang];
        figure.appendChild(label);
      }
      media.appendChild(figure);
    });
    layout.appendChild(media);
  }
  article.appendChild(layout);
  if (!inDialog) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "native-plate-open";
    button.textContent = lang === "fa" ? "نمایش بزرگ‌تر" : "View larger";
    button.setAttribute("aria-label", `${button.textContent}: ${copy.title}`);
    button.addEventListener("click", () => openDeck(slideNumber));
    if (lang === "fa") text.appendChild(button);
    else article.appendChild(button);
  }
  return article;
}

function syncPortfolioLanguageLinks() {
  document.querySelectorAll(".lang-switch,.deck-language-switch").forEach(link => {
    const target = new URL(portfolioLanguage() === "fa" ? "index.html" : "index-fa.html", location.href);
    target.hash = location.hash;
    if (document.getElementById("deckModal")?.classList.contains("active")) {
      target.searchParams.set("slide", String(currentSlideIndex));
    }
    link.href = target.pathname + target.search + target.hash;
  });
}

/* Azki has one comprehensive case; the four deck pages remain a compact summary. */
function createAzkiCaseStudy() {
  const lang = portfolioLanguage();
  const copy = AZKI_CASE_STUDY[lang];
  const root = document.createElement("div");
  root.className = "azki-case-study";
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const section = (id, title) => {
    const node = make("section", "", "azki-case-section");
    node.id = `azki-${id}`;
    const heading = make("h3", title);
    heading.id = `${node.id}-title`;
    node.setAttribute("aria-labelledby", heading.id);
    node.appendChild(heading);
    root.appendChild(node);
    return node;
  };
  const illustration = (slideNumber) => {
    const asset = SLIDE_CONTENT[String(slideNumber)].assets[0];
    const figure = make("figure", "", "azki-case-illustration");
    const image = make("img");
    image.src = asset.src;
    image.width = asset.width;
    image.height = asset.height;
    image.alt = (lang === "fa" ? "تصویر مفهومی: " : "Concept illustration: ") + SLIDE_CONTENT[String(slideNumber)][lang].title;
    image.loading = "lazy";
    image.decoding = "async";
    figure.appendChild(image);
    figure.appendChild(make("figcaption", lang === "fa" ? "تصویر مفهومی" : "Concept illustration"));
    const button = make("button", lang === "fa" ? "نمایش بزرگ‌تر" : "View larger", "native-plate-open");
    button.type = "button";
    button.setAttribute("aria-label", button.textContent + ": " + SLIDE_CONTENT[String(slideNumber)][lang].title);
    button.addEventListener("click", () => openDeck(slideNumber));
    figure.appendChild(button);
    return figure;
  };
  const context = section("context", copy.contextTitle);
  const facts = make("dl", "", "azki-case-facts");
  [[lang === "fa" ? "عنوان سازمانی" : "Official role", copy.role, true],
   [lang === "fa" ? "دورهٔ ثبت‌شده" : "Recorded period", copy.period],
   [lang === "fa" ? "صنعت" : "Industry", copy.industry]].forEach(([label,value,ltr]) => {
    const row = make("div");
    row.appendChild(make("dt", label));
    const detail = make("dd");
    const isolated = make("bdi", value);
    if (ltr) isolated.dir = "ltr";
    if (lang === "fa" && label === "صنعت") {
      isolated.textContent = "فناوری بیمه";
      detail.appendChild(isolated);
      const market = make("bdi", "InsurTech / B2B / B2B2C");
      market.dir = "ltr";
      detail.appendChild(market);
    } else detail.appendChild(isolated);
    row.appendChild(detail);
    facts.appendChild(row);
  });
  context.appendChild(facts);
  const contextLayout = make("div", "", "azki-context-layout");
  contextLayout.appendChild(make("p", copy.context));
  contextLayout.appendChild(illustration(37));
  context.appendChild(contextLayout);
  section("challenge", copy.challengeTitle).appendChild(make("p", copy.challenge));
  const approach = section("approach", copy.approachTitle);
  approach.appendChild(make("p", copy.approach));
  approach.appendChild(make("blockquote", copy.quote));
  const streams = section("workstreams", copy.streamsTitle);
  copy.streams.forEach((stream,index) => {
    const article = make("article", "", "azki-workstream");
    article.appendChild(make("span",new Intl.NumberFormat(lang,{minimumIntegerDigits:2}).format(index+1),"azki-stream-number"));
    const text = make("div");
    text.appendChild(make("h4",stream.title));
    text.appendChild(make("p",stream.status,"azki-delivery-status"));
    text.appendChild(make("p",stream.body));
    article.appendChild(text);
    if (index < 3) {
      article.classList.add("azki-workstream-illustrated");
      article.appendChild(illustration(38 + index));
    }
    streams.appendChild(article);
  });
  const deliverables = section("deliverables",copy.deliverablesTitle);
  const list = make("dl","","azki-deliverables");
  copy.deliverables.forEach(([title,status]) => {
    const row = make("div");row.appendChild(make("dt",title));row.appendChild(make("dd",status));list.appendChild(row);
  });
  deliverables.appendChild(list);
  deliverables.appendChild(make("p",copy.evidence,"azki-evidence-note"));
  section("insights",copy.insightsTitle).appendChild(make("p",copy.insights));
  const capabilities = section("capabilities",copy.capabilitiesTitle);
  const skills = make("ul","","azki-capabilities");
  copy.capabilities.forEach(skill => skills.appendChild(make("li",skill)));
  capabilities.appendChild(skills);
  return root;
}
