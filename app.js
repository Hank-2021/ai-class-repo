const THEMES = [
  { id: "terminal", label: "Terminal Glow" },
  { id: "midnight", label: "Midnight Circuit" },
  { id: "sunset", label: "Sunset Bloom" },
  { id: "pastel", label: "Pastel Neon" },
  { id: "slate", label: "Slate Pulse" },
];

const CHARSETS = [
  { id: "classic", label: "Classic @#* mix", chars: "@#&%$*+=-:. " },
  { id: "angular", label: "Angular /\\|", chars: "/\\|+-=_:. " },
  { id: "dots", label: "Bubbly dots", chars: "oO0*+. " },
  { id: "sparse", label: "Sparse minimal", chars: "#+:-. " },
  { id: "bold", label: "Bold blocks", chars: "##@@**++==--..  " },
];

const PATTERN_DEFINITIONS = [
  { id: "spiral", label: "Spiral bloom", note: "Logarithmic spiral inspired by neofetch logos." },
  { id: "maze", label: "Maze lines", note: "Terminal maze using slash ladders." },
  { id: "cubes", label: "Iso cubes", note: "Wireframe cubes drifting in space." },
  { id: "vortex", label: "Vortex waves", note: "Rippled sine interference pattern." },
  { id: "glyph", label: "Glyph field", note: "Random glyph constellations." },
];

const MOTION_DEFINITIONS = [
  { id: "drift", label: "Diagonal drift", note: "Slow slide across the panel." },
  { id: "bounce", label: "Edge bounce", note: "Bounces off borders with inertia." },
  { id: "pulse", label: "Breathing pulse", note: "Scales in/out like breathing." },
  { id: "fill-reset", label: "Fill + reset", note: "Fills screen before resetting." },
  { id: "shatter", label: "Shatter wander", note: "Teleports and shrinks randomly." },
];

const PATTERN_PRESETS = [
  {
    id: "neon-spiral",
    label: "Neon Spiral Drift",
    pattern: "spiral",
    behavior: "drift",
    theme: "terminal",
    density: 0.85,
    speed: 1.1,
    charSet: "classic",
    colors: ["#63ffd1", "#f06292"],
    notes: "Retro swirl inspired by Arch & Mint ASCII logos.",
  },
  {
    id: "maze-noir",
    label: "Maze Noir Bounce",
    pattern: "maze",
    behavior: "bounce",
    theme: "midnight",
    density: 0.7,
    speed: 0.95,
    charSet: "angular",
    colors: ["#ff9b00", "#ffe066"],
    notes: "Slash mazes that ricochet across the viewport.",
  },
  {
    id: "hologrid",
    label: "Hologrid Cubes",
    pattern: "cubes",
    behavior: "pulse",
    theme: "slate",
    density: 0.78,
    speed: 0.8,
    charSet: "sparse",
    colors: ["#64c9ff", "#7dffda"],
    notes: "Breathing wireframe cubes with subtle gradients.",
  },
  {
    id: "solar-fill",
    label: "Solar Bloom Fill",
    pattern: "vortex",
    behavior: "fill-reset",
    theme: "sunset",
    density: 0.75,
    speed: 1.15,
    charSet: "classic",
    colors: ["#ff6f61", "#ffc371"],
    notes: "Screen slowly floods with solar arcs then resets.",
  },
  {
    id: "glyph-wander",
    label: "Glyph Wander",
    pattern: "glyph",
    behavior: "shatter",
    theme: "pastel",
    density: 0.65,
    speed: 1.3,
    charSet: "dots",
    colors: ["#f4bfff", "#bff4e4"],
    notes: "Random glyph constellations that teleport around.",
  },
];

const state = {
  presetId: PATTERN_PRESETS[0].id,
  pattern: "spiral",
  behavior: "drift",
  theme: "terminal",
  density: 0.85,
  speed: 1.1,
  charSetId: "classic",
  colorPrimary: "#63ffd1",
  colorSecondary: "#f06292",
  rows: 32,
  cols: 80,
  notes: "",
};

const runtime = {
  phase: 0,
  offsetX: 0,
  offsetY: 0,
  vx: 0.18,
  vy: -0.12,
  scale: 1,
  scaleDir: 1,
  fillRatio: 0,
  shatterTimer: 0,
  seed: Math.random() * 1000,
};

