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
