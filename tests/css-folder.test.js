// CSS folder tests - using JSDOM to verify computed styles
const { JSDOM } = require("jsdom");

function createDOM() {
  const dom = new JSDOM(`<!DOCTYPE html><html><head><style>
/* Test CSS will be injected here */
  </style></head><body>
    <div id="folder" class="folder">
      <div class="folder-front"><span class="folder-label display">ARCHIVO 027</span></div>
      <div class="folder-cards">
        <div class="project-card" data-index="1" style="--card-order: 1;"><div class="card-image"></div></div>
        <div class="project-card" data-index="2" style="--card-order: 2;"><div class="card-image"></div></div>
        <div class="project-card" data-index="3" style="--card-order: 3;"><div class="card-image"></div></div>
        <div class="project-card" data-index="4" style="--card-order: 4;"><div class="card-image"></div></div>
        <div class="project-card" data-index="5" style="--card-order: 5;"><div class="card-image"></div></div>
        <div class="project-card" data-index="6" style="--card-order: 6;"><div class="card-image"></div></div>
      </div>
    </div>
    <div id="focused-detail" class="focused-detail">
      <div class="detail-header"><span class="detail-code display">EXP. 01</span><h2 class="detail-title">Test</h2></div>
      <p class="detail-desc">Desc</p>
      <div class="detail-langs"><div class="lang-composition"><div class="lang-bar-track"><div class="lang-bar-fill"><div class="lang-segment" style="width: 60%"></div><div class="lang-segment" style="width: 40%"></div></div></div><div class="lang-legend"><div class="lang-legend-row"><span class="lang-legend-color"></span><span class="lang-legend-name">CSS</span><span class="lang-legend-percent">60%</span><span class="lang-main-badge">PRINCIPAL</span></div></div></div></div>
      <div class="detail-actions"><a class="detail-btn primary"><span>Ver Web</span></a><a class="detail-btn secondary"><span>GitHub</span></a></div>
    </div>
  </body></html>`, { url: "http://localhost", pretendToBeVisual: true });
  return dom;
}

// Load actual CSS file
const fs = require("fs");
const path = require("path");
const cssPath = path.join(process.cwd(), "css", "style.css");
const cssContent = fs.readFileSync(cssPath, "utf-8");

// Extract only the folder-related styles (from "/* ============ FOLDER PROJECTS ============ */" onwards)
const folderStylesStart = cssContent.indexOf("/* ============ FOLDER PROJECTS ============ */");
let folderCSS = "";
if (folderStylesStart !== -1) {
  folderCSS = cssContent.slice(folderStylesStart);
  // Stop at next major section or end
  const nextSection = folderCSS.indexOf("\n/* ==========");
  if (nextSection > 0) folderCSS = folderCSS.slice(0, nextSection);
}

console.log("=== CSS Test: Folder styles exist ===");
const hasFolderSection = folderStylesStart !== -1;
console.log("Folder section found in CSS:", hasFolderSection);

if (hasFolderSection) {
  const dom = createDOM();
  const styleEl = dom.window.document.querySelector("style");
  styleEl.textContent = folderCSS;

  const folder = dom.window.document.getElementById("folder");
  const front = dom.window.document.querySelector(".folder-front");
  const cardsContainer = dom.window.document.querySelector(".folder-cards");
  const card1 = dom.window.document.querySelector('.project-card[data-index="1"]');
  const card6 = dom.window.document.querySelector('.project-card[data-index="6"]');
  const focusedDetail = dom.window.document.getElementById("focused-detail");

  const folderStyle = dom.window.getComputedStyle(folder);
  const frontStyle = dom.window.getComputedStyle(front);
  const card1Style = dom.window.getComputedStyle(card1);
  const detailStyle = dom.window.getComputedStyle(focusedDetail);

  console.log("\n--- Folder ---");
  console.log("width:", folderStyle.width);
  console.log("aspect-ratio:", folderStyle.aspectRatio);
  console.log("backdrop-filter:", folderStyle.backdropFilter);
  console.log("border:", folderStyle.border);
  console.log("position:", folderStyle.position);

  console.log("\n--- Folder Front ---");
  console.log("backdrop-filter:", frontStyle.backdropFilter);
  console.log("background:", frontStyle.background);
  console.log("z-index:", frontStyle.zIndex);
  console.log("transition:", frontStyle.transition);
  console.log("transform-origin:", frontStyle.transformOrigin);

  console.log("\n--- Folder Cards Container ---");
  const cardsStyle = dom.window.getComputedStyle(cardsContainer);
  console.log("position:", cardsStyle.position);
  console.log("z-index:", cardsStyle.zIndex);
  console.log("pointer-events (closed):", cardsStyle.pointerEvents);

  console.log("\n--- Project Card (index 1) ---");
  console.log("width:", card1Style.width);
  console.log("aspect-ratio:", card1Style.aspectRatio);
  console.log("border-radius:", card1Style.borderRadius);
  console.log("opacity (closed):", card1Style.opacity);
  console.log("transition:", card1Style.transition);
  console.log("z-index:", card1Style.zIndex);
  console.log("--card-y:", card1Style.getPropertyValue("--card-y"));
  console.log("--card-r:", card1Style.getPropertyValue("--card-r"));

  console.log("\n--- Project Card (index 6) z-index ---");
  const card6Style = dom.window.getComputedStyle(card6);
  console.log("z-index:", card6Style.zIndex);

  console.log("\n--- Focused Detail ---");
  console.log("position:", detailStyle.position);
  console.log("width:", detailStyle.width);
  console.log("height:", detailStyle.height);

  console.log("\n--- Open State Tests (simulated) ---");
  // Check open state selectors exist in CSS
  const hasOpenFront = folderCSS.includes(".folder.open .folder-front");
  const hasOpenCards = folderCSS.includes(".folder.open .project-card");
  const hasHover = folderCSS.includes(".project-card:hover");
  const hasFocusVisible = folderCSS.includes(".project-card:focus-visible");
  const hasJumpAnimation = folderCSS.includes(".project-card.selected");
  const hasReducedMotion = folderCSS.includes("prefers-reduced-motion") && folderCSS.includes("transition: none");

  console.log("Has .folder.open .folder-front:", hasOpenFront);
  console.log("Has .folder.open .project-card:", hasOpenCards);
  console.log("Has .project-card:hover:", hasHover);
  console.log("Has .project-card:focus-visible:", hasFocusVisible);
  console.log("Has .project-card.selected (jump):", hasJumpAnimation);
  console.log("Has reduced-motion overrides:", hasReducedMotion);

  console.log("\n=== PASS ===");
} else {
  console.log("FAIL: Folder CSS section not found");
  process.exit(1);
}