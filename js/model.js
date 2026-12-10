/* =====================================================================
   MODEL — Data & state for Maikol Bejarano Portfolio
   ===================================================================== */

const Model = {

  // ---- State ----
  state: {
    screen: "home",
    menuIndex: 0,
    projectsLoaded: false,
    skillsLoaded: false,
    githubRepos: [],
    featuredProjects: [],
    archivoLiveData: {}
  },

  // ---- Profile Data ----
  profile: {
    name: "Maikol Andrés Bejarano Rubio",
    title: "Desarrollador Web Full Stack",
    location: "Girardot, Cundinamarca, Colombia",
    email: "maikolrubio08@gmail.com",
    phone: "(+57) 323 9143572",
    github: "https://github.com/Maikol-lang",
    linkedin: "https://www.linkedin.com/in/maikol-andr%C3%A9s-bejarano-rubio-204169416/",
    bio: "Desarrollador Web Full Stack apasionado por crear aplicaciones modernas y escalables",
    summary: "Desarrollador Web Full Stack con experiencia en frontend y backend, construyendo interfaces reactivas con React y APIs robustas con Node.js. Me motiva la creación de código limpio, mantenible y la resolución estructurada de problemas.",
    skills: [
      { category: "Lenguajes de Programación", items: ["JavaScript", "TypeScript", "Python", "HTML5", "CSS3"] },
      { category: "Bases de Datos", items: ["PostgreSQL", "MySQL", "MongoDB (diseño de esquemas y optimización de consultas)"] },
      { category: "Frontend y UI/UX", items: ["React", "Vue", "Tailwind CSS", "Figma", "Prototipado de interfaces"] },
      { category: "Backend y DevOps", items: ["Node.js", "Express", "NestJS", "Git", "GitHub", "Docker", "CI/CD (GitHub Actions)", "Linux"] },
      { category: "Flujo de Trabajo con IA", items: ["Claude Code", "GitHub Copilot (refactorización, generación de pruebas, optimización)"] }
    ],
    education: [
      {
        title: "Formación continua autodidacta y bootcamps especializados",
        institution: "Enfocado en arquitectura de software, patrones de diseño y mejores prácticas",
        period: "En curso",
        details: [
          "Desarrollo de proyectos reales y ejercicios prácticos enfocados en lógica de programación.",
          "Modelado de bases de datos relacionales/no relacionales y arquitectura web escalable.",
          "Implementación de control de versiones colaborativo con Git y GitHub.",
          "Metodologías ágiles, testing automatizado y despliegue continuo."
        ]
      }
    ],
    competencies: [
      "Resolución estructurada de problemas y pensamiento analítico",
      "Autonomía y aprendizaje continuo",
      "Arquitectura de software y patrones de diseño",
      "Comunicación efectiva para la documentación técnica y trabajo en equipo"
    ],
    interests: [
      "Desarrollo web y arquitectura de software",
      "Videojuegos y tecnología",
      "Aprendizaje continuo",
      "Proyectos personales"
    ]
  },

  // ---- Skills for Skills Screen (progress bars) ----
  // Scale 1-100 (percentage-like), displayed as integer
  // Visual: black bg with red stripes (skill gauge style)
  skillBars: [
    { name: "JavaScript", level: 95, category: "Frontend" },
    { name: "TypeScript", level: 90, category: "Frontend" },
    { name: "React", level: 90, category: "Frontend" },
    { name: "Vue", level: 80, category: "Frontend" },
    { name: "Python", level: 85, category: "Backend" },
    { name: "Node.js", level: 90, category: "Backend" },
    { name: "Express / NestJS", level: 85, category: "Backend" },
    { name: "HTML / CSS", level: 95, category: "Frontend" },
    { name: "Tailwind CSS", level: 90, category: "Frontend" },
    { name: "PostgreSQL", level: 85, category: "Database" },
    { name: "MySQL", level: 80, category: "Database" },
    { name: "MongoDB", level: 80, category: "Database" },
    { name: "Git / GitHub", level: 95, category: "Tools" },
    { name: "Docker", level: 80, category: "Tools" },
    { name: "CI/CD (GitHub Actions)", level: 85, category: "Tools" },
    { name: "Linux", level: 80, category: "Tools" },
    { name: "Figma / UI Design", level: 85, category: "Design" }
  ],

  // ---- ARCHIVO 027 — 6 Proyectos exactos (config estática: orden, código, thumbnails, demoUrl overrides) ----
  // Los datos vivos (lenguajes, descripción, stars, updated_at) vienen de GitHub API y se mergean en getLiveArchivoProjects()
  archivoProjectsConfig: [
    {
      index: 1,
      id: "presentacion",
      code: "01",
      name: "Presentación",
      fallbackDescription: "Página de presentación personal con diseño moderno y responsive. Estructura HTML semántica y estilos CSS avanzados.",
      fallbackLanguages: [
        { name: "CSS", percent: 59.8 },
        { name: "HTML", percent: 40.2 }
      ],
      thumbnail: "assets/images/projects/presentacion.png",
      preview: "assets/images/projects/presentacion.png",
      demoUrl: "https://maikol-lang.github.io/presentacion/",
      url: "https://github.com/Maikol-lang/presentacion",
      repoName: "presentacion"
    },
    {
      index: 2,
      id: "pagina-inventos-inutiles",
      code: "02",
      name: "Página Inventos Inútiles",
      fallbackDescription: "Sitio web creativo sobre inventos absurdos con diseño único y animaciones. HTML, CSS y JavaScript vanilla.",
      fallbackLanguages: [
        { name: "CSS", percent: 44.8 },
        { name: "JavaScript", percent: 35.8 },
        { name: "HTML", percent: 19.4 }
      ],
      thumbnail: "assets/images/projects/pagina-inventos-inutiles.png",
      preview: "assets/images/projects/pagina-inventos-inutiles.png",
      demoUrl: "https://maikol-lang.github.io/Pagina-inventos-inutiles/",
      url: "https://github.com/Maikol-lang/Pagina-inventos-inutiles",
      repoName: "Pagina-inventos-inutiles"
    },
    {
      index: 3,
      id: "calculadora",
      code: "03",
      name: "Calculadora",
      fallbackDescription: "Calculadora funcional con interfaz limpia y operaciones básicas. JavaScript vanilla con manejo de eventos.",
      fallbackLanguages: [
        { name: "JavaScript", percent: 46.0 },
        { name: "CSS", percent: 41.8 },
        { name: "HTML", percent: 12.2 }
      ],
      thumbnail: "assets/images/projects/calculadora.png",
      preview: "assets/images/projects/calculadora.png",
      demoUrl: "https://maikol-lang.github.io/Calculadora/",
      url: "https://github.com/Maikol-lang/Calculadora",
      repoName: "Calculadora"
    },
    {
      index: 4,
      id: "formulario",
      code: "04",
      name: "Formulario",
      fallbackDescription: "Formulario de contacto con validación en tiempo real y envío de datos. HTML5, CSS3 y JavaScript moderno.",
      fallbackLanguages: [
        { name: "HTML", percent: 41.6 },
        { name: "CSS", percent: 30.1 },
        { name: "JavaScript", percent: 28.3 }
      ],
      thumbnail: "assets/images/projects/formulario.png",
      preview: "assets/images/projects/formulario.png",
      demoUrl: "https://maikol-lang.github.io/Formulario/",
      url: "https://github.com/Maikol-lang/Formulario",
      repoName: "Formulario"
    },
    {
      index: 5,
      id: "calculadora-avanzada",
      code: "05",
      name: "Calculadora Avanzada",
      fallbackDescription: "Calculadora con funciones científicas avanzadas, historial de operaciones y diseño responsive.",
      fallbackLanguages: [
        { name: "JavaScript", percent: 63.3 },
        { name: "HTML", percent: 22.9 },
        { name: "CSS", percent: 13.8 }
      ],
      thumbnail: "assets/images/projects/calculadora-avanzada.png",
      preview: "assets/images/projects/calculadora-avanzada.png",
      demoUrl: "https://maikol-lang.github.io/Calculadora-Avanzada/",
      url: "https://github.com/Maikol-lang/Calculadora-Avanzada",
      repoName: "Calculadora-Avanzada"
    },
    {
      index: 6,
      id: "ecoruta",
      code: "06",
      name: "EcoRuta",
      fallbackDescription: "Aplicación web para cálculo de rutas ecológicas y optimización de viajes. React, Node.js y APIs de mapas.",
      fallbackLanguages: [
        { name: "JavaScript", percent: 96.0 },
        { name: "CSS", percent: 3.8 },
        { name: "HTML", percent: 0.2 }
      ],
      thumbnail: "assets/images/projects/ecoruta.png",
      preview: "assets/images/projects/ecoruta.png",
      demoUrl: "https://ecoruta-girardot.vercel.app/",
      url: "https://github.com/Maikol-lang/ecoruta",
      repoName: "ecoruta"
    }
  ],

  // Legacy alias for backward compatibility (getArchivoProjects will return live data when available)
  get archivoProjects() {
    return this.getLiveArchivoProjects();
  },

  // ---- Featured Projects (legacy compatibility) ----
  featuredProjectsData: [
    {
      id: "presentacion",
      name: "Presentación",
      description: "Página de presentación personal con diseño moderno y responsive. Estructura HTML semántica y estilos CSS avanzados.",
      language: "HTML",
      langColor: "#e34c26",
      featured: true,
      stars: 0,
      url: "https://github.com/Maikol-lang/presentacion",
      thumbnail: "assets/images/projects/presentacion.png",
      preview: "assets/images/projects/presentacion.png",
      demoUrl: "https://maikol-lang.github.io/presentacion/"
    },
    {
      id: "pagina-inventos-inutiles",
      name: "Página Inventos Inútiles",
      description: "Sitio web creativo sobre inventos absurdos con diseño único y animaciones. HTML, CSS y JavaScript vanilla.",
      language: "JavaScript",
      langColor: "#f1e05a",
      featured: true,
      stars: 0,
      url: "https://github.com/Maikol-lang/Pagina-inventos-inutiles",
      thumbnail: "assets/images/projects/pagina-inventos-inutiles.png",
      preview: "assets/images/projects/pagina-inventos-inutiles.png",
      demoUrl: "https://maikol-lang.github.io/Pagina-inventos-inutiles/"
    },
    {
      id: "calculadora",
      name: "Calculadora",
      description: "Calculadora funcional con interfaz limpia y operaciones básicas. JavaScript vanilla con manejo de eventos.",
      language: "JavaScript",
      langColor: "#f1e05a",
      featured: true,
      stars: 0,
      url: "https://github.com/Maikol-lang/Calculadora",
      thumbnail: "assets/images/projects/calculadora.png",
      preview: "assets/images/projects/calculadora.png",
      demoUrl: "https://maikol-lang.github.io/Calculadora/"
    },
    {
      id: "formulario",
      name: "Formulario",
      description: "Formulario de contacto con validación en tiempo real y envío de datos. HTML5, CSS3 y JavaScript moderno.",
      language: "JavaScript",
      langColor: "#f1e05a",
      featured: true,
      stars: 0,
      url: "https://github.com/Maikol-lang/Formulario",
      thumbnail: "assets/images/projects/formulario.png",
      preview: "assets/images/projects/formulario.png",
      demoUrl: "https://maikol-lang.github.io/Formulario/"
    },
    {
      id: "calculadora-avanzada",
      name: "Calculadora Avanzada",
      description: "Calculadora con funciones científicas avanzadas, historial de operaciones y diseño responsive.",
      language: "JavaScript",
      langColor: "#f1e05a",
      featured: true,
      stars: 0,
      url: "https://github.com/Maikol-lang/Calculadora-Avanzada",
      thumbnail: "assets/images/projects/calculadora-avanzada.png",
      preview: "assets/images/projects/calculadora-avanzada.png",
      demoUrl: "https://maikol-lang.github.io/Calculadora-Avanzada/"
    },
    {
      id: "ecoruta",
      name: "EcoRuta",
      description: "Aplicación web para cálculo de rutas ecológicas y optimización de viajes. React, Node.js y APIs de mapas.",
      language: "TypeScript",
      langColor: "#3178c6",
      featured: true,
      stars: 0,
      url: "https://github.com/Maikol-lang/ecoruta",
      thumbnail: "assets/images/projects/ecoruta.png",
      preview: "assets/images/projects/ecoruta.png",
      demoUrl: "https://ecoruta-girardot.vercel.app/"
    }
  ],

  // ---- Data Loading ----
  CACHE_KEY: "maikol-github-repos-v1",
  CACHE_DURATION: 1000 * 60 * 30, // 30 minutes

  async loadAllData() {
    try {
      // Load GitHub repos + archivo live data in parallel
      await Promise.all([
        this.loadGitHubRepos(),
        this.loadArchivoLiveData()
      ]);
      this.state.projectsLoaded = true;
      return true;
    } catch (err) {
      console.debug("loadAllData: using static data only");
      this.state.projectsLoaded = true;
      return true; // Always succeed - static data is available
    }
  },

  getCachedRepos() {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (!cached) return null;
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp > this.CACHE_DURATION) return null;
      return data;
    } catch {
      return null;
    }
  },

  setCachedRepos(data) {
    try {
      localStorage.setItem(this.CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
    } catch {}
  },

  async loadGitHubRepos() {
    // Try cache first
    const cached = this.getCachedRepos();
    if (cached) {
      this.state.githubRepos = cached.githubRepos;
      this.state.featuredProjects = cached.featuredProjects;
      console.log("Loaded repos from cache");
      return;
    }

    try {
      const res = await fetch("https://api.github.com/users/Maikol-lang/repos?sort=updated&per_page=20");

      // Handle rate limiting or any error silently - fall back to static data
      if (!res.ok) {
        console.debug(`GitHub API unavailable (${res.status}), using static data`);
        this.state.githubRepos = [];
        this.state.featuredProjects = this.featuredProjectsData;
        return;
      }
      const repos = await res.json();

      // Filter out forks, profile README repo (Maikol-lang), and sort by updated
      const filteredRepos = repos
        .filter(r => !r.fork && r.name !== "Maikol-lang")
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

      // Fetch README for each repo to get better descriptions
      // Limit to first 8 repos to avoid rate limiting
      const reposToFetch = filteredRepos.slice(0, 8);
      const reposWithReadme = await Promise.all(reposToFetch.map(async (repo) => {
        let readmeContent = "";
        try {
          const readmeRes = await fetch(`https://api.github.com/repos/Maikol-lang/${repo.name}/readme`);
          if (readmeRes.ok) {
            const readmeData = await readmeRes.json();
            // Proper UTF-8 decoding for base64 content
            const binaryStr = atob(readmeData.content.replace(/\n/g, ''));
            const bytes = new Uint8Array(binaryStr.length);
            for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
            readmeContent = new TextDecoder('utf-8').decode(bytes);
          }
        } catch {}

        // Extract first meaningful paragraph from README
        const description = this.extractDescription(readmeContent, repo.description);

        // Check if repo has GitHub Pages (live demo)
        // My repos that may have GitHub Pages enabled
        const pagesEnabledRepos = [
          "presentacion",
          "Pagina-inventos-inutiles",
          "Calculadora",
          "Formulario",
          "Calculadora-Avanzada",
          "ecoruta"
        ];
        const hasPages = repo.has_pages || pagesEnabledRepos.includes(repo.name);
        let demoUrl = hasPages ? `https://maikol-lang.github.io/${repo.name}/` : null;

        // Custom demo URLs for specific repos (overrides the default)
        if (repo.name === "ecoruta") {
          demoUrl = "https://ecoruta-girardot.vercel.app/";
        }

        return {
          id: repo.name,
          name: this.formatRepoName(repo.name),
          description: description,
          language: repo.language,
          langColor: this.getLanguageColor(repo.language),
          stars: repo.stargazers_count,
          url: repo.html_url,
          demoUrl: demoUrl,
          updated: repo.updated_at,
          featured: this.featuredProjectsData.some(fp => fp.id === repo.name),
          thumbnail: this.getThumbnailPath(repo.name),
          preview: this.getPreviewPath(repo.name)
        };
      }));

      this.state.githubRepos = reposWithReadme;

      // Set featured projects (merge with manual data)
      // Preserve featured project's demoUrl if GitHub repo doesn't have one
      this.state.featuredProjects = this.featuredProjectsData.map(fp => {
        const githubRepo = this.state.githubRepos.find(r => r.id === fp.id);
        if (githubRepo) {
          return {
            ...fp,
            ...githubRepo,
            demoUrl: githubRepo.demoUrl || fp.demoUrl
          };
        }
        return fp;
      });

      // Cache the result
      this.setCachedRepos({
        githubRepos: this.state.githubRepos,
        featuredProjects: this.state.featuredProjects
      });

    } catch (err) {
      console.debug("GitHub API error, using static data:", err.message);
      this.state.githubRepos = [];
      this.state.featuredProjects = this.featuredProjectsData;
    }
  },

  extractDescription(readme, fallback) {
    if (!readme) return fallback || "Sin descripción";

    // Remove markdown headers, code blocks, images, links
    let text = readme
      .replace(/^#{1,6}\s.*$/gm, '') // headers
      .replace(/```[\s\S]*?```/g, '') // code blocks
      .replace(/`[^`]+`/g, '') // inline code
      .replace(/!\[.*?\]\(.*?\)/g, '') // images
      .replace(/\[.*?\]\(.*?\)/g, '') // links
      .replace(/[#>*\-_]{2,}/g, '') // horizontal rules, bullets
      .replace(/\n{2,}/g, '\n') // multiple newlines
      .trim();

    // Get first substantial paragraph
    const paragraphs = text.split('\n').filter(p => p.trim().length > 50);
    if (paragraphs.length > 0) {
      return paragraphs[0].substring(0, 300) + (paragraphs[0].length > 300 ? '...' : '');
    }

    return fallback || "Sin descripción";
  },

  formatRepoName(name) {
    return name
      .split(/[-_]/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  },

  getLanguageColor(lang) {
    const colors = {
      "JavaScript": "#f1e05a", "TypeScript": "#3178c6", "Python": "#3776ab",
      "HTML": "#e34c26", "CSS": "#563d7c", "Java": "#b07219",
      "C++": "#f34b7d", "C": "#555555", "C#": "#178600",
      "Go": "#00add8", "Rust": "#dea584", "PHP": "#4f5d95",
      "Ruby": "#701516", "Swift": "#fa7343", "Kotlin": "#7f52ff",
      "Shell": "#89e051", "Vue": "#42b883", "React": "#61dafb"
    };
    return colors[lang] || "#888888";
  },

  // Map GitHub repo names to local thumbnail files (PNG)
  // My 6 projects: presentacion, pagina-inventos-inutiles, calculadora, formulario, calculadora-avanzada, ecoruta
  getThumbnailPath(repoName) {
    const map = {
      "presentacion": "presentacion.png",
      "Pagina-inventos-inutiles": "pagina-inventos-inutiles.png",
      "Calculadora": "calculadora.png",
      "Formulario": "formulario.png",
      "Calculadora-Avanzada": "calculadora-avanzada.png",
      "ecoruta": "ecoruta.png"
    };
    return map[repoName] ? `assets/images/projects/${map[repoName]}` : `assets/images/projects/${repoName.toLowerCase()}.png`;
  },

  // Map GitHub repo names to preview screenshots (PNG) - for card preview images
  getPreviewPath(repoName) {
    const map = {
      "presentacion": "presentacion.png",
      "Pagina-inventos-inutiles": "pagina-inventos-inutiles.png",
      "Calculadora": "calculadora.png",
      "Formulario": "formulario.png",
      "Calculadora-Avanzada": "calculadora-avanzada.png",
      "ecoruta": "ecoruta.png"
    };
    // Only return path if PNG exists (we'll check via onerror fallback)
    return map[repoName] ? `assets/images/projects/${map[repoName]}` : null;
  },

  // ---- Live Data for ARCHIVO 027 ----
  // Fetch language breakdown from GitHub API for a single repo
  async fetchRepoLanguages(repoName) {
    try {
      const res = await fetch(`https://api.github.com/repos/Maikol-lang/${repoName}/languages`);
      if (!res.ok) return null;
      const languages = await res.json(); // { "JavaScript": 12345, "HTML": 5678 }
      const totalBytes = Object.values(languages).reduce((a, b) => a + b, 0);
      if (totalBytes === 0) return null;
      return Object.entries(languages).map(([name, bytes]) => ({
        name,
        percent: Math.round((bytes / totalBytes) * 1000) / 10 // 1 decimal
      })).sort((a, b) => b.percent - a.percent);
    } catch {
      return null;
    }
  },

  // Fetch live data for all 6 ARCHIVO projects (languages + repo metadata)
  async loadArchivoLiveData() {
    const cached = this.getCachedArchivoLiveData();
    if (cached) {
      this.state.archivoLiveData = cached;
      return cached;
    }

    const liveData = {};
    for (const config of this.archivoProjectsConfig) {
      const repoName = config.repoName;
      try {
        // Fetch repo metadata + languages in parallel
        const [repoRes, languages] = await Promise.all([
          fetch(`https://api.github.com/repos/Maikol-lang/${repoName}`),
          this.fetchRepoLanguages(repoName)
        ]);

        let repoData = null;
        if (repoRes.ok) {
          repoData = await repoRes.json();
        }

        liveData[config.id] = {
          languages: languages || config.fallbackLanguages,
          description: repoData?.description || config.fallbackDescription,
          stars: repoData?.stargazers_count || 0,
          updatedAt: repoData?.updated_at || null,
          primaryLanguage: repoData?.language || null
        };
      } catch {
        // Fallback to static config on any error
        liveData[config.id] = {
          languages: config.fallbackLanguages,
          description: config.fallbackDescription,
          stars: 0,
          updatedAt: null,
          primaryLanguage: null
        };
      }
    }

    this.state.archivoLiveData = liveData;
    this.setCachedArchivoLiveData(liveData);
    return liveData;
  },

  getCachedArchivoLiveData() {
    try {
      const cached = localStorage.getItem("maikol-archivo-live-v1");
      if (!cached) return null;
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp > this.CACHE_DURATION) return null;
      return data;
    } catch {
      return null;
    }
  },

  setCachedArchivoLiveData(data) {
    try {
      localStorage.setItem("maikol-archivo-live-v1", JSON.stringify({ data, timestamp: Date.now() }));
    } catch {}
  },

  // Merge static config with live GitHub data
  getLiveArchivoProjects() {
    const liveData = this.state.archivoLiveData || {};
    return this.archivoProjectsConfig.map(config => {
      const live = liveData[config.id] || {};
      return {
        index: config.index,
        id: config.id,
        code: config.code,
        name: config.name,
        description: live.description || config.fallbackDescription,
        languages: live.languages || config.fallbackLanguages,
        thumbnail: config.thumbnail,
        preview: config.preview,
        demoUrl: config.demoUrl,
        url: config.url,
        stars: live.stars || 0,
        updatedAt: live.updatedAt,
        primaryLanguage: live.primaryLanguage
      };
    });
  },

  // ---- Query Helpers ----
  getArchivoProjects() {
    return this.archivoProjects;
  },

  getArchivoProjectByIndex(index) {
    return this.archivoProjects.find(p => p.index === index);
  },

  getArchivoProjectById(id) {
    return this.archivoProjects.find(p => p.id === id);
  },

  getFeaturedProjects() {
    return this.state.featuredProjects;
  },

  getAllProjects() {
    return this.state.githubRepos;
  },

  getProjectById(id) {
    return this.state.githubRepos.find(p => p.id === id) ||
           this.state.featuredProjects.find(p => p.id === id);
  },

  getSkillBars() {
    return this.skillBars;
  },

  getSkillBarsByCategory() {
    const grouped = {};
    for (const skill of this.skillBars) {
      if (!grouped[skill.category]) grouped[skill.category] = [];
      grouped[skill.category].push(skill);
    }
    return grouped;
  }
};