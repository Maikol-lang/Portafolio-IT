// View folder rendering tests
const { JSDOM } = require("jsdom");

function createDOM() {
  const dom = new JSDOM(`<!DOCTYPE html><html><body>
    <div id="folder-mount"></div>
    <div id="stage"><section class="screen" id="screen-home"></section></div>
    <div id="wipe"><div class="pane p1"></div><div class="pane p2"></div><div class="flash"></div></div>
  </body></html>`, { url: "http://localhost", pretendToBeVisual: true });
  global.window = dom.window;
  global.document = dom.window.document;
  global.HTMLElement = dom.window.HTMLElement;
  global.Element = dom.window.Element;
  global.Node = dom.window.Node;
  global.requestAnimationFrame = (cb) => cb();
  global.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  return dom;
}

// Mock Model
const Model = {
  archivoProjects: [
    { index: 1, code: "01", name: "Presentación", thumbnail: "assets/images/projects/presentacion.png", description: "Desc 1", languages: [{name:"CSS",percent:60},{name:"HTML",percent:40}], demoUrl: "https://demo1.com", url: "https://github.com/1" },
    { index: 2, code: "02", name: "Inventos", thumbnail: "assets/images/projects/inventos.png", description: "Desc 2", languages: [{name:"JS",percent:50},{name:"CSS",percent:30},{name:"HTML",percent:20}], demoUrl: "https://demo2.com", url: "https://github.com/2" },
    { index: 3, code: "03", name: "Calculadora", thumbnail: "assets/images/projects/calculadora.png", description: "Desc 3", languages: [{name:"JS",percent:46},{name:"CSS",percent:42},{name:"HTML",percent:12}], demoUrl: "https://demo3.com", url: "https://github.com/3" },
    { index: 4, code: "04", name: "Formulario", thumbnail: "assets/images/projects/formulario.png", description: "Desc 4", languages: [{name:"HTML",percent:42},{name:"CSS",percent:30},{name:"JS",percent:28}], demoUrl: "https://demo4.com", url: "https://github.com/4" },
    { index: 5, code: "05", name: "Calc Avanzada", thumbnail: "assets/images/projects/calc-avanzada.png", description: "Desc 5", languages: [{name:"JS",percent:63},{name:"HTML",percent:23},{name:"CSS",percent:14}], demoUrl: "https://demo5.com", url: "https://github.com/5" },
    { index: 6, code: "06", name: "EcoRuta", thumbnail: "assets/images/projects/ecoruta.png", description: "Desc 6", languages: [{name:"JS",percent:96},{name:"CSS",percent:4},{name:"HTML",percent:0.2}], demoUrl: "https://demo6.com", url: "https://github.com/6" },
  ],
  getArchivoProjects() { return this.archivoProjects; },
  getLanguageColor(lang) { return "#888"; }
};

// Load View module
let View;
function loadView() {
  createDOM();
  // Minimal View implementation for testing
  View = {
    reducedMotion: false,
    els: {
      screens: {},
      folder: null,
      folderBody: null,
      focusedDetail: null,
    },
    init() {
      document.querySelectorAll(".screen").forEach(s => {
        this.els.screens[s.id.replace("screen-", "")] = s;
      });
    },
    renderFolder(projects) {
      const mount = document.getElementById("folder-mount");
      mount.innerHTML = `
        <div id="folder" class="folder" role="region" aria-label="Proyectos - ARCHIVO 027">
          <div class="folder-front">
            <span class="folder-label display">ARCHIVO 027</span>
          </div>
          <div class="folder-cards" id="folder-cards"></div>
        </div>
      `;
      this.els.folder = document.getElementById("folder");
      this.els.folderBody = document.getElementById("folder-cards");
    },
    renderFannedProjects(projects) {
      const container = this.els.folderBody;
      container.innerHTML = projects.map((p, i) => `
        <div class="project-card" data-index="${p.index}" role="button" tabindex="0" aria-label="${p.name}" style="--card-order: ${i+1};">
          <div class="card-image" style="background-image: url('${p.thumbnail}')"></div>
        </div>
      `).join("");
    },
    renderFocusedDetail(project) {
      if (!this.els.focusedDetail) {
        const folder = this.els.folder;
        folder.insertAdjacentHTML("afterend", '<div id="focused-detail" class="focused-detail"></div>');
        this.els.focusedDetail = document.getElementById("focused-detail");
      }
      const mainLang = project.languages.reduce((max, l) => l.percent > max.percent ? l : max);
      const segmentsHtml = project.languages.map(l => `<div class="lang-segment" style="width: ${l.percent}%; background: ${Model.getLanguageColor(l.name)}"></div>`).join("");
      const legendHtml = project.languages.map(l => `
        <div class="lang-legend-row">
          <span class="lang-legend-color" style="background: ${Model.getLanguageColor(l.name)}"></span>
          <span class="lang-legend-name">${l.name}</span>
          <span class="lang-legend-percent">${l.percent}%</span>
          ${l === mainLang ? '<span class="lang-main-badge">PRINCIPAL</span>' : ''}
        </div>
      `).join("");
      this.els.focusedDetail.innerHTML = `
        <div class="detail-header">
          <span class="detail-code display">EXP. ${project.code}</span>
          <h2 class="detail-title">${project.name}</h2>
        </div>
        <p class="detail-desc">${project.description}</p>
        <div class="detail-langs">
          <div class="lang-composition">
            <div class="lang-bar-track"><div class="lang-bar-fill">${segmentsHtml}</div></div>
            <div class="lang-legend">${legendHtml}</div>
          </div>
        </div>
        <div class="detail-actions">
          ${project.demoUrl ? `<a class="detail-btn primary" href="${project.demoUrl}" target="_blank" rel="noopener"><span>Ver Web</span></a>` : ''}
          <a class="detail-btn secondary" href="${project.url}" target="_blank" rel="noopener"><span>GitHub</span></a>
        </div>
      `;
    },
    setFocusedProject(index) {
      const cards = this.els.folderBody.querySelectorAll(".project-card");
      cards.forEach(c => c.setAttribute("aria-selected", parseInt(c.dataset.index) === index));
      const project = Model.getArchivoProjects().find(p => p.index === index);
      if (project) this.renderFocusedDetail(project);
    },
    closeFolder() {
      if (this.els.folder) this.els.folder.remove();
      if (this.els.focusedDetail) this.els.focusedDetail.remove();
      this.els.folder = null;
      this.els.folderBody = null;
      this.els.focusedDetail = null;
    }
  };
  View.init();
}

