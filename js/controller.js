/* =====================================================================
   CONTROLLER — Listens to user, updates Model, tells View.
   ===================================================================== */

const Controller = {

  transitioning: false,
  audioUnlocked: false,
  currentProjectIndex: 1,
  stackInitialized: false,
  folderOpen: false,
  focusedProjectIndex: null,

  init() {
    View.init();

    this.bindNavigation();
    this.bindKeyboard();
    this.bindAudioUnlock();
    this.bindAudioButton();
    this.bindModal();
    this.bindContactForm();

    // Sync initial nav selection (Model defaults to home)
    View.setNavSelection(Model.state.screen);

    this.loadInitialData();
  },

  /* ---------- Data Loading ---------- */
  async loadInitialData() {
    try {
      await Model.loadAllData();
      // Initial renders - only skills; projects renders on navigation
      this.renderSkills();
    } catch (err) {
      if (err.message === "RATE_LIMITED") {
        console.warn("GitHub API rate limited, using featured projects only");
      } else {
        console.error("Failed to load data:", err);
      }
      this.renderSkills();
    }
  },

  /* ---------- Navigation ---------- */
  goTo(screen) {
    if (this.transitioning || screen === Model.state.screen) return;
    this.transitioning = true;
    this.play();

    // Close folder if leaving projects screen
    const wasProjects = Model.state.screen === "projects" && this.folderOpen;
    if (wasProjects && screen !== "projects") {
      View.closeFolder();
      this.folderOpen = false;
      this.focusedProjectIndex = null;
    }

    View.wipe(
      () => {
        Model.state.screen = screen;
        View.showScreen(screen);
        View.setNavSelection(screen);
        // Load screen-specific data
        if (screen === "projects") this.renderProjects();
        if (screen === "skills") this.renderSkills();
      },
      () => { this.transitioning = false; }
    );
  },

  selectNav(index) {
    const n = View.els.topNavItems.length;
    const next = (index + n) % n;
    const target = View.els.topNavItems[next].dataset.target;
    if (target !== Model.state.screen) this.play();
    this.goTo(target);
  },

  /* ---------- Projects Screen (Folder) ---------- */
  renderProjects() {
    // Entry point from navigation — opens the folder
    this.openFolder();
  },

  openFolder() {
    if (this.transitioning || this.folderOpen) return;
    this.transitioning = true;
    this.play();

    const projects = Model.getArchivoProjects();

    View.wipe(
      () => {
        Model.state.screen = "projects";
        View.showScreen("projects");
        View.setNavSelection("projects");
        View.renderFolder(projects);
        View.renderFannedProjects(projects);
        this.folderOpen = true;
        this.focusedProjectIndex = 1;
        const project = Model.getArchivoProjectByIndex(1);
        if (project) View.renderFocusedDetail(project);
        // Delegate click handlers on folder cards
        this.bindFolderCardHandlers();
        // Focus first card for keyboard navigation
        requestAnimationFrame(() => {
          const firstCard = View.els.folderCards?.querySelector('.project-card[data-index="1"]');
          if (firstCard) firstCard.focus();
        });
      },
      () => { this.transitioning = false; }
    );
  },

  closeFolder() {
    if (!this.folderOpen) return;
    this.play();
    View.closeFolder();
    this.folderOpen = false;
    this.focusedProjectIndex = null;
    // Focus back to PROYECTOS nav item
    const projectsNav = View.els.topNavItems?.find(btn => btn.dataset.target === "projects");
    if (projectsNav) projectsNav.focus();
    this.goTo("home");
  },

  bindFolderCardHandlers() {
    const folder = View.els.folder;
    if (!folder) return;

    // Remove existing handler
    folder.onclick = null;
    folder.onclick = (e) => {
      const card = e.target.closest(".project-card");
      if (card) {
        const index = parseInt(card.dataset.index);
        if (!isNaN(index)) {
          this.selectProject(index);
        }
      }
    };
  },

  selectProject(index) {
    if (index < 1 || index > 6) return;
    if (this.focusedProjectIndex === index) return;
    this.focusedProjectIndex = index;
    View.setFocusedProject(index);
    this.play();
    // Focus the detail panel for keyboard users
    requestAnimationFrame(() => {
      const detail = View.els.focusedDetail;
      if (detail) detail.focus({ preventScroll: true });
    });
  },

  navigatePeek(dir) {
    const max = 6;
    let next = this.focusedProjectIndex + dir;
    if (next < 1) next = max;
    if (next > max) next = 1;
    this.selectProject(next);
  },

  /* ---------- Skills Screen ---------- */
  renderSkills() {
    View.renderSkills(Model.getSkillBars());
  },

  /* ---------- Modal ---------- */
  bindModal() {
    View.els.modalClose.addEventListener("click", () => View.closeModal());
    View.els.detailModal.querySelector(".modal-backdrop").addEventListener("click", () => View.closeModal());
  },

  /* ---------- Contact Form ---------- */
  bindContactForm() {
    const form = View.els.contactForm;
    if (!form) return;

    // Reason chip selection handling
    const reasonChips = form.querySelectorAll(".reason-chip");
    const reasonValue = form.querySelector("#reason-value");
    const messageField = form.querySelector("textarea[name='message']");

    const placeholders = {
      patrocinio: "Cuéntame sobre tu propuesta de patrocinio o qué quieres aprender...",
      proyecto: "Describe tu proyecto web, alcance, tecnologías y timeline...",
      custom: "Explícame tu idea a medida, objetivos y necesidades específicas...",
      feedback: "Tu opinión, sugerencia o saludo es bienvenido..."
    };

    reasonChips.forEach(chip => {
      chip.addEventListener("click", () => {
        const reason = chip.dataset.reason;
        const radio = chip.querySelector("input[type='radio']");
        if (radio && !radio.checked) {
          radio.checked = true;
          if (reasonValue) reasonValue.value = reason;
          if (messageField) messageField.placeholder = placeholders[reason] || "";
          this.play(); // Play select sound
        }
      });
    });

    // Form submission
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(form);

      // Honeypot check
      if (formData.get("_honey")) return; // Bot detected, silently ignore

      View.setFormSubmitting(true);
      View.showFormStatus("ENVIANDO...");

      try {
        // Formspree endpoint
        const response = await fetch("https://formspree.io/f/mvkrgqyv", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            name: formData.get("name"),
            email: formData.get("email"),
            motivo: formData.get("asunto") || "Sin especificar",
            message: formData.get("message"),
            _subject: `Nuevo mensaje: ${formData.get("asunto") || "Contacto"}`,
            _replyto: formData.get("email")
          })
        });

        if (response.ok) {
          View.showFormStatus("¡MENSAJE ENVIADO CORRECTAMENTE!", false);
          form.reset();
          if (reasonValue) reasonValue.value = "";
          // Reset chips visual state
          reasonChips.forEach(c => c.querySelector("input").checked = false);
        } else {
          throw new Error("Error en el envío");
        }
      } catch (err) {
        console.error("Form submit error:", err);
        View.showFormStatus("ERROR AL ENVIAR. INTENTA DE NUEVO O ESCRIBE A MAIKOLRUBIO08@GMAIL.COM", true);
      } finally {
        View.setFormSubmitting(false);
      }
    });
  },

  /* ---------- Audio ---------- */
  play() {
    if (this.audioUnlocked) View.playSelect();
  },

  bindAudioUnlock() {
    const music = document.getElementById("bg-music");
    if (!music) return;

    music.volume = 0.3;

    const tryPlayMusic = () => {
      const promise = music.play();
      if (promise) {
        promise.catch(() => {
          // Autoplay blocked, wait for user interaction
        });
      }
    };

    const unlock = () => {
      this.audioUnlocked = true;
      const toggle = document.getElementById("audio-toggle");
      if (toggle) toggle.hidden = false;
      // Try again after user interaction
      if (music.paused) {
        music.play().catch(() => {});
      }
    };

    // Try to play immediately on load
    tryPlayMusic();

    // Also try when audio is ready (handles slow loading)
    if (music.readyState >= 2) {
      tryPlayMusic();
    } else {
      music.addEventListener("canplaythrough", tryPlayMusic, { once: true });
    }

    // Fallback: wait for first user interaction
    addEventListener("pointerdown", unlock, { once: true, capture: true });
    addEventListener("keydown", unlock, { once: true, capture: true });
  },

  waitForInteraction() {
    // Already have listeners from bindAudioUnlock, nothing extra needed
  },

  bindAudioButton() {
    const button = document.getElementById("audio-toggle");
    const music = document.getElementById("bg-music");
    if (!button || !music) return;

    // Handle audio loading errors
    music.addEventListener("error", (e) => {
      console.warn("Audio load error:", e);
    });

    // Show button immediately
    button.hidden = false;

    // Set initial button state based on music state
    const updateButton = () => {
      if (music.paused) {
        button.textContent = "🔇";
        button.setAttribute("aria-label", "Reproducir música");
      } else {
        button.textContent = "🔊";
        button.setAttribute("aria-label", "Pausar música");
      }
    };

    // Initial state
    updateButton();

    // Listen to music events to keep button in sync
    music.addEventListener("play", updateButton);
    music.addEventListener("pause", updateButton);

    button.addEventListener("click", (e) => {
      e.stopPropagation();
      if (music.paused) {
        music.play().catch(() => {});
      } else {
        music.pause();
      }
    });
  },

  /* ---------- Input Bindings ---------- */
  bindNavigation() {
    // Top nav items
    View.els.topNavItems.forEach((item, i) => {
      item.addEventListener("click", () => {
        this.play();
        this.goTo(item.dataset.target);
      });
    });

    // Back buttons (ESC · Volver)
    document.querySelectorAll("[data-back]").forEach(b =>
      b.addEventListener("click", () => this.goTo("home"))
    );

    // Clicking the site title always takes you home
    View.els.siteTitle.addEventListener("click", () => {
      if (Model.state.screen !== "home") this.goTo("home");
      else this.play();
    });

    // Next section arrow
    View.els.nextSection.addEventListener("click", () => {
      this.play();
      this.nextSection();
    });
  },

  nextSection() {
    const order = ["home", "projects", "about", "contact"];
    const currentIdx = order.indexOf(Model.state.screen);
    const next = order[(currentIdx + 1) % order.length];
    this.goTo(next);
  },

  bindKeyboard() {
    // Mouse side buttons (back/forward) - button 3 = back, button 4 = forward
    addEventListener("mousedown", e => {
      if (e.button === 3) { // Back button
        e.preventDefault();
        if (Model.state.screen !== "home") this.goTo("home");
      } else if (e.button === 4) { // Forward button
        e.preventDefault();
        this.nextSection();
      }
    });

    addEventListener("keydown", e => {
      // Modal ESC
      if (e.key === "Escape" && !View.els.detailModal.hidden) {
        View.closeModal();
        return;
      }

      // Ignore keys when typing in inputs
      const active = document.activeElement;
      const isTyping = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
      if (isTyping) return;

      // Folder context (projects screen with folder open)
      if (this.folderOpen) {
        if (e.key === "ArrowUp") {
          this.navigatePeek(-1);
          e.preventDefault();
        } else if (e.key === "ArrowDown") {
          this.navigatePeek(1);
          e.preventDefault();
        } else if (e.key === "Enter" || e.key === " ") {
          if (this.focusedProjectIndex) {
            this.selectProject(this.focusedProjectIndex);
          }
          e.preventDefault();
        } else if (e.key === "Escape") {
          // If detail is focused (has focus), blur back to peeks; else close folder
          const detail = View.els.focusedDetail;
          if (detail && (document.activeElement === detail || detail.contains(document.activeElement))) {
            // Focus back to the selected card
            const cards = View.els.folderCards?.querySelectorAll(".project-card");
            const selectedCard = cards ? Array.from(cards).find(c => parseInt(c.dataset.index) === this.focusedProjectIndex) : null;
            if (selectedCard) selectedCard.focus();
          } else {
            this.closeFolder();
          }
          e.preventDefault();
        }
        return;
      }

      if (Model.state.screen === "home") {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          this.selectNav(View.els.topNavItems.findIndex(btn => btn.classList.contains("active")) + 1);
          e.preventDefault();
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          this.selectNav(View.els.topNavItems.findIndex(btn => btn.classList.contains("active")) - 1);
          e.preventDefault();
        } else if (e.key === "Enter") {
          this.goTo(View.els.topNavItems[View.els.topNavItems.findIndex(btn => btn.classList.contains("active"))].dataset.target);
        }
      } else {
        // Other sub-screens (about, contact): Left/Right to switch tabs
        const tabs = ["projects", "about", "contact"];
        const currentIdx = tabs.indexOf(Model.state.screen);
        if (e.key === "ArrowRight") {
          const next = tabs[(currentIdx + 1) % tabs.length];
          this.goTo(next);
          e.preventDefault();
        } else if (e.key === "ArrowLeft") {
          const prev = tabs[(currentIdx - 1 + tabs.length) % tabs.length];
          this.goTo(prev);
          e.preventDefault();
        } else if (e.key === "Escape") {
          this.goTo("home");
        }
      }
    });
  }
};

Controller.init();