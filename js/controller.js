/* =====================================================================
   CONTROLLER â€” Listens to user, updates Model, tells View.
   ===================================================================== */

const Controller = {

  transitioning: false,
  audioUnlocked: false,
  currentProjectIndex: 1,
  stackInitialized: false,
  expDetailOpen: false,
  sheetDetailOpen: false,
  lastFocusedExpediente: null,
  hoverSoundTimer: null,

  init() {
    View.init();

    this.bindNavigation();
    this.bindKeyboard();
    this.bindModal();
    this.bindContactForm();
    this.bindAudioUnlock();
    this.bindAudioButton();

    // Sync initial nav selection (Model defaults to home)
    View.setNavSelection(Model.state.screen);

    this.loadInitialData();
  },

  /* ---------- Data Loading ---------- */
  async loadInitialData() {
    // Load GitHub data in background, don't block UI
    Model.loadAllData().catch(err => {
      if (err.message === "RATE_LIMITED") {
        console.warn("GitHub API rate limited, using featured projects only");
      } else {
        console.warn("GitHub API unavailable, using local data:", err.message);
      }
    });
    // Initial renders - only skills; projects renders on navigation from static data
    this.renderSkills();
  },

  // Ensure archivo live data is loaded and re-render if on projects screen
  async ensureArchivoLiveData() {
    if (Object.keys(Model.state.archivoLiveData).length === 0) {
      await Model.loadArchivoLiveData();
    }
    if (Model.state.screen === "projects") {
      this.renderProjects();
    }
  },

  /* ---------- Navigation ---------- */
  goTo(screen) {
    if (this.transitioning || screen === Model.state.screen) return;
    this.transitioning = true;
    this.play();

    // Close detail panels if leaving projects screen
    const wasProjects = Model.state.screen === "projects";
    if (wasProjects && screen !== "projects") {
      if (this.expDetailOpen) this.closeExpedienteDetail();
      if (this.sheetDetailOpen) this.closeSheetDetail();
    }

    View.wipe(
      () => {
        try {
          Model.state.screen = screen;
          View.showScreen(screen);
          View.setNavSelection(screen);
          // Load screen-specific data
          if (screen === "projects") {
            this.renderProjects();
            // Ensure live data is loaded (will re-render with real data when ready)
            this.ensureArchivoLiveData();
          }
          if (screen === "skills") this.renderSkills();
        } catch (e) {
          console.error("goTo swap error:", e);
        }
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

  /* ---------- Folder Sheets Screen ---------- */

  renderProjects() {
    const projects = Model.getArchivoProjects();
    if (!projects || !projects.length) {
      console.error("renderProjects: no projects data");
      return;
    }

    View.renderFolderSheets(projects);
    this.bindFolderSheetHandlers();
    // Focus first sheet for keyboard navigation
    requestAnimationFrame(() => {
      const folderBody = View.els.folderBody || document.getElementById("folder-body");
      const firstSheet = folderBody?.querySelector('.folder-sheet[data-index="1"]');
      if (firstSheet) firstSheet.focus();
    });
  },

  bindFolderSheetHandlers() {
    const folderBody = View.els.folderBody || document.getElementById("folder-body");
    if (!folderBody) return;

    // Click handler - delegation
    folderBody.onclick = (e) => {
      const sheet = e.target.closest(".folder-sheet");
      if (sheet) {
        const index = parseInt(sheet.dataset.index);
        if (!isNaN(index)) {
          this.openSheetDetail(index, sheet);
        }
      }
    };

    // Hover/Focus sound - delegation with debounce
    folderBody.onmouseenter = (e) => {
      const sheet = e.target.closest(".folder-sheet");
      if (sheet) this.debouncedPlaySelect();
    };

    folderBody.onfocusin = (e) => {
      const sheet = e.target.closest(".folder-sheet");
      if (sheet) this.debouncedPlaySelect();
    };
  },

  debouncedPlaySelect() {
    clearTimeout(this.hoverSoundTimer);
    this.hoverSoundTimer = setTimeout(() => {
      this.play();
    }, 150);
  },

  openSheetDetail(index, triggerElement) {
    if (index < 1 || index > 6) return;
    if (this.sheetDetailOpen) return;

    const project = Model.getArchivoProjectByIndex(index);
    if (!project) return;

    this.sheetDetailOpen = true;
    this.lastFocusedExpediente = triggerElement;
    this.play();
    View.showSheetDetail(project, triggerElement);
  },

  closeSheetDetail() {
    if (!this.sheetDetailOpen) return;
    this.sheetDetailOpen = false;
    View.hideSheetDetail();
  },

  openExpedienteDetail(index, triggerElement) {
    if (index < 1 || index > 6) return;
    if (this.expDetailOpen) return;

    const project = Model.getArchivoProjectByIndex(index);
    if (!project) return;

    this.expDetailOpen = true;
    this.lastFocusedExpediente = triggerElement;
    this.play();
    View.showExpedienteDetail(project, triggerElement);
  },

  closeExpedienteDetail() {
    if (!this.expDetailOpen) return;
    this.expDetailOpen = false;
    View.hideExpedienteDetail();
  },

  navigateExpediente(dir) {
    const max = 6;
    let currentIndex = 1;
    if (this.lastFocusedExpediente) {
      currentIndex = parseInt(this.lastFocusedExpediente.dataset.index) || 1;
    }
    let next = currentIndex + dir;
    if (next < 1) next = max;
    if (next > max) next = 1;

    const folderBody = View.els.folderBody || document.getElementById("folder-body");
    const nextSheet = folderBody?.querySelector(`.folder-sheet[data-index="${next}"]`);
    if (nextSheet) {
      nextSheet.focus({ preventScroll: true });
      this.debouncedPlaySelect();
    }
  },

  /* ---------- Skills Screen ---------- */
  renderSkills() {
    View.renderSkills(Model.getSkillBars());
  },

  /* ---------- Modal ---------- */
  bindModal() {
    const modalClose = View.els.modalClose || document.querySelector(".modal-close");
    const detailModal = View.els.detailModal || document.getElementById("detail-modal");
    if (modalClose) modalClose.addEventListener("click", () => View.closeModal());
    if (detailModal) {
      const backdrop = detailModal.querySelector(".modal-backdrop");
      if (backdrop) backdrop.addEventListener("click", () => View.closeModal());
    }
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
      patrocinio: "CuÃ©ntame sobre tu propuesta de patrocinio o quÃ© quieres aprender...",
      proyecto: "Describe tu proyecto web, alcance, tecnologÃ­as y timeline...",
      custom: "ExplÃ­came tu idea a medida, objetivos y necesidades especÃ­ficas...",
      feedback: "Tu opiniÃ³n, sugerencia o saludo es bienvenido..."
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
          View.showFormStatus("Â¡MENSAJE ENVIADO CORRECTAMENTE!", false);
          form.reset();
          if (reasonValue) reasonValue.value = "";
          // Reset chips visual state
          reasonChips.forEach(c => c.querySelector("input").checked = false);
        } else {
          throw new Error("Error en el envÃ­o");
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

  play() {
    if (this.audioUnlocked) View.playSelect();
  },

  /* ---------- Input Bindings ---------- */
  bindNavigation() {
    // Top nav items
    const topNavItems = View.els.topNavItems || document.querySelectorAll(".top-nav-item");
    topNavItems.forEach((item) => {
      item.addEventListener("click", () => {
        this.play();
        this.goTo(item.dataset.target);
      });
    });

    // Back buttons (ESC Â· Volver)
    document.querySelectorAll("[data-back]").forEach(b =>
      b.addEventListener("click", () => this.goTo("home"))
    );

    // Clicking the site title always takes you home
    const siteTitle = View.els.siteTitle || document.getElementById("site-title");
    if (siteTitle) {
      siteTitle.addEventListener("click", () => {
        if (Model.state.screen !== "home") this.goTo("home");
        else this.play();
      });
    }

    // Next section arrow (bottom right)
    const nextSection = View.els.nextSection || document.getElementById("next-section");
    if (nextSection) {
      nextSection.addEventListener("click", () => {
        this.play();
        this.nextSection();
      });
    }

    // Prev section arrow (top right)
    const prevSection = document.getElementById("prev-section");
    if (prevSection) {
      prevSection.addEventListener("click", () => {
        this.play();
        this.prevSection();
      });
    }
  },

  prevSection() {
    const order = ["home", "projects", "about", "contact"];
    const currentIdx = order.indexOf(Model.state.screen);
    const prev = order[(currentIdx - 1 + order.length) % order.length];
    this.goTo(prev);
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
      const detailModal = View.els.detailModal || document.getElementById("detail-modal");
      if (e.key === "Escape" && detailModal && !detailModal.hidden) {
        View.closeModal();
        return;
      }

      // Ignore keys when typing in inputs
      const active = document.activeElement;
      const isTyping = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
      if (isTyping) return;

      // Full project detail panel open (from sheet detail or direct)
      if (this.expDetailOpen) {
        const panel = View.els.projectDetailPanel;
        const focusable = panel?.querySelectorAll('.detail-btn, button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const actionBtns = panel?.querySelectorAll('.detail-btn');

        if (e.key === "Escape") {
          this.closeExpedienteDetail();
          e.preventDefault();
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "ArrowDown") {
          // Navigate between action buttons (Ver Web / GitHub / Ver Detalle Completo)
          if (actionBtns && actionBtns.length > 0) {
            const currentIdx = Array.from(actionBtns).findIndex(btn => btn === document.activeElement);
            const isNext = e.key === "ArrowRight" || e.key === "ArrowDown";
            if (currentIdx !== -1) {
              const nextIdx = isNext
                ? (currentIdx + 1) % actionBtns.length
                : (currentIdx - 1 + actionBtns.length) % actionBtns.length;
              actionBtns[nextIdx].focus({ preventScroll: true });
              this.play();
              e.preventDefault();
            } else if (actionBtns[0]) {
              actionBtns[0].focus({ preventScroll: true });
              e.preventDefault();
            }
          }
        } else if (e.key === "Tab") {
          // Focus trap within detail panel
          if (focusable && focusable.length) {
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }

      // Sheet detail panel open (lateral panel)
      if (this.sheetDetailOpen) {
        const panel = View.els.sheetDetailPanel;
        const focusable = panel?.querySelectorAll('.sheet-detail-btn, button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const actionBtns = panel?.querySelectorAll('.sheet-detail-btn');

        if (e.key === "Escape") {
          this.closeSheetDetail();
          e.preventDefault();
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "ArrowDown") {
          // Navigate between action buttons (Ver Web / GitHub / Ver Detalle Completo)
          if (actionBtns && actionBtns.length > 0) {
            const currentIdx = Array.from(actionBtns).findIndex(btn => btn === document.activeElement);
            const isNext = e.key === "ArrowRight" || e.key === "ArrowDown";
            if (currentIdx !== -1) {
              const nextIdx = isNext
                ? (currentIdx + 1) % actionBtns.length
                : (currentIdx - 1 + actionBtns.length) % actionBtns.length;
              actionBtns[nextIdx].focus({ preventScroll: true });
              this.play();
              e.preventDefault();
            } else if (actionBtns[0]) {
              actionBtns[0].focus({ preventScroll: true });
              e.preventDefault();
            }
          }
        } else if (e.key === "Tab") {
          // Focus trap within sheet detail panel
          if (focusable && focusable.length) {
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }

      // Projects screen (folder sheets) - keyboard navigation
      if (Model.state.screen === "projects" && !this.expDetailOpen && !this.sheetDetailOpen) {
        const folderBody = View.els.folderBody || document.getElementById("folder-body");
        const sheets = folderBody?.querySelectorAll(".folder-sheet");
        const focused = document.activeElement;
        const isSheetFocused = focused?.classList?.contains("folder-sheet");
        const currentIndex = isSheetFocused ? parseInt(focused.dataset.index) - 1 : -1;

        // Shift + Arrows: spatial navigation in grid (2 rows × 3 cols: [1,2,3] / [4,5,6])
        if (e.shiftKey && (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "ArrowDown")) {
          if (sheets && sheets.length > 0) {
            const cols = 3; // 3-column grid: row 0 = indices 0,1,2 | row 1 = indices 3,4,5
            const row = Math.floor(currentIndex / cols);
            const col = currentIndex % cols;
            let nextIndex = currentIndex;

            if (e.key === "ArrowRight") {
              // Move right within same row, wrap to first col
              nextIndex = row * cols + ((col + 1) % cols);
            } else if (e.key === "ArrowLeft") {
              // Move left within same row, wrap to last col
              nextIndex = row * cols + ((col - 1 + cols) % cols);
            } else if (e.key === "ArrowDown") {
              // Move down to next row, same column
              const nextRow = row + 1;
              if (nextRow < 2) { // only 2 rows (0 and 1)
                nextIndex = nextRow * cols + col;
              } else {
                // Wrap to first row, same column
                nextIndex = col;
              }
            } else if (e.key === "ArrowUp") {
              // Move up to previous row, same column
              const prevRow = row - 1;
              if (prevRow >= 0) {
                nextIndex = prevRow * cols + col;
              } else {
                // Wrap to last row (row 1), same column
                nextIndex = 1 * cols + col; // row 1 = index 3,4,5
              }
            }

            if (nextIndex !== currentIndex && nextIndex >= 0 && nextIndex < sheets.length) {
              sheets[nextIndex].focus({ preventScroll: true });
              this.debouncedPlaySelect();
            }
            e.preventDefault();
          }
          return;
        }

        // ArrowRight/Down (no shift): next section
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          this.nextSection();
          e.preventDefault();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          this.prevSection();
          e.preventDefault();
        } else if (e.key === "Enter" || e.key === " ") {
          if (isSheetFocused) {
            const index = parseInt(focused.dataset.index);
            if (!isNaN(index)) this.openSheetDetail(index, focused);
            e.preventDefault();
          }
        } else if (e.key === "Escape") {
          this.goTo("home");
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
        // Other sub-screens (about, contact): Left/Right = sections, Up/Down = scroll
        const tabs = ["home", "projects", "about", "contact"];
        const currentIdx = tabs.indexOf(Model.state.screen);
        const screenEl = View.els.screens[Model.state.screen];
        // The .screen element itself has overflow-y: auto (line 131 in CSS)
        const scrollContainer = screenEl;

        if (e.key === "ArrowRight") {
          const next = tabs[(currentIdx + 1) % tabs.length];
          this.goTo(next);
          e.preventDefault();
        } else if (e.key === "ArrowLeft") {
          const prev = tabs[(currentIdx - 1 + tabs.length) % tabs.length];
          this.goTo(prev);
          e.preventDefault();
        } else if (e.key === "ArrowDown") {
          if (scrollContainer) {
            scrollContainer.scrollBy({ top: 80, behavior: "smooth" });
            e.preventDefault();
          }
        } else if (e.key === "ArrowUp") {
          if (scrollContainer) {
            scrollContainer.scrollBy({ top: -80, behavior: "smooth" });
            e.preventDefault();
          }
        } else if (e.key === "Escape") {
          this.goTo("home");
        }
      }
    });
  }
};
Controller.init();

