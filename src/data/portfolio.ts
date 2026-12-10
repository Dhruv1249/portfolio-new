export type LayoutVariant = "layoutType1" | "layoutType2" | "layoutType3";

export type ProjectCategory =
  | "Systems & Rust"
  | "AI & ML"
  | "Cloud & K8s"
  | "Full Stack";

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectSection {
  title: string;
  body: string;
}

export interface ProjectGalleryItem {
  src: string;
  caption: string;
}

export interface ProjectItem {
  slug: string;
  name: string;
  shortTag: string;
  category: ProjectCategory;
  timeline: string;
  role: string;
  summary: string;
  editorialIntro: string;
  disciplines: string[];
  stack: string[];
  shaderColors: {
    primary: [number, number, number];
    secondary: [number, number, number];
  };
  imageSrc: string;
  showMockupHero?: boolean;
  gallery?: ProjectGalleryItem[];
  layoutVariant: LayoutVariant;
  featured: boolean;
  githubUrl?: string;
  liveUrl?: string;
  metrics: ProjectMetric[];
  mockupType:
    | "kernel"
    | "prtracker"
    | "calyx"
    | "overleaf"
    | "escom"
    | "jobcruiser"
    | "marketplace"
    | "k8s"
    | "varanasi"
    | "acersense";
  mockupCaption: string;
  sections: ProjectSection[];
}

export interface HighlightNotification {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  href: string;
}

export const PROFILE = {
  name: "Dhruv",
  brand: "Dhruv.",
  roleHeadline: "Systems, AI & Product Engineering",
  heroLine1: "I build",
  heroLine2: "interfaces",
  heroSubline:
    "From bare-metal Rust kernels to distributed cloud & AI-native interfaces.",
  email: "dhr1249.lm@gmail.com",
  phone: "+91 7876503573",
  location: "Kangra, HP, India",
  github: "https://github.com/Dhruv1249",
  linkedin: "https://www.linkedin.com/in/dhruv-ds",
  education: {
    institution: "Lovely Professional University",
    degree: "B.Tech in Computer Science & Engineering",
    period: "2023 — Present",
    cgpa: "8.78",
  },
  experience: [
    {
      role: "Freelance Full Stack Developer",
      company: "Self-Employed · Varanasi Tours India",
      period: "Nov 2025 — Jul 2026",
      liveUrl: "https://varanasitoursindia.com/",
      highlights: [
        "Built production Next.js 16 platform with Google Sheets-as-CMS and Apps Script on-demand ISR revalidation.",
        "Engineered an AI-powered custom itinerary generator using Google Gemini API with structured day-by-day plans.",
        "Automated billing, PDF invoice generation, Firebase persistence, and dual-recipient NodeMailer dispatch.",
      ],
    },
  ],
  honors: [
    {
      title: "NASA Space Apps Challenge 2025 — Global Honorable Mention",
      detail:
        "Top 23 global teams out of 11,500+ submissions (Top 2 in India, Global Event Nominee) for Calyx.",
      date: "Nov 2025",
    },
    {
      title: "Oracle Cloud Infrastructure 2025 AI Foundations Associate",
      detail: "Certified by Oracle University.",
      date: "Mar 2026",
    },
  ],
  openSource: [
    {
      repo: "Dhruv1249/dms-acer-sense",
      role: "Creator & Maintainer (Open Source Plugin)",
      detail:
        "Created Acer Sense Pro for Dux Shell (DankMaterialShell): a full QML hardware control center interfacing with linuwu-sense sysfs nodes for custom CPU/GPU fan curves, 4-zone RGB lighting, battery calibration, LCD overdrive, and Polkit pkexec privilege setup.",
    },
    {
      repo: "monkeytypegame/monkeytype",
      role: "Content Contributor",
      detail:
        "Authored 10 curated classical Hindi quotes with English transliterations in Monkeytype's structured JSON format.",
    },
    {
      repo: "archlinux/archinstall",
      role: "Localization Contributor",
      detail:
        "Completed full Hindi (hi) translation locale and fixed misassigned language metadata against upstream .pot catalogs.",
    },
  ],
};