const refs = {
  presetSelect: document.getElementById("presetSelect"),
  patternSelect: document.getElementById("patternSelect"),
  motionSelect: document.getElementById("motionSelect"),
  themeSelect: document.getElementById("themeSelect"),
  densityRange: document.getElementById("densityRange"),
  speedRange: document.getElementById("speedRange"),
  charsetSelect: document.getElementById("charsetSelect"),
  colorPrimary: document.getElementById("colorPrimary"),
  colorSecondary: document.getElementById("colorSecondary"),
  notesInput: document.getElementById("notesInput"),
  randomizeBtn: document.getElementById("randomizeBtn"),
  asciiDisplay: document.getElementById("asciiDisplay"),
  previewTitle: document.getElementById("previewTitle"),
  presetTheme: document.getElementById("presetTheme"),
  presetBehavior: document.getElementById("presetBehavior"),
};

function init() {
  populateSelect(refs.themeSelect, THEMES);
  populateSelect(refs.presetSelect, PATTERN_PRESETS);
  populateSelect(refs.patternSelect, PATTERN_DEFINITIONS);
  populateSelect(refs.motionSelect, MOTION_DEFINITIONS);
  populateSelect(refs.charsetSelect, CHARSETS);

  refs.randomizeBtn.addEventListener("click", () => {
    const randomPreset =
      PATTERN_PRESETS[Math.floor(Math.random() * PATTERN_PRESETS.length)];
    applyPreset(randomPreset.id);
  });

  refs.presetSelect.addEventListener("change", (e) => applyPreset(e.target.value));
  refs.patternSelect.addEventListener("change", (e) => {
    state.presetId = null;
    updateState({ pattern: e.target.value });
  });
  refs.motionSelect.addEventListener("change", (e) => {
    state.presetId = null;
    updateState({ behavior: e.target.value });
  });
  refs.themeSelect.addEventListener("change", (e) => {
    updateState({ theme: e.target.value });
    applyTheme(state.theme);
  });
  refs.densityRange.addEventListener("input", (e) =>
    updateState({ density: parseFloat(e.target.value) })
  );
  refs.speedRange.addEventListener("input", (e) =>
    updateState({ speed: parseFloat(e.target.value) })
  );
  refs.charsetSelect.addEventListener("change", (e) =>
    updateState({ charSetId: e.target.value })
  );
  refs.colorPrimary.addEventListener("input", (e) =>
    updateState({ colorPrimary: e.target.value }, { updateColors: true })
  );
  refs.colorSecondary.addEventListener("input", (e) =>
    updateState({ colorSecondary: e.target.value }, { updateColors: true })
  );
  refs.notesInput.addEventListener("input", (e) =>
    updateState({ notes: e.target.value })
  );

  applyPreset(state.presetId);
  applyTheme(state.theme);
  computeGridSize();
  window.addEventListener("resize", () => computeGridSize());
  requestAnimationFrame(animationLoop);
}

function populateSelect(select, options) {
  select.innerHTML = options
    .map((opt) => `<option value="${opt.id}">${opt.label}</option>`)
    .join("");
}

function applyPreset(presetId) {
  const preset = PATTERN_PRESETS.find((item) => item.id === presetId);
  if (!preset) return;

  Object.assign(state, {
    presetId: preset.id,
    pattern: preset.pattern,
    behavior: preset.behavior,
    theme: preset.theme,
    density: preset.density,
    speed: preset.speed,
    charSetId: preset.charSet,
    colorPrimary: preset.colors[0],
    colorSecondary: preset.colors[1],
    notes: preset.notes,
  });

  refs.presetSelect.value = preset.id;
  refs.patternSelect.value = preset.pattern;
  refs.motionSelect.value = preset.behavior;
  refs.themeSelect.value = preset.theme;
  refs.densityRange.value = preset.density;
  refs.speedRange.value = preset.speed;
  refs.charsetSelect.value = preset.charSet;
  refs.colorPrimary.value = preset.colors[0];
  refs.colorSecondary.value = preset.colors[1];
  refs.notesInput.value = preset.notes ?? "";

  applyTheme(state.theme);
  applyCustomColors();
  syncPreviewText();
}

function updateState(patch, { updateColors = false } = {}) {
  Object.assign(state, patch);
  if (patch.theme) {
    applyTheme(patch.theme);
  }
  if (patch.colorPrimary || patch.colorSecondary || updateColors) {
    applyCustomColors();
    syncLegendDots();
  }
  syncPreviewText();
}

function applyTheme(themeId) {
  document.body.dataset.theme = themeId;
  // Reset inline overrides to allow theme defaults.
  document.body.style.removeProperty("--accent");
  document.body.style.removeProperty("--accent-secondary");
  syncLegendDots();
}

