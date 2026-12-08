/* =====================================================================
   CONTROLLER — Listens to user, updates Model, tells View.
   ===================================================================== */

const Controller = {

  transitioning: false,
  audioUnlocked: false,
  currentProjectIndex: 1,
  stackInitialized: false,

  init() {
    View.init();

    this.bindNavigation();
    this.bindKeyboard();
    this.bindAudioUnlock();
    this.bindAudioButton();
    this.bindStackNavigation();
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
      // Initial renders
      this.renderProjects();
      this.renderSkills();
    } catch (err) {
      if (err.message === "RATE_LIMITED") {
        console.warn("GitHub API rate limited, using featured projects only");
      } else {
        console.error("Failed to load data:", err);
      }
      this.renderProjects();
      this.renderSkills();
    }
  },

  /* ---------- Navigation ---------- */
  goTo(screen) {
    if (this.transitioning || screen === Model.state.screen) return;
    this.transitioning = true;
    this.play();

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

  /* ---------- Projects Screen (Stacked Cards) ---------- */
  renderProjects() {
    const projects = Model.getArchivoProjects();
    View.renderStackProjects(projects);
    this.stackInitialized = true;
    this.updateStackView(this.currentProjectIndex);
  },

  bindStackNavigation() {
    // Selector buttons (01-06)
    View.els.stackSelectorItems.forEach(btn => {
      btn.addEventListener("click", () => {
        this.currentProjectIndex = parseInt(btn.dataset.index);
        this.updateStackView(this.currentProjectIndex);
        this.play();
      });
    });

    // Stack cards - attach click handlers directly to each card
    // We'll use a mutation observer to attach handlers when cards are added
    this.attachStackCardHandlers();

    // Also observe for future changes
    if (View.els.stackContainer) {
      new MutationObserver(() => this.attachStackCardHandlers()).observe(
        View.els.stackContainer, { childList: true }
      );
    }

    // Keyboard navigation is handled in bindKeyboard()
  },

  attachStackCardHandlers() {
    if (!View.els.stackContainer) return;
    View.els.stackContainer.querySelectorAll(".stack-card").forEach(card => {
      // Remove existing handler to avoid duplicates
      card.onclick = null;
      card.onclick = (e) => {
        const projectIndex = parseInt(card.dataset.projectIndex);
        if (projectIndex !== this.currentProjectIndex) {
          this.currentProjectIndex = projectIndex;
          this.updateStackView(this.currentProjectIndex);
          this.play();
        }
      };
    });
  },

  updateStackView(selectedIndex) {
    View.setStackSelection(selectedIndex);
    const project = Model.getArchivoProjectByIndex(selectedIndex);
    if (project) {
      View.renderDetail(project);
    }
  },

  navigateStack(dir) {
    const max = 6;
    let next = this.currentProjectIndex + dir;
    if (next < 1) next = max;
    if (next > max) next = 1;
    this.currentProjectIndex = next;
    this.updateStackView(this.currentProjectIndex);
    this.play();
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
    View.els.contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const formData = new FormData(form);

      // Honeypot check
      if (formData.get("_honey")) return; // Bot detected, silently ignore

      View.setFormSubmitting(true);
      View.showFormStatus("Enviando mensaje...");

      try {
        // Using FormSubmit.co (configure your email in the form action)
        const response = await fetch("https://formsubmit.co/ajax/maikolrubio08@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            name: formData.get("name"),
            email: formData.get("email"),
            message: formData.get("message"),
            _subject: "Nuevo mensaje desde Portafolio Maikol Bejarano",
            _template: "table"
          })
        });

        if (response.ok) {
          View.showFormStatus("¡Mensaje enviado correctamente!", false);
          form.reset();
        } else {
          throw new Error("Error en el envío");
        }
      } catch (err) {
        console.error("Form submit error:", err);
        View.showFormStatus("Error al enviar. Intenta de nuevo o escribe directo a maikolrubio08@gmail.com", true);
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
    const tryPlayMusic = () => {
      const music = document.getElementById("bg-music");
      if (music) {
        music.volume = 0.3;
        const promise = music.play();
        if (promise) {
          promise.catch(() => {
            // Autoplay blocked, wait for user interaction
            this.waitForInteraction();
          });
        }
      }
    };

    const unlock = () => {
      this.audioUnlocked = true;
      const toggle = document.getElementById("audio-toggle");
      if (toggle) toggle.hidden = false;
      // Try again after user interaction
      const music = document.getElementById("bg-music");
      if (music && music.paused) {
        music.play().catch(() => {});
      }
    };

    // Try to play immediately on load
    tryPlayMusic();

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
      } else if (Model.state.screen === "projects") {
        // Stack navigation with Left/Right arrows
        if (e.key === "ArrowRight") {
          this.navigateStack(1);
          e.preventDefault();
        } else if (e.key === "ArrowLeft") {
          this.navigateStack(-1);
          e.preventDefault();
        } else if (e.key === "Escape") {
          this.goTo("home");
        }
      } else {
        // Other sub-screens: Left/Right to switch tabs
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