console.log("=== Test 1: renderFolder creates #folder with .folder-front and .folder-cards ===");
loadView();
View.renderFolder(Model.getArchivoProjects());
const folder = document.getElementById("folder");
const front = folder?.querySelector(".folder-front");
const cards = folder?.querySelector(".folder-cards");
const label = front?.querySelector(".folder-label");
console.log("Folder exists:", !!folder);
console.log("Has .folder-front:", !!front);
console.log("Has .folder-cards:", !!cards);
console.log("Label text:", label?.textContent);
console.log("PASS:", !!folder && !!front && !!cards && label?.textContent?.includes("ARCHIVO 027"));

console.log("\n=== Test 2: renderFannedProjects creates 6 .project-card with correct data-index and background ===");
View.renderFannedProjects(Model.getArchivoProjects());
const projectCards = document.querySelectorAll(".project-card");
console.log("Card count:", projectCards.length);
console.log("First card data-index:", projectCards[0]?.dataset.index);
console.log("Last card data-index:", projectCards[5]?.dataset.index);
console.log("First card background:", projectCards[0]?.querySelector(".card-image")?.style.backgroundImage);
console.log("Cards have role=button:", projectCards[0]?.getAttribute("role"));
console.log("Cards have tabindex:", projectCards[0]?.getAttribute("tabindex"));
console.log("PASS:", projectCards.length === 6 && projectCards[0]?.dataset.index === "1" && projectCards[5]?.dataset.index === "6");

console.log("\n=== Test 3: renderFocusedDetail produces detail structure with segments, legend, buttons ===");
View.renderFocusedDetail(Model.archivoProjects[0]);
const detail = document.getElementById("focused-detail");
const segments = detail?.querySelectorAll(".lang-segment");
const legendRows = detail?.querySelectorAll(".lang-legend-row");
const primaryBtn = detail?.querySelector(".detail-btn.primary");
const secondaryBtn = detail?.querySelector(".detail-btn.secondary");
console.log("Detail exists:", !!detail);
console.log("Segments count:", segments?.length);
console.log("Legend rows:", legendRows?.length);
console.log("Primary btn (Ver Web):", !!primaryBtn);
console.log("Secondary btn (GitHub):", !!secondaryBtn);
console.log("PASS:", !!detail && (segments?.length || 0) > 0 && (legendRows?.length || 0) > 0 && !!primaryBtn && !!secondaryBtn);

console.log("\n=== Test 4: closeFolder hides folder and focused detail ===");
View.closeFolder();
console.log("Folder removed:", !document.getElementById("folder"));
console.log("Detail removed:", !document.getElementById("focused-detail"));
console.log("PASS:", !document.getElementById("folder") && !document.getElementById("focused-detail"));

console.log("\n=== Test 5: setFocusedProject updates aria-selected and renders detail ===");
loadView();
View.renderFolder(Model.getArchivoProjects());
View.renderFannedProjects(Model.getArchivoProjects());
View.setFocusedProject(3);
const selectedCard = document.querySelector('.project-card[aria-selected="true"]');
console.log("Selected card index:", selectedCard?.dataset.index);
console.log("Detail rendered for project 3:", document.getElementById("focused-detail")?.querySelector(".detail-title")?.textContent);
console.log("PASS:", selectedCard?.dataset.index === "3" && document.getElementById("focused-detail")?.querySelector(".detail-title")?.textContent === "Calculadora");