function applyCustomColors() {
  document.body.style.setProperty("--accent", state.colorPrimary);
  document.body.style.setProperty("--accent-secondary", state.colorSecondary);
}

function syncPreviewText() {
  const patternLabel =
    PATTERN_DEFINITIONS.find((p) => p.id === state.pattern)?.label ?? state.pattern;
  const behaviorLabel =
    MOTION_DEFINITIONS.find((m) => m.id === state.behavior)?.label ?? state.behavior;
  refs.previewTitle.textContent =
    PATTERN_PRESETS.find((p) => p.id === state.presetId)?.label || patternLabel;
  refs.presetTheme.textContent = `${state.theme} theme`;
  refs.presetBehavior.textContent = `${behaviorLabel.toLowerCase()}`;
}

function syncLegendDots() {
  document
    .querySelectorAll(".legend-dot.primary")
    .forEach((dot) => (dot.style.color = state.colorPrimary));
  document
    .querySelectorAll(".legend-dot.secondary")
    .forEach((dot) => (dot.style.color = state.colorSecondary));
}

function computeGridSize() {
  const rect = refs.asciiDisplay.getBoundingClientRect();
  const charWidth = 8;
  const charHeight = 14;
  state.cols = Math.max(48, Math.floor(rect.width / charWidth));
  state.rows = Math.max(22, Math.floor(rect.height / charHeight));
}

function animationLoop(timestamp) {
  renderFrame(timestamp);
  requestAnimationFrame(animationLoop);
}

function renderFrame(timestamp) {
  applyBehavior(state.behavior, timestamp);
  const patternFn = PATTERN_RENDERERS[state.pattern] || PATTERN_RENDERERS.spiral;
  const grid = patternFn(state);
  refs.asciiDisplay.innerHTML = gridToHtml(grid);
}

function applyBehavior(behavior, timestamp) {
  const speed = state.speed;
  runtime.phase += 0.015 * speed;

  switch (behavior) {
    case "drift":
      runtime.offsetX += 0.035 * speed;
      runtime.offsetY += 0.02 * speed;
      break;
    case "bounce":
      runtime.offsetX += runtime.vx * speed;
      runtime.offsetY += runtime.vy * speed;
      if (Math.abs(runtime.offsetX) > state.cols * 0.25) runtime.vx *= -1;
      if (Math.abs(runtime.offsetY) > state.rows * 0.25) runtime.vy *= -1;
      break;
    case "pulse":
      runtime.scale += runtime.scaleDir * 0.01 * speed;
      if (runtime.scale > 1.45 || runtime.scale < 0.7) runtime.scaleDir *= -1;
      break;
    case "fill-reset":
      runtime.fillRatio += 0.01 * speed;
      if (runtime.fillRatio > 1.05) {
        runtime.fillRatio = 0;
        runtime.seed = Math.random() * 1000;
      }
      break;
    case "shatter":
      runtime.shatterTimer -= 0.01 * speed;
      if (runtime.shatterTimer <= 0) {
        runtime.offsetX = (Math.random() - 0.5) * state.cols * 0.4;
        runtime.offsetY = (Math.random() - 0.5) * state.rows * 0.4;
        runtime.scale = 0.6 + Math.random() * 0.6;
        runtime.shatterTimer = 1.2 + Math.random();
        runtime.seed = Math.random() * 1000;
      } else {
        runtime.scale += (1 - runtime.scale) * 0.04;
      }
      break;
    default:
      break;
  }
}

