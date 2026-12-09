/* =====================================================================
   VIEW — Everything that draws to the screen. No app logic here.
   ===================================================================== */

const View = {

  reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,

  els: {
    screens: {},
    topNavItems: [],
    expedientesGrid: null,
    projectDetailPanel: null,
    wipe: null,
    skillsBody: null,
    aboutPaper: null,
    detailModal: null,
    modalTitle: null,
    modalTag: null,
    modalMeta: null,
    modalBody: null,
    modalClose: null,
    contactForm: null,
    formStatus: null,
    siteTitle: null,
    nextSection: null
  },

  init() {
    // Cache DOM elements after DOM is ready
    this.els.expedientesGrid = document.getElementById("expedientes-grid");
    this.els.projectDetailPanel = document.getElementById("project-detail-panel");
    this.els.wipe = document.getElementById("wipe");
    this.els.skillsBody = document.getElementById("skills-body");
    this.els.aboutPaper = document.getElementById("about-paper");
    this.els.detailModal = document.getElementById("detail-modal");
    this.els.modalTitle = document.getElementById("modal-title");
    this.els.modalTag = document.getElementById("modal-tag");
    this.els.modalMeta = document.getElementById("modal-meta");
    this.els.modalBody = document.getElementById("modal-body");
    this.els.modalClose = document.querySelector(".modal-close");
    this.els.contactForm = document.getElementById("contact-form");
    this.els.formStatus = document.getElementById("form-status");
    this.els.siteTitle = document.getElementById("site-title");
    this.els.nextSection = document.getElementById("next-section");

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
    if (s[name]) {
      s[name].classList.add("active");
      s[name].scrollTop = 0;
    }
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
    if (w) {
      w.classList.remove("go"); void w.offsetWidth;
      w.classList.add("go");
    }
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

  /* ---------- Expedientes Grid ---------- */
  renderExpedientes(projects) {
    // Always query DOM directly to avoid stale cache issues
    const grid = document.getElementById("expedientes-grid");
    if (!grid) {
      console.error("renderExpedientes: #expedientes-grid not found in DOM");
      return;
    }
    if (!projects || !projects.length) {
      console.error("renderExpedientes: no projects data", projects);
      return;
    }

    // Ensure grid is visible
    grid.style.display = "grid";
    grid.style.visibility = "visible";
    grid.style.opacity = "1";

    grid.innerHTML = projects.map((p, i) => `
      <article class="expediente" data-code="${p.code}" data-index="${p.index}" style="--card-order: ${i + 1};" tabindex="0" role="button" aria-label="${p.name}">
        <div class="expediente-thumb" style="background-image: url('${p.thumbnail}');" aria-hidden="true"></div>
        <div class="expediente-overlay" aria-hidden="true"></div>
        <div class="expediente-content">
          <h3 class="expediente-name">${p.name}</h3>
          <div class="expediente-tech">
            ${p.languages.map(lang => `<span style="color: ${Model.getLanguageColor(lang.name)}; border-color: ${Model.getLanguageColor(lang.name)}">${lang.name}</span>`).join('')}
          </div>
        </div>
        <div class="expediente-peek" role="region" aria-label="Vista previa de ${p.name}">
          <p class="peek-desc">${p.description}</p>
          <div class="peek-langs">
            ${p.languages.map(lang => {
              const langColor = Model.getLanguageColor(lang.name);
              const textColor = langColor === '#f1e05a' ? '#1a1a1a' : '#ffffff';
              return `
              <div class="peek-lang-row">
                <span class="peek-lang-color" style="background: ${langColor}"></span>
                <span class="peek-lang-name" style="color: ${langColor}">${lang.name}</span>
                <span class="peek-lang-percent" style="color: ${langColor}">${lang.percent}%</span>
              </div>
              `;
            }).join('')}
          </div>
        </div>
      </article>
    `).join("");
  },

  renderExpedienteDetail(project) {
    const panel = this.els.projectDetailPanel;
    if (!panel || !project) return;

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

    panel.setAttribute("aria-busy", "true");
    panel.setAttribute("aria-labelledby", "detail-title");

    requestAnimationFrame(() => {
      panel.querySelector(".detail-content").innerHTML = `
        <div class="detail-header">
          <span class="detail-code display" id="detail-title">EXP. ${project.code}</span>
          <button class="detail-close" aria-label="Cerrar detalle">×</button>
        </div>
        <div class="detail-body">
          <h2 class="detail-title">${project.name}</h2>
          <p class="detail-desc">${project.description}</p>
          <div class="detail-langs">${langsHtml}</div>
          <div class="detail-actions">
            ${demoBtn}
            ${githubBtn}
          </div>
          <div class="detail-meta">
            <span class="detail-exp">EXP. ${project.code}</span>
          </div>
        </div>
      `;
      panel.removeAttribute("aria-busy");

      // Bind close button
      const closeBtn = panel.querySelector(".detail-close");
      if (closeBtn) {
        closeBtn.onclick = () => Controller.closeExpedienteDetail();
      }
    });
  },

  showExpedienteDetail(project, triggerElement) {
    const panel = this.els.projectDetailPanel || document.getElementById("project-detail-panel");
    if (!panel) return;

    // Ensure panel structure exists
    if (!panel.querySelector(".detail-content")) {
      panel.innerHTML = `
        <div class="detail-backdrop" tabindex="-1"></div>
        <div class="detail-content"></div>
      `;
    }

    this.renderExpedienteDetail(project);
    panel.hidden = false;
    // Force reflow then add open class for animation
    requestAnimationFrame(() => {
      panel.classList.add("open");
      // Trap focus in panel
      const focusable = panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusable.length) focusable[0].focus();
    });

    // Store trigger element for focus restoration
    this.els.lastTriggerElement = triggerElement;
  },

  hideExpedienteDetail() {
    const panel = this.els.projectDetailPanel || document.getElementById("project-detail-panel");
    if (!panel) return;

    panel.classList.remove("open");

    // Wait for transition then hide
    const onTransitionEnd = () => {
      panel.hidden = true;
      panel.removeEventListener("transitionend", onTransitionEnd);
      // Restore focus to trigger element
      if (this.els.lastTriggerElement) {
        this.els.lastTriggerElement.focus({ preventScroll: true });
        this.els.lastTriggerElement = null;
      }
    };
    panel.addEventListener("transitionend", onTransitionEnd);
    // Fallback in case transitionend doesn't fire
    setTimeout(onTransitionEnd, 400);
  },

  /* ---------- Skills Screen ---------- */
  renderSkills(skillBars) {
    const skillsBody = this.els.skillsBody || document.getElementById("skills-body");
    if (!skillsBody) return;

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
    skillsBody.innerHTML = html;

    // Animate bars
    requestAnimationFrame(() => {
      skillsBody.querySelectorAll(".fill").forEach(fill => {
        const target = fill.style.getPropertyValue("--target");
        fill.style.width = target;
      });
    });
  },

  /* ---------- Detail Modal ---------- */
  openProjectModal(project) {
    const modalTag = this.els.modalTag || document.getElementById("modal-tag");
    const modalTitle = this.els.modalTitle || document.getElementById("modal-title");
    const modalMeta = this.els.modalMeta || document.getElementById("modal-meta");
    const modalBody = this.els.modalBody || document.getElementById("modal-body");
    const detailModal = this.els.detailModal || document.getElementById("detail-modal");
    const modalClose = this.els.modalClose || document.querySelector(".modal-close");
    if (!modalTag || !modalTitle || !modalMeta || !modalBody || !detailModal) return;

    modalTag.textContent = "PROYECTO";
    modalTitle.textContent = project.name;
    modalMeta.innerHTML = `
      <span><span class="meta-label">LENGUAJE</span><span class="meta-value">${project.language || 'Web'}</span></span>
      <span><span class="meta-label">ESTRELLAS</span><span class="meta-value">★ ${project.stars || 0}</span></span>
      <span><span class="meta-label">ACTUALIZADO</span><span class="meta-value">${project.updated ? new Date(project.updated).toLocaleDateString('es-ES') : '—'}</span></span>
    `;

    const demoBtn = project.demoUrl ? `
        <a class="cv-btn" href="${project.demoUrl}" target="_blank" rel="noopener" style="background:var(--red);color:var(--ivory);">
          <span>Ver página ↗</span>
        </a>
      ` : '';

    modalBody.innerHTML = `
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

    detailModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  },

  closeModal() {
    const detailModal = this.els.detailModal || document.getElementById("detail-modal");
    if (!detailModal) return;
    detailModal.hidden = true;
    document.body.style.overflow = "";
  },

  /* ---------- Form Status ---------- */
  showFormStatus(message, isError = false) {
    const formStatus = this.els.formStatus || document.getElementById("form-status");
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.style.color = isError ? "var(--red)" : "var(--ivory)";
  },

  clearFormStatus() {
    const formStatus = this.els.formStatus || document.getElementById("form-status");
    if (!formStatus) return;
    formStatus.textContent = "";
  },

  setFormSubmitting(submitting) {
    const contactForm = this.els.contactForm || document.getElementById("contact-form");
    if (!contactForm) return;
    const btn = contactForm.querySelector(".form-send");
    if (btn) {
      btn.disabled = submitting;
      const span = btn.querySelector("span");
      if (span) span.textContent = submitting ? "Enviando..." : "Enviar ➤";
    }
  }
};