export const HIGHLIGHTS: HighlightNotification[] = [
  {
    id: "nasa",
    badge: "NASA Space Apps 2025",
    title: "Global Honorable Mention — Top 23 of 11,500+ teams",
    subtitle: "Calyx predictive ecology & 24 GB climate pipeline.",
    href: "/work/calyx",
  },
  {
    id: "kernel",
    badge: "Systems",
    title: "Kernel-r stress-tested under 500,000+ concurrent threads",
    subtitle: "64-bit higher-half Rust kernel with EEVDF + BORE scheduler.",
    href: "/work/kernel-r",
  },
  {
    id: "overleaf",
    badge: "Developer Tools",
    title: "Open Overleaf ships 20-tool MCP server & TexLab LSP",
    subtitle: "Database-free self-hosted LaTeX IDE backed by GitHub.",
    href: "/work/open-overleaf",
  },
  {
    id: "oss",
    badge: "Open Source",
    title: "Acer Sense Pro, Monkeytype & Arch Linux",
    subtitle: "Creator of dms-acer-sense for Dux Shell & Hindi OSS locales.",
    href: "/about",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "kernel-r",
    name: "Kernel-r",
    shortTag: "x86_64 Rust OS",
    category: "Systems & Rust",
    timeline: "Apr 2026 — Present",
    role: "Systems Architect",
    summary:
      "Monolithic 64-bit higher-half Rust kernel with an EEVDF + BORE scheduler and 10 TiB demand-paged virtual heap.",
    editorialIntro:
      "Engineered from boot sector to Ring 3 user-space isolation without a standard library—combining Linux-inspired EEVDF fairness, a custom C augmented Red-Black Tree via FFI, and deterministic zero-leak verification in QEMU.",
    disciplines: [
      "Kernel Architecture",
      "Memory Management",
      "Lock-Free IPC",
    ],
    stack: [
      "Rust (no_std)",
      "x86_64 NASM",
      "Freestanding C",
      "QEMU",
      "Multiboot2",
      "APIC / PIT",
    ],
    shaderColors: {
      primary: [0.345, 0.302, 1.0],
      secondary: [0.05, 0.04, 0.14],
    },
    imageSrc: "/images/work-kernel.png",
    layoutVariant: "layoutType1",
    featured: true,
    githubUrl: "https://github.com/Dhruv1249/kernel-r",
    metrics: [
      { value: "500K+", label: "Concurrent threads stress-tested" },
      { value: "10 TiB", label: "Demand-paged virtual heap window" },
      { value: "0 B", label: "Memory leaks verified on exit" },
    ],
    mockupType: "kernel",
    mockupCaption: "Higher-half kernel memory & EEVDF Red-Black Tree scheduler",
    sections: [
      {
        title: "Scheduling & O(log N) Fairness",
        body: "Implemented an Earliest Eligible Virtual Deadline First (EEVDF) preemptive scheduler coupled with Burst-Oriented Response Enhancement (BORE). A custom freestanding C augmented Red-Black Tree tracks min_deadline across eligible threads for O(log N) selection at 1 kHz Local APIC timer ticks.",
      },
      {
        title: "Two-Tier Buddy + Slab Allocator",
        body: "Built a 9-size-class Slab Allocator (8B–2048B) backed by an 11-order Binary Buddy frame allocator (4 KiB–4 MiB) using a compact geometric bitmask. Page fault exceptions (#PF, Vector 14) back 4 MiB user stacks and the 10 TiB heap on demand.",
      },
      {
        title: "Ring 3 Isolation & Lock-Free Primitives",
        body: "Transitioned cleanly into Ring 3 user space via manual iretq frames and hardware-accelerated syscall/sysretq MSRs with per-CPU swapgs. Built interrupt-safe RAII spinlocks, sleeping mutexes, WaitQueues, and SPSC ring buffers.",
      },
    ],
  },
  {
    slug: "prtracker",
    name: "PRTracker",
    shortTag: "Agentic K3s Platform",
    category: "Cloud & K8s",
    timeline: "Feb 2026 — May 2026",
    role: "Cloud & AI Architect",
    summary:
      "6-tier microservices platform with an autonomous Mistral PR reviewer, HITL safety barriers, and multi-cloud K3s failover.",
    editorialIntro:
      "Designed for high-velocity engineering teams that want autonomous pull-request triage without sacrificing cryptographic security, auditability, or production Kubernetes observability.",
    disciplines: [
      "Microservices",
      "Agentic AI & HITL",
      "Multi-Cloud K3s",
    ],
    stack: [
      "Node.js",
      "React 19",
      "K3s / Traefik",
      "Mistral AI",
      "MongoDB",
      "Prometheus & Grafana",
    ],
    shaderColors: {
      primary: [0.55, 0.35, 1.0],
      secondary: [0.1, 0.02, 0.25],
    },
    imageSrc: "/images/work-prtracker.png",
    gallery: [
      {
        src: "/images/work-prtracker-prs.png",
        caption: "Pull Requests Queue · Branch Tracking & Status Filters",
      },
      {
        src: "/images/work-prtracker-detail.png",
        caption: "PR Inspection · Commits, File Diffs, AI Analysis & Actions",
      },
      {
        src: "/images/work-prtracker-landing.png",
        caption: "PRTracker Landing Workspace & Public Demo Entry",
      },
    ],
    layoutVariant: "layoutType2",
    featured: true,
    githubUrl: "https://github.com/Dhruv1249/Pr-Tracker",
    liveUrl: "https://pr-tracker.dev/",
    metrics: [
      { value: "6", label: "Isolated microservice tiers" },
      { value: "12", label: "Autonomous agentic tools" },
      { value: "3x", label: "Multi-cloud regions (OCI, GCP, AWS)" },
    ],
    mockupType: "prtracker",
    mockupCaption: "Tripartite AI code review & HITL confirmation barrier",
    sections: [
      {
        title: "Autonomous Reasoning with HITL Guardrails",
        body: "Integrated Mistral devstral-2512 executing up to 10 reasoning loops across 12 tools. Destructive actions like merge_pr or close_pr pause behind a Human-in-the-Loop confirmation modal before execution.",
      },
      {
        title: "Zero-Trust Gateway & Immutable Audit Ledger",
        body: "The API gateway verifies HttpOnly JWT sessions, strips spoofed headers, and encrypts GitHub tokens with AES-256-GCM. All security events and tool calls write to an immutable MongoDB ledger protected by Mongoose middleware.",
      },
      {
        title: "Hybrid Multi-Cloud K3s & Jenkins CI/CD",
        body: "Deployed on OCI K3s behind a GCP HTTP(S) Load Balancer with AWS fallback, Traefik NativeLB, automated Let's Encrypt TLS via cert-manager, and multi-arch AMD64/ARM64 container builds.",
      },
    ],
  },
  {
    slug: "calyx",
    name: "Calyx",
    shortTag: "NASA Global Honoree",
    category: "AI & ML",
    timeline: "Sep 2025 — Oct 2025",
    role: "ML & Full-Stack Lead",
    summary:
      "Global plant phenology & pest intelligence trained on a 24 GB NASA MERRA-2 and ERA5 climate corpus.",
    editorialIntro:
      "Awarded Global Honorable Mention at the NASA Space Apps Challenge 2025—ranking in the Top 23 teams out of 11,500+ global submissions for modeling bloom timing deviations and ecological risks in real time.",
    disciplines: [
      "Hierarchical ML",
      "Geospatial GIS",
      "GPU Fluid Shaders",
    ],
    stack: [
      "Python / FastAPI",
      "XGBoost",
      "Next.js 16",
      "GeoTIFF / GDAL",
      "Gemini API",
      "WebGL Shaders",
    ],
    shaderColors: {
      primary: [0.12, 0.72, 0.48],
      secondary: [0.01, 0.14, 0.09],
    },
    imageSrc: "/images/work-calyx.png",
    layoutVariant: "layoutType3",
    featured: true,
    githubUrl:
      "https://github.com/Dhruv1249/Plant-Phenology-State-Detector",
    liveUrl: "https://plant-phenology-state-detector.vercel.app/",
    metrics: [
      { value: "23", label: "Top global teams of 11,500+" },
      { value: "24 GB", label: "NASA & ECMWF climate corpus" },
      { value: "75%", label: "Accuracy across 114 eco-targets" },
    ],
    mockupType: "calyx",
    mockupCaption: "Köppen-Geiger spatial polygon & 5-stage XGBoost inference",
    sections: [
      {
        title: "5-Stage Hierarchical Inference Pipeline",
        body: "Intersects map polygons with 5-arcminute Köppen-Geiger GeoTIFF rasters, samples 500 Monte Carlo coordinates per biome, predicts temperature, precipitation, and solar radiation via XGBoost regressors, and classifies host flora phenophases across ~900 plant species.",
      },
      {
        title: "Zero-Blocking GPU Navier-Stokes Canvas",
        body: "Authored a 1,299-line custom WebGL Navier-Stokes fluid simulation running entirely in fragment shaders with pressure Poisson solving and curl vorticity—delivering tactile motion at 60fps.",
      },
    ],
  },
  {
    slug: "open-overleaf",
    name: "Open Overleaf",
    shortTag: "LaTeX IDE + MCP",
    category: "Full Stack",
    timeline: "Jun 2026 — Aug 2026",
    role: "Creator & Principal Engineer",
    summary:
      "Self-hosted LaTeX IDE running database-free on GitHub with Monaco, TexLab LSP, and a 20-tool MCP server.",
    editorialIntro:
      "Reimagining academic and technical typesetting for AI-native workflows: live sub-second compilation, zero-checkout historical PDF previews, and a human-in-the-loop Gemini Copilot speaking directly over MCP.",
    disciplines: [
      "IDE & LSP Bridge",
      "MCP Protocol",
      "AI Copilot & Diffs",
    ],
    stack: [
      "TypeScript",
      "Next.js 16",
      "Monaco + TexLab",
      "MCP SDK",
      "TeX Live",
      "GitHub & Drive API",
    ],
    shaderColors: {
      primary: [0.42, 0.36, 1.0],
      secondary: [0.09, 0.04, 0.28],
    },
    imageSrc: "/images/work-overleaf-ide.jpg",
    gallery: [
      {
        src: "/images/work-overleaf-projects.png",
        caption: "GitHub-Backed LaTeX Workspaces & Live Engine Selector",
      },
    ],
    layoutVariant: "layoutType1",
    featured: true,
    githubUrl: "https://github.com/Dhruv1249/open-overleaf",
    metrics: [
      { value: "20", label: "MCP tools over Stdio & SSE" },
      { value: "<1s", label: "Unsaved buffer live preview" },
      { value: "0", label: "External databases required" },
    ],
    mockupType: "overleaf",
    mockupCaption: "Monaco + TexLab LSP + Inline HITL Copilot hunk diffs",
    sections: [
      {
        title: "Database-Free GitHub Canonical Storage",
        body: "Every save commits directly via the GitHub Contents API for native revision history and rollback, while unsaved editor overrides compile instantaneously in isolated /tmp sandboxes with 60-second process supervision.",
      },
      {
        title: "20-Tool MCP Server & AI Copilot",
        body: "Exposes file CRUD, surgical diff patching, chktex diagnostics, compilation logs, and Google Drive continuous PDF patching over MCP—allowing external agents and the built-in cascading Gemini Copilot to collaborate safely with per-hunk diff approval.",
      },
    ],
  },
  {
    slug: "escom-grid",
    name: "ESCOM Grid",
    shortTag: "500 msg/s Rust IoT",
    category: "Systems & Rust",
    timeline: "Jul 2026",
    role: "Systems & Backend Engineer",
    summary:
      "Real-time electrical grid fault localization engine in Rust ingesting 500 msgs/sec across 35,000 modeled power poles.",
    editorialIntro:
      "Slashing field fault localization from a two-hour manual patrol baseline to under two minutes of deterministic telemetry inference—resilient to 30% packet drops, silent modems, and 90-second clock drift.",
    disciplines: [
      "Deterministic Algorithms",
      "High-Throughput Rust",
      "Live Telemetry UI",
    ],
    stack: [
      "Rust (Actix-web)",
      "Tokio",
      "SQLx + PostgreSQL",
      "WebSockets",
      "Next.js + Leaflet",
      "Cloud Run",
    ],
    shaderColors: {
      primary: [0.22, 0.56, 0.96],
      secondary: [0.02, 0.08, 0.22],
    },
    imageSrc: "/images/work-escom.png",
    layoutVariant: "layoutType2",
    featured: true,
    githubUrl: "https://github.com/Dhruv1249/propel-assignment",
    liveUrl: "https://propel-assignment.vercel.app/",
    metrics: [
      { value: "500/s", label: "Sustained telemetry throughput" },
      { value: "35K", label: "Modeled subdivision poles" },
      { value: "<2m", label: "Automated fault localization" },
    ],
    mockupType: "escom",
    mockupCaption: "Hierarchical feeder collapse & Modified Prim's MST graph",
    sections: [
      {
        title: "Pure Deterministic Localization & Collapse",
        body: "Evaluates failure signatures top-down in O(N) time: collapsing all-dark feeders and transformers into single incidents, suppressing dead sensors when downstream poles report Live, and reconstructing missing pole topology via Modified Prim's MST.",
      },
      {
        title: "Telemetry-Verified Closed Loop",
        body: "Operator tickets cannot close prematurely—transitioning to Verified requires live restoration heartbeats from the affected subtree streamed via SQLx and Actix WebSockets.",
      },
    ],
  },
  {
    slug: "job-cruiser",
    name: "Job-cruiser",
    shortTag: "Go + Flutter + AI",
    category: "AI & ML",
    timeline: "Jun 2026 — Sep 2026",
    role: "Full-Stack & AI Engineer",
    summary:
      "Distributed job intelligence platform uniting Go/Gin, Flutter, and multi-model AI resume tailoring via MCP.",
    editorialIntro:
      "Indexes 10,600+ listings across 1,060+ companies with autonomous ATS discovery, circuit-broken NVIDIA NIM + Gemini matching cascades, and single-page LaTeX resume tightening loops.",
    disciplines: [
      "Distributed Systems",
      "AI Matching Cascade",
      "Cross-Platform Flutter",
    ],
    stack: [
      "Go (Gin / pgx)",
      "Flutter / Dart",
      "Python",
      "PostgreSQL 17",
      "NVIDIA NIM",
      "OCI + Docker",
    ],
    shaderColors: {
      primary: [0.5, 0.28, 0.95],
      secondary: [0.08, 0.03, 0.16],
    },
    imageSrc: "/images/work-jobcruiser.jpg",
    gallery: [
      {
        src: "/images/work-jobcruiser-mobile.jpg",
        caption: "Cross-Platform Flutter Mobile Client · Matched Jobs Inbox",
      },
      {
        src: "/images/work-jobcruiser-vault.png",
        caption: "Quick Fill Application Vault · Categorized Credentials",
      },
      {
        src: "/images/work-jobcruiser-prefs.png",
        caption: "Matching Preferences & Compensation Targets",
      },
    ],
    layoutVariant: "layoutType3",
    featured: true,
    githubUrl: "https://github.com/Dhruv1249/Job-cruiser",
    metrics: [
      { value: "10.6K+", label: "Job listings indexed" },
      { value: "1,060+", label: "Tracked companies & ATS" },
      { value: "130+", label: "Automated Go, Python & Flutter tests" },
    ],
    mockupType: "jobcruiser",
    mockupCaption: "Two-tier AI match cascade & automated 1-page LaTeX loop",
    sections: [
      {
        title: "Single-Writer Architecture & ATS Discovery",
        body: "PostgreSQL 17 is governed exclusively by the Go backend using SAVEPOINT batch upserts and AES-256-GCM credential encryption, while a concurrent Python crawler probes Greenhouse, Lever, Ashby, SmartRecruiters, and Workday.",
      },
      {
        title: "Autonomous Resume Tailoring Feedback Loop",
        body: "Communicates over JSON-RPC MCP with Open Overleaf to tailor LaTeX resumes per role, inspect compiled PDF page count, and run up to 3 Gemini tightening passes to guarantee crisp single-page output.",
      },
    ],
  },
  {
    slug: "ai-marketplace",
    name: "Marketplace AI",
    shortTag: "Multimodal AST Builder",
    category: "AI & ML",
    timeline: "Sep 2025 — Oct 2025",
    role: "Full-Stack AI Engineer",
    summary:
      "Multimodal photo-to-storefront generator turning product photos into editable landing pages via a 4,072-line JSON AST engine.",
    editorialIntro:
      "Combines Gemini 2.0 Flash multimodal synthesis, real-time SSE token streaming, and a full drag-and-drop WYSIWYG AST renderer deployed on Google Cloud Run.",
    disciplines: [
      "JSON AST Renderer",
      "Multimodal Gemini",
      "SSE Token Streaming",
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Gemini 2.0 Flash",
      "Firebase",
      "@dnd-kit",
      "Cloud Run",
    ],
    shaderColors: {
      primary: [0.345, 0.302, 1.0],
      secondary: [0.06, 0.02, 0.19],
    },
    imageSrc: "/images/work-marketplace.png",
    layoutVariant: "layoutType1",
    featured: false,
    githubUrl: "https://github.com/Dhruv1249/ai-marketplace-assistant",
    liveUrl:
      "https://ai-marketplace-assistant-162648101104.asia-south1.run.app/",
    metrics: [
      { value: "4,072", label: "Lines in JSON AST renderer" },
      { value: "10+", label: "Specialized AI mutation APIs" },
      { value: "4x", label: "Photo-to-storefront upload inputs" },
    ],
    mockupType: "marketplace",
    mockupCaption: "JSON AST visual renderer & natural-language page mutator",
    sections: [
      {
        title: "Recursive AST & Expression Engine",
        body: "Built an interpreter translating arbitrary JSON component trees into interactive React DOM elements with mustache expression evaluation, conditional rendering, and @dnd-kit section reordering.",
      },
    ],
  },
  {
    slug: "k8s-lifecycle-controller",
    name: "K8s Lifecycle",
    shortTag: "CRD-Free Operator",
    category: "Cloud & K8s",
    timeline: "Apr 2026 — May 2026",
    role: "Platform Engineer",
    summary:
      "CRD-free Kubernetes eviction operator governing ConfigMaps, Secrets, PVCs, and Services via standard annotations.",
    editorialIntro:
      "Zero Custom Resource Definitions, zero high-frequency polling—an ultra-lean Go controller-runtime operator packing distroless security into under 32 MiB of memory.",
    disciplines: [
      "Kubernetes Operators",
      "Unstructured Reconcilers",
      "Prometheus Metrics",
    ],
    stack: [
      "Go 1.21",
      "controller-runtime",
      "client-go",
      "Distroless",
      "RBAC",
      "Prometheus",
    ],
    shaderColors: {
      primary: [0.32, 0.42, 1.0],
      secondary: [0.04, 0.06, 0.18],
    },
    imageSrc: "/images/work-k8s.jpg",
    showMockupHero: true,
    layoutVariant: "layoutType2",
    featured: false,
    githubUrl: "https://github.com/Dhruv1249/k8s-lifecycle-management",
    metrics: [
      { value: "0", label: "CRDs required to deploy" },
      { value: "32 Mi", label: "Container memory footprint" },
      { value: "4", label: "Annotation eviction policies" },
    ],
    mockupType: "k8s",
    mockupCaption: "Two-phase grace period & dynamic RequeueAfter state machine",
    sections: [
      {
        title: "Dynamic Unstructured Reconciliation",
        body: "Maps ConfigMaps, Secrets, PVCs, and Services through a single generic unstructured reconciler evaluating RFC3339 deadlines, relative TTLs, cross-resource dependency bindings, and namespace drain events.",
      },
    ],
  },
  {
    slug: "varanasi-tours",
    name: "Varanasi Tours",
    shortTag: "Next.js + AI Travel",
    category: "Full Stack",
    timeline: "Nov 2025 — Jul 2026",
    role: "Freelance Full Stack Developer",
    summary:
      "Production hospitality platform with Google Sheets-as-CMS, Gemini custom itinerary generation, and automated PDF billing.",
    editorialIntro:
      "Built end-to-end for a real travel operator—eliminating 100% of manual booking administration with sub-second cached pages and instant PDF itinerary dispatch.",
    disciplines: [
      "Product Design",
      "Sheets-as-CMS",
      "AI Itinerary Builder",
    ],
    stack: [
      "Next.js 16",
      "Gemini API",
      "Google Sheets API",
      "Firebase",
      "NodeMailer",
      "Vercel",
    ],
    shaderColors: {
      primary: [0.85, 0.54, 0.22],
      secondary: [0.14, 0.08, 0.03],
    },
    imageSrc: "/images/work-varanasi.png",
    layoutVariant: "layoutType3",
    featured: false,
    liveUrl: "https://varanasitoursindia.com/",
    metrics: [
      { value: "100%", label: "Booking admin automated" },
      { value: "4", label: "Dedicated destination hubs" },
      { value: "<1s", label: "Cached CMS page loads" },
    ],
    mockupType: "varanasi",
    mockupCaption: "Gemini day-by-day itinerary builder & PDF invoice pipeline",
    sections: [
      {
        title: "Zero-Friction Owner CMS & Revalidation",
        body: "Empowered the business owner to update pricing, hotels, and packages directly inside Google Sheets, triggering Vercel on-demand revalidation via Google Apps Script without touching code.",
      },
    ],
  },
  {
    slug: "acer-sense-pro",
    name: "Acer Sense Pro",
    shortTag: "Dux Shell Hardware Plugin",
    category: "Systems & Rust",
    timeline: "2026 — Present",
    role: "Creator & Maintainer",
    summary:
      "Open-source Dux Shell hardware control center for Acer Nitro & Predator laptops backed by Linuwu-Sense sysfs nodes.",
    editorialIntro:
      "Created to bring complete Linux hardware parity to Dux Shell (DankMaterialShell)—uniting Quickshell QML controls, custom CPU/GPU fan curves, 4-zone RGB lighting, battery calibration, LCD overdrive, and Polkit privilege elevation.",
    disciplines: [
      "Linux Kernel Sysfs",
      "Quickshell & QML",
      "Polkit Elevation",
    ],
    stack: [
      "QML / Quickshell",
      "POSIX Shell",
      "Linuwu-Sense",
      "Polkit (pkexec)",
      "envycontrol",
      "Dux Shell ≥2.0",
    ],
    shaderColors: {
      primary: [0.58, 0.44, 1.0],
      secondary: [0.06, 0.04, 0.14],
    },
    imageSrc: "/images/work-acer-sense-overview.png",
    gallery: [
      {
        src: "/images/work-acer-sense-overview.png",
        caption: "Overview · ACPI Power Profiles, Live Thermals & Custom Fan Curves",
      },
      {
        src: "/images/work-acer-sense-features.png",
        caption: "Features · 80% Charge Limiter, Calibration Cycle & LCD Overdrive",
      },
      {
        src: "/images/work-acer-sense-keyboard.png",
        caption: "Keyboard RGB · 8 Dynamic Effects & 4-Zone Per-Key Customization",
      },
    ],
    layoutVariant: "layoutType1",
    featured: false,
    githubUrl: "https://github.com/Dhruv1249/dms-acer-sense",
    metrics: [
      { value: "8", label: "Dynamic RGB lighting modes" },
      { value: "5", label: "ACPI power profile presets" },
      { value: "0", label: "Idle dGPU polling wakeups" },
    ],
    mockupType: "acersense",
    mockupCaption: "Dux Shell bar widget · Linuwu-Sense sysfs & custom fan/RGB controls",
    sections: [
      {
        title: "Full Sysfs Parity & Whitelisted Polkit Helper",
        body: "Interfaces directly with linuwu-sense DKMS sysfs paths through a strictly validated POSIX helper (/usr/local/bin/acer-ctl), supporting one-click in-extension Polkit pkexec setup for fan curves, battery limits, LCD overdrive, and 4-zone RGB control.",
      },
      {
        title: "Zero-Drain Telemetry Across Intel, AMD & NVIDIA",
        body: "Supports coretemp (Intel), k10temp/zenpower (AMD Ryzen), envycontrol GPU MUX switching, and lazy nvidia-smi querying so discrete GPUs incur zero power wakeups whenever the popout is closed.",
      },
    ],
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);

/** Returns true when the project hero/card should showcase its real UI screenshot cleanly. */
export function usesRealScreenshot(project: ProjectItem): boolean {
  return !project.showMockupHero;
}