const PATTERN_RENDERERS = {
  spiral: (state) => {
    const grid = [];
    const centerX = state.cols / 2 + runtime.offsetX * 0.1;
    const centerY = state.rows / 2 + runtime.offsetY * 0.1;
    for (let y = 0; y < state.rows; y++) {
      const row = [];
      for (let x = 0; x < state.cols; x++) {
        const dx = (x - centerX) / (runtime.scale || 1);
        const dy = (y - centerY) / (runtime.scale || 1);
        const angle = Math.atan2(dy, dx);
        const radius = Math.sqrt(dx * dx + dy * dy);
        const spiral = Math.sin(radius * 0.35 - angle * 2 + runtime.phase * 3);
        const intensity = normalize((spiral + 1) / 2);
        row.push(intensity);
      }
      grid.push(row);
    }
    return grid;
  },

  maze: (state) => {
    const grid = [];
    for (let y = 0; y < state.rows; y++) {
      const row = [];
      for (let x = 0; x < state.cols; x++) {
        const n =
          noise2D(
            x * 0.45 + runtime.offsetX * 0.3,
            y * 0.4 + runtime.offsetY * 0.3,
            runtime.seed
          ) *
          0.8 +
          noise2D(x * 0.1, y * 0.1, runtime.seed * 0.5) * 0.2;
        const slash =
          (Math.floor(x / 2 + runtime.phase * 5) + Math.floor(y / 2)) % 2 === 0
            ? 0.9
            : 0.3;
        row.push(normalize(n * 0.7 + slash * 0.3));
      }
      grid.push(row);
    }
    return grid;
  },

  cubes: (state) => {
    const grid = [];
    for (let y = 0; y < state.rows; y++) {
      const row = [];
      for (let x = 0; x < state.cols; x++) {
        const tileX = ((x * 0.5 + runtime.offsetX) % 6 + 6) % 6;
        const tileY = ((y * 0.7 + runtime.offsetY) % 6 + 6) % 6;
        const edge =
          tileX < 1.2 || tileY < 1.2 || Math.abs(tileX - tileY) < 0.6 ? 1 : 0.2;
        const pulse = 0.5 + Math.sin(runtime.phase * 4 + x * 0.2 + y * 0.1) * 0.5;
        row.push(normalize(edge * 0.8 + pulse * 0.2));
      }
      grid.push(row);
    }
    return grid;
  },

  vortex: (state) => {
    const grid = [];
    for (let y = 0; y < state.rows; y++) {
      const row = [];
      for (let x = 0; x < state.cols; x++) {
        const wave1 = Math.sin((x + runtime.phase * 40) * 0.06);
        const wave2 = Math.cos((y - runtime.phase * 50) * 0.05);
        const mix = (wave1 + wave2 + 2) / 4;
        const fillMask =
          state.behavior === "fill-reset"
            ? Math.min(1, runtime.fillRatio * (y / state.rows + 0.2))
            : 1;
        row.push(normalize(mix * fillMask));
      }
      grid.push(row);
    }
    return grid;
  },

  glyph: (state) => {
    const grid = [];
    for (let y = 0; y < state.rows; y++) {
      const row = [];
      for (let x = 0; x < state.cols; x++) {
        const n = noise2D(
          (x + runtime.offsetX * 2) * 0.2,
          (y + runtime.offsetY * 2) * 0.2,
          runtime.seed + runtime.phase * 30
        );
        const burst =
          Math.sin((x + y + runtime.phase * 50) * 0.15 + n * 6) * 0.5 + 0.5;
        const scaleFactor = 1 / Math.max(runtime.scale, 0.35);
        row.push(normalize((n * 0.5 + burst * 0.5) * scaleFactor));
      }
      grid.push(row);
    }
    return grid;
  },
};

function gridToHtml(grid) {
  const charSet = CHARSETS.find((set) => set.id === state.charSetId)?.chars ?? "@#*+=-:. ";
  const density = state.density;
  const lines = grid.map((row, rowIndex) =>
    row
      .map((value, colIndex) => {
        const char = pickChar(value, charSet, density);
        const color = lerpColor(
          state.colorPrimary,
          state.colorSecondary,
          (value + Math.sin((rowIndex + colIndex + runtime.phase * 20) * 0.05)) * 0.5
        );
        return `<span style="color:${color}">${char}</span>`;
      })
      .join("")
  );
  return lines.join("\n");
}

function pickChar(value, charSet, density) {
  const normalized = clamp(Math.pow(value, density), 0, 1);
  const idx = Math.min(charSet.length - 1, Math.floor(normalized * charSet.length));
  return charSet[idx] ?? " ";
}

function normalize(num) {
  if (Number.isNaN(num)) return 0;
  return clamp(num, 0, 1);
}

function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num));
}

function lerpColor(a, b, t) {
  const colorA = hexToRgb(a);
  const colorB = hexToRgb(b);
  const mix = (key) => Math.round(colorA[key] + (colorB[key] - colorA[key]) * clamp(t, 0, 1));
  return `rgb(${mix("r")}, ${mix("g")}, ${mix("b")})`;
}

function hexToRgb(hex) {
  const parsed = hex.replace("#", "");
  const bigint = parseInt(parsed, 16);
  if (parsed.length === 3) {
    const r = (bigint >> 8) & 0xf;
    const g = (bigint >> 4) & 0xf;
    const b = bigint & 0xf;
    return { r: r * 17, g: g * 17, b: b * 17 };
  }
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function noise2D(x, y, seed = 0) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719);
  return s - Math.floor(s);
}

document.addEventListener("DOMContentLoaded", init);
