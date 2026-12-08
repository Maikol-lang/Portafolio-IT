/* =====================================================================
   VIEW — Everything that draws to the screen. No app logic here.
   ===================================================================== */

const View = {

  reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,

  els: {
    screens: {},
    topNavItems: [],
    projectDetail: document.getElementById("project-detail"),
    folderMount: document.getElementById("folder-mount"),
    folder: null,
    folderCards: null,
    focusedDetail: null,
    wipe: document.getElementById("wipe"),
    skillsBody: document.getElementById("skills-body"),
    aboutPaper: document.getElementById("about-paper"),
    detailModal: document.getElementById("detail-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalTag: document.getElementById("modal-tag"),
    modalMeta: document.getElementById("modal-meta"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.querySelector(".modal-close"),
    contactForm: document.getElementById("contact-form"),
    formStatus: document.getElementById("form-status"),
    siteTitle: document.getElementById("site-title"),
    nextSection: document.getElementById("next-section")
  },

  init() {
    document.querySelectorAll(".screen").forEach(s => {
      this.els.screens[s.id.replace("screen-", "")] = s;
    });

    this.els.topNavItems = [...document.querySelectorAll(".top-nav-item")];

    document.body.classList.add("loaded");

    // Force show home screen immediately
    this.showInitialScreen();
  },

  /* ---------- Screens & Navigation ---------- */
  showScreen(name) {
    const s = this.els.screens;
    Object.values(s).forEach(sc => sc.classList.remove("active"));
    s[name].classList.add("active");
    s[name].scrollTop = 0;
    document.body.dataset.screen = name;
  },

  setNavSelection(screenName) {
    this.els.topNavItems.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.target === screenName);
    });
  },

  setCapsuleSelection(index) {
    this.els.capsuleSelectorItems.forEach(btn => {
      btn.setAttribute("aria-selected", parseInt(btn.dataset.index) === index);
    });
  },

  // Diagonal wipe
  wipe(swap, done) {
    if (this.reducedMotion) { swap(); done(); return; }
    const w = this.els.wipe;
    w.classList.remove("go"); void w.offsetWidth;
    w.classList.add("go");
    setTimeout(swap, 340);
    setTimeout(done, 720);
  },

  /* ---------- Sound ---------- */
  playSelect() {
    try {
      if (!this.els.sfx) {
        this.els.sfx = new Audio("assets/sfx/select.mp3");
        this.els.sfx.volume = 0.4;
      }
      this.els.sfx.currentTime = 0;
      const p = this.els.sfx.play();
      if (p && p.catch) p.catch(() => {});
    } catch {}
  },

  // Show initial screen
  showInitialScreen() {
    this.showScreen("home");
  },

  /* ---------- Folder Projects ---------- */
  renderFolder(projects) {
    const mount = this.els.folderMount;
    if (!mount) return;

    mount.innerHTML = `
      <div id="folder" class="folder" role="region" aria-label="Proyectos - ARCHIVO 027">
        <div class="folder-front">
          <span class="folder-label display">ARCHIVO 027</span>
        </div>
        <div class="folder-cards" id="folder-cards"></div>
      </div>
    `;

    this.els.folder = document.getElementById("folder");
    this.els.folderCards = document.getElementById("folder-cards");
    this.els.focusedDetail = null;

    // Render fanned projects inside
    this.renderFannedProjects(projects);
  },

  renderFannedProjects(projects) {
    const container = this.els.folderCards;
    if (!container) return;

    container.innerHTML = projects.map((p, i) => `
      <div class="project-card" data-index="${p.index}" role="button" tabindex="0" aria-label="${p.name}" style="--card-order: ${i + 1};">
        <div class="card-image" style="background-image: url('${p.thumbnail}'); background-size: cover; background-position: center;"></div>
      </div>
    `).join("");
  },

  renderFocusedDetail(project) {
    if (!project || !project.languages?.length) return;
    // Create or reuse focused detail panel
    if (!this.els.focusedDetail) {
      const folder = this.els.folder;
      if (!folder) return;
      folder.insertAdjacentHTML("afterend", `<div id="focused-detail" class="focused-detail" role="region" tabindex="0" aria-label="Detalle de ${project.name}"></div>`);
      this.els.focusedDetail = document.getElementById("focused-detail");
    } else {
      this.els.focusedDetail?.setAttribute("aria-label", `Detalle de ${project.name}`);
    }

    const container = this.els.focusedDetail;
    if (!container) return;

    // Find main language (highest percentage)
    const mainLang = project.languages.reduce((max, lang) => lang.percent > max.percent ? lang : max);

    // Build single continuous segmented bar (GitHub-style)
    const segmentsHtml = project.languages.map(lang => {
      const langColor = Model.getLanguageColor(lang.name);
      return `<div class="lang-segment" style="width: ${lang.percent}%; background: ${langColor}; ${lang.percent > 0 ? 'min-width: 2px;' : 'display:none;'}"></div>`;
    }).join("");

    // Build legend rows
    const legendHtml = project.languages.map(lang => {
      const langColor = Model.getLanguageColor(lang.name);
      const textColor = langColor === '#f1e05a' ? '#1a1a1a' : '#ffffff';
      return `
      <div class="lang-legend-row">
        <span class="lang-legend-color" style="background: ${langColor}"></span>
        <span class="lang-legend-name" style="color: ${langColor}">${lang.name}</span>
        <span class="lang-legend-percent" style="color: ${langColor}">${lang.percent}%</span>
        ${lang === mainLang ? `<span class="lang-main-badge" style="background: ${langColor}; color: ${textColor}">PRINCIPAL</span>` : ''}
      </div>
    `;
    }).join("");

    const langsHtml = `
      <div class="lang-composition">
        <div class="lang-bar-track">
          <div class="lang-bar-fill">${segmentsHtml}</div>
        </div>
        <div class="lang-legend">${legendHtml}</div>
      </div>
    `;

    const demoBtn = project.demoUrl ? `
      <a class="detail-btn primary" href="${project.demoUrl}" target="_blank" rel="noopener">
        <span>Ver Web</span>
      </a>
    ` : '';

    const githubBtn = `
      <a class="detail-btn secondary" href="${project.url}" target="_blank" rel="noopener">
        <span>GitHub</span>
      </a>
    `;

    container.setAttribute("aria-busy", "true");
    container.setAttribute("aria-labelledby", "focused-detail-title");

    requestAnimationFrame(() => {
      container.innerHTML = `
        <div class="detail-header">
          <span class="detail-code display" id="focused-detail-title">EXP. ${project.code}</span>
          <h2 class="detail-title">${project.name}</h2>
        </div>
        <p class="detail-desc">${project.description}</p>
        <div class="detail-langs">${langsHtml}</div>
        <div class="detail-actions">
          ${demoBtn}
          ${githubBtn}
        </div>
        <div class="detail-meta">
          <span class="detail-exp">EXP. ${project.code}</span>
        </div>
      `;
      container.removeAttribute("aria-busy");
    });
  },

  setFocusedProject(index) {
    const cards = this.els.folderCards?.querySelectorAll(".project-card");
    if (cards) {
      cards.forEach(c => c.setAttribute("aria-selected", parseInt(c.dataset.index) === index));
    }
    const project = Model.getArchivoProjectByIndex(index);
    if (project) this.renderFocusedDetail(project);
  },

  closeFolder() {
    if (this.els.folder) {
      this.els.folder.remove();
      this.els.folder = null;
    }
    if (this.els.focusedDetail) {
      this.els.focusedDetail.remove();
      this.els.focusedDetail = null;
    }
    this.els.folderCards = null;
  },

  /* ---------- Skills Screen ---------- */
  renderSkills(skillBars) {
    const grouped = {};
    for (const skill of skillBars) {
      if (!grouped[skill.category]) grouped[skill.category] = [];
      grouped[skill.category].push(skill);
    }

    let html = "";
    for (const [category, skills] of Object.entries(grouped)) {
      html += `
        <div class="skill-group">
          <h3>${category}</h3>
          ${skills.map((s, i) => `
            <div class="skill-row" style="--d:${i * 80}ms">
              <span class="name">${s.name}</span>
              <div class="skill-bar">
                <div class="fill" style="width:0%;--target:${s.level}%"></div>
              </div>
              <span class="lv">${s.level}</span>
            </div>
          `).join("")}
        </div>
      `;
    }
    this.els.skillsBody.innerHTML = html;

    // Animate bars
    requestAnimationFrame(() => {
      this.els.skillsBody.querySelectorAll(".fill").forEach(fill => {
        const target = fill.style.getPropertyValue("--target");
        fill.style.width = target;
      });
    });
  },

  /* ---------- Detail Modal ---------- */
  openProjectModal(project) {
    if (!this.els.modalTag || !this.els.modalTitle) return;
    this.els.modalTag.textContent = "PROYECTO";
    this.els.modalTitle.textContent = project.name;
    this.els.modalMeta.innerHTML = `
      <span><span class="meta-label">LENGUAJE</span><span class="meta-value">${project.language || 'Web'}</span></span>
      <span><span class="meta-label">ESTRELLAS</span><span class="meta-value">★ ${project.stars || 0}</span></span>
      <span><span class="meta-label">ACTUALIZADO</span><span class="meta-value">${project.updated ? new Date(project.updated).toLocaleDateString('es-ES') : '—'}</span></span>
    `;

    const demoBtn = project.demoUrl ? `
        <a class="cv-btn" href="${project.demoUrl}" target="_blank" rel="noopener" style="background:var(--red);color:var(--ivory);">
          <span>Ver página ↗</span>
        </a>
      ` : '';

    this.els.modalBody.innerHTML = `
      <section class="modal-section">
        <h3 class="modal-section-title">Descripción</h3>
        <p>${project.description || "Sin descripción disponible."}</p>
      </section>
      <section class="modal-section">
        <h3 class="modal-section-title">Enlaces</h3>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${demoBtn}
          <a class="cv-btn" href="${project.url}" target="_blank" rel="noopener" style="background:var(--base);color:var(--ivory);border-color:var(--border-bright);">
            <span>Ver en GitHub ↗</span>
          </a>
        </div>
      </section>
    `;

    this.els.detailModal.hidden = false;
    document.body.style.overflow = "hidden";
    this.els.modalClose.focus();
  },

  closeModal() {
    this.els.detailModal.hidden = true;
    document.body.style.overflow = "";
  },

  /* ---------- Form Status ---------- */
  showFormStatus(message, isError = false) {
    if (!this.els.formStatus) return;
    this.els.formStatus.textContent = message;
    this.els.formStatus.style.color = isError ? "var(--red)" : "var(--ivory)";
  },

  clearFormStatus() {
    if (!this.els.formStatus) return;
    this.els.formStatus.textContent = "";
  },

  setFormSubmitting(submitting) {
    const btn = this.els.contactForm?.querySelector(".form-send");
    if (btn) {
      btn.disabled = submitting;
      const span = btn.querySelector("span");
      if (span) span.textContent = submitting ? "Enviando..." : "Enviar ➤";
    }
  }
};