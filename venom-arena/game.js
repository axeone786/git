const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WIDTH = 1280;
const HEIGHT = 720;
const FLOOR_Y = 606;
let renderScale = 1;

const keys = new Set();
const justPressed = new Set();
const mouse = { x: 0, y: 0, down: false, clicked: false };

const soloKeys = {
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  down: ["KeyS", "ArrowDown"],
  jump: ["KeyW", "ArrowUp", "Space"],
  light: ["KeyJ", "KeyZ"],
  special: ["KeyK", "KeyX"],
  dash: ["KeyL", "KeyC", "ShiftLeft", "ShiftRight"],
  ultimate: ["KeyU"]
};

const p1Keys = {
  left: ["KeyA"],
  right: ["KeyD"],
  down: ["KeyS"],
  jump: ["KeyW", "Space"],
  light: ["KeyF"],
  special: ["KeyG"],
  dash: ["KeyH"],
  ultimate: ["KeyR"]
};

const p2Keys = {
  left: ["ArrowLeft"],
  right: ["ArrowRight"],
  down: ["ArrowDown"],
  jump: ["ArrowUp", "Enter"],
  light: ["KeyJ"],
  special: ["KeyK"],
  dash: ["KeyL", "ShiftRight"],
  ultimate: ["KeyU"]
};

const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const hexToRgb = (hex) => {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
};
const rgba = (hex, alpha) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

function resizeCanvas() {
  renderScale = Math.min(window.devicePixelRatio || 1, 2.25);
  canvas.width = Math.round(WIDTH * renderScale);
  canvas.height = Math.round(HEIGHT * renderScale);
  ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const fighters = [
  {
    id: "vpeak",
    name: "Nox",
    title: "Venom Operative",
    palette: {
      primary: "#1c2a2b",
      secondary: "#354747",
      trim: "#58ff7b",
      accent: "#a8ff60",
      dark: "#071010",
      glow: "rgba(86, 255, 123, 0.65)"
    },
    stats: { speed: 520, jump: 900, weight: 1, power: 1 },
    special: "poison",
    ultimate: "venomRain",
    bio: "Venom pressure, toxic traps, sky-falling poison."
  },
  {
    id: "astra",
    name: "Astra Byte",
    title: "Star Coder",
    palette: {
      primary: "#23315f",
      secondary: "#5d7eff",
      trim: "#ffd84d",
      accent: "#92f1ff",
      dark: "#101633",
      glow: "rgba(141, 241, 255, 0.58)"
    },
    stats: { speed: 560, jump: 930, weight: 0.92, power: 0.92 },
    special: "star",
    ultimate: "mineShift",
    bio: "Fast movement, star shot, ten seconds of shift mines."
  },
  {
    id: "forge",
    name: "Pyroforge",
    title: "Arcade Smith",
    palette: {
      primary: "#40222b",
      secondary: "#ff5d46",
      trim: "#ffd166",
      accent: "#fff0a6",
      dark: "#1a1114",
      glow: "rgba(255, 92, 70, 0.55)"
    },
    stats: { speed: 455, jump: 820, weight: 1.2, power: 1.22 },
    special: "flare",
    ultimate: "overdrive",
    bio: "Heavy hits, fiery lift, max-stat overdrive."
  },
  {
    id: "tide",
    name: "Tide Zero",
    title: "Wave Runner",
    palette: {
      primary: "#103447",
      secondary: "#27c2d6",
      trim: "#b5fff5",
      accent: "#4bffcf",
      dark: "#071820",
      glow: "rgba(56, 225, 241, 0.55)"
    },
    stats: { speed: 500, jump: 875, weight: 1.03, power: 0.98 },
    special: "wave",
    ultimate: "forceField",
    bio: "Water control, steady spacing, knockback force field."
  },
  {
    id: "volt",
    name: "Speed Demon",
    title: "Circuit Sprinter",
    palette: {
      primary: "#26233e",
      secondary: "#f4ff4d",
      trim: "#65e4ff",
      accent: "#ffffff",
      dark: "#101027",
      glow: "rgba(244, 255, 77, 0.52)"
    },
    stats: { speed: 610, jump: 890, weight: 0.88, power: 0.9 },
    special: "bolt",
    ultimate: "stormSprint",
    bio: "Lightning bolts, doubled speed, fearless chases."
  },
  {
    id: "ember",
    name: "Ember Ronin",
    title: "Ash Duelist",
    palette: { primary: "#3a1819", secondary: "#d94f35", trim: "#ffb44d", accent: "#fff1a8", dark: "#140809", glow: "rgba(255, 180, 77, 0.56)" },
    stats: { speed: 505, jump: 850, weight: 1.06, power: 1.12 },
    special: "flare",
    ultimate: "overdrive",
    variant: "horn",
    bio: "Blade-fast fire pressure and brutal corner bursts."
  },
  {
    id: "frost",
    name: "Frost Vale",
    title: "Cryo Sentinel",
    palette: { primary: "#153044", secondary: "#6bb9e9", trim: "#d7fbff", accent: "#91f4ff", dark: "#071119", glow: "rgba(145, 244, 255, 0.52)" },
    stats: { speed: 470, jump: 840, weight: 1.14, power: 1.02 },
    special: "wave",
    ultimate: "forceField",
    variant: "crest",
    bio: "Heavy ice control, safe spacing, armored patience."
  },
  {
    id: "shade",
    name: "Shade Vanta",
    title: "Night Agent",
    palette: { primary: "#191827", secondary: "#4e486d", trim: "#c59cff", accent: "#f1dcff", dark: "#07070d", glow: "rgba(197, 156, 255, 0.52)" },
    stats: { speed: 590, jump: 925, weight: 0.9, power: 0.93 },
    special: "star",
    ultimate: "mineShift",
    variant: "visor",
    bio: "Fast silent angles, traps, and sharp punish windows."
  },
  {
    id: "lotus",
    name: "Lotus Arc",
    title: "Petal Monk",
    palette: { primary: "#1c2f26", secondary: "#ef6aa0", trim: "#ffcadc", accent: "#94ffbd", dark: "#07110c", glow: "rgba(255, 202, 220, 0.5)" },
    stats: { speed: 540, jump: 910, weight: 0.96, power: 0.98 },
    special: "poison",
    ultimate: "venomRain",
    variant: "halo",
    bio: "Elegant poison arcs with floaty aerial follow-ups."
  },
  {
    id: "iron",
    name: "Iron Howl",
    title: "Metro Bruiser",
    palette: { primary: "#33373c", secondary: "#7b838b", trim: "#ffdf6d", accent: "#ffffff", dark: "#101215", glow: "rgba(255, 223, 109, 0.48)" },
    stats: { speed: 430, jump: 790, weight: 1.3, power: 1.28 },
    special: "flare",
    ultimate: "overdrive",
    variant: "block",
    bio: "Slow, loud, and terrifying when the hit lands."
  },
  {
    id: "prism",
    name: "Prism Lux",
    title: "Glass Magician",
    palette: { primary: "#20244b", secondary: "#9c6dff", trim: "#7dfff5", accent: "#ffd8ff", dark: "#090b1d", glow: "rgba(125, 255, 245, 0.55)" },
    stats: { speed: 555, jump: 930, weight: 0.88, power: 0.9 },
    special: "star",
    ultimate: "mineShift",
    variant: "halo",
    bio: "Glass-bright projectiles and tricky mine setups."
  },
  {
    id: "echo",
    name: "Echo Drift",
    title: "Sound Runner",
    palette: { primary: "#12283a", secondary: "#2f87a7", trim: "#f8ff70", accent: "#b9f6ff", dark: "#061018", glow: "rgba(248, 255, 112, 0.5)" },
    stats: { speed: 600, jump: 900, weight: 0.9, power: 0.9 },
    special: "bolt",
    ultimate: "stormSprint",
    variant: "visor",
    bio: "Rhythm dashes, sonic sparks, and fast exits."
  },
  {
    id: "lunar",
    name: "Lunar Koi",
    title: "Moon Tide",
    palette: { primary: "#112640", secondary: "#516db6", trim: "#eef4ff", accent: "#8dffcf", dark: "#070d17", glow: "rgba(238, 244, 255, 0.48)" },
    stats: { speed: 500, jump: 950, weight: 0.98, power: 0.96 },
    special: "wave",
    ultimate: "forceField",
    variant: "crest",
    bio: "Moonlit movement with smooth water knockback."
  },
  {
    id: "blade",
    name: "Blade Finch",
    title: "Sky Cutter",
    palette: { primary: "#253238", secondary: "#e8e8e8", trim: "#ff5c8a", accent: "#ffffff", dark: "#0a1012", glow: "rgba(255, 92, 138, 0.52)" },
    stats: { speed: 575, jump: 940, weight: 0.94, power: 1.0 },
    special: "star",
    ultimate: "stormSprint",
    variant: "wing",
    bio: "Air-focused slashes and high-speed chase routes."
  },
  {
    id: "quake",
    name: "Quake Unit",
    title: "Fault Breaker",
    palette: { primary: "#3b2e24", secondary: "#8b6d4d", trim: "#ff9f45", accent: "#ffe0a6", dark: "#150f0a", glow: "rgba(255, 159, 69, 0.5)" },
    stats: { speed: 440, jump: 805, weight: 1.26, power: 1.24 },
    special: "flare",
    ultimate: "forceField",
    variant: "block",
    bio: "Grounded pressure with explosive anti-air control."
  },
  {
    id: "nova",
    name: "Nova Saint",
    title: "Solar Ace",
    palette: { primary: "#38284d", secondary: "#ff8f4d", trim: "#fff06d", accent: "#ffffff", dark: "#120a18", glow: "rgba(255, 240, 109, 0.56)" },
    stats: { speed: 530, jump: 895, weight: 1.0, power: 1.08 },
    special: "star",
    ultimate: "overdrive",
    variant: "halo",
    bio: "Solar bursts, clean spacing, and radiant finishers."
  },
  {
    id: "glitch",
    name: "Glitch Hex",
    title: "Broken Code",
    palette: { primary: "#171b2a", secondary: "#00c2a8", trim: "#ff4fd8", accent: "#d9fff9", dark: "#05070d", glow: "rgba(255, 79, 216, 0.5)" },
    stats: { speed: 585, jump: 920, weight: 0.9, power: 0.92 },
    special: "bolt",
    ultimate: "mineShift",
    variant: "visor",
    bio: "Jittery speed, digital traps, and odd angles."
  },
  {
    id: "aurora",
    name: "Aurora Nyx",
    title: "Light Weaver",
    palette: { primary: "#1c2344", secondary: "#6e8cff", trim: "#a7ffeb", accent: "#ffe2ff", dark: "#080b18", glow: "rgba(167, 255, 235, 0.52)" },
    stats: { speed: 545, jump: 945, weight: 0.93, power: 0.94 },
    special: "wave",
    ultimate: "forceField",
    variant: "halo",
    bio: "Elegant shields and luminous mid-range control."
  },
  {
    id: "reef",
    name: "Reef Breaker",
    title: "Coral Guard",
    palette: { primary: "#173a38", secondary: "#ff7f6e", trim: "#72ffdc", accent: "#fff1d7", dark: "#061211", glow: "rgba(114, 255, 220, 0.5)" },
    stats: { speed: 480, jump: 850, weight: 1.12, power: 1.06 },
    special: "wave",
    ultimate: "venomRain",
    variant: "crest",
    bio: "Splashy pressure with toxic coral zoning."
  },
  {
    id: "onyx",
    name: "Onyx Crown",
    title: "Royal Heavy",
    palette: { primary: "#201825", secondary: "#5d4768", trim: "#f4c95d", accent: "#fff5ce", dark: "#08050a", glow: "rgba(244, 201, 93, 0.48)" },
    stats: { speed: 420, jump: 800, weight: 1.34, power: 1.3 },
    special: "flare",
    ultimate: "overdrive",
    variant: "horn",
    bio: "Regal, heavy, and built to delete stocks."
  },
  {
    id: "pulse",
    name: "Pulse Mako",
    title: "Bio Racer",
    palette: { primary: "#152e31", secondary: "#2ff0a4", trim: "#e7ff5a", accent: "#ffffff", dark: "#061111", glow: "rgba(231, 255, 90, 0.52)" },
    stats: { speed: 620, jump: 885, weight: 0.86, power: 0.88 },
    special: "bolt",
    ultimate: "stormSprint",
    variant: "fin",
    bio: "Fastest ground speed, risky hits, bright exits."
  },
  {
    id: "spectra",
    name: "Spectra Vale",
    title: "Ghost Lens",
    palette: { primary: "#20223b", secondary: "#6c6f8f", trim: "#d8fff9", accent: "#c1a7ff", dark: "#070812", glow: "rgba(216, 255, 249, 0.48)" },
    stats: { speed: 555, jump: 920, weight: 0.91, power: 0.91 },
    special: "star",
    ultimate: "mineShift",
    variant: "visor",
    bio: "Ghostly spacing, delayed traps, quick punishes."
  },
  {
    id: "cipher",
    name: "Cipher Rex",
    title: "Data Knight",
    palette: { primary: "#152238", secondary: "#4268a6", trim: "#62ff84", accent: "#dfffe7", dark: "#050b13", glow: "rgba(98, 255, 132, 0.5)" },
    stats: { speed: 515, jump: 875, weight: 1.02, power: 1.03 },
    special: "poison",
    ultimate: "venomRain",
    variant: "block",
    bio: "Encrypted poison patterns and sturdy mid-stage play."
  },
  {
    id: "magma",
    name: "Magma Rook",
    title: "Core Warden",
    palette: { primary: "#341916", secondary: "#a13f2b", trim: "#ff6f3c", accent: "#ffd1a6", dark: "#110605", glow: "rgba(255, 111, 60, 0.5)" },
    stats: { speed: 450, jump: 815, weight: 1.24, power: 1.25 },
    special: "flare",
    ultimate: "overdrive",
    variant: "block",
    bio: "Molten armor, punishing specials, huge knockback."
  },
  {
    id: "zephyr",
    name: "Zephyr Nine",
    title: "Wind Pilot",
    palette: { primary: "#182d36", secondary: "#73b9d8", trim: "#e5ff78", accent: "#ffffff", dark: "#071014", glow: "rgba(229, 255, 120, 0.5)" },
    stats: { speed: 605, jump: 965, weight: 0.84, power: 0.86 },
    special: "wave",
    ultimate: "stormSprint",
    variant: "wing",
    bio: "Air speed, wind arcs, and feather-light movement."
  }
];

const statProfiles = {
  vpeak: { range: 1.1, defense: 1.02, control: 1.06, meter: 1.12 },
  astra: { range: 1.08, defense: 0.92, control: 1.18, meter: 1.2 },
  forge: { range: 0.94, defense: 1.2, control: 0.86, meter: 0.94 },
  tide: { range: 1.18, defense: 1.08, control: 1, meter: 1.03 },
  volt: { range: 0.96, defense: 0.88, control: 1.3, meter: 1.08 },
  ember: { range: 1.04, defense: 1, control: 1.02, meter: 0.98 },
  frost: { range: 1.2, defense: 1.18, control: 0.88, meter: 0.96 },
  shade: { range: 1.12, defense: 0.86, control: 1.28, meter: 1.18 },
  lotus: { range: 1.22, defense: 0.96, control: 1.14, meter: 1.14 },
  iron: { range: 0.88, defense: 1.34, control: 0.78, meter: 0.9 },
  prism: { range: 1.24, defense: 0.84, control: 1.2, meter: 1.24 },
  echo: { range: 1, defense: 0.88, control: 1.32, meter: 1.12 },
  lunar: { range: 1.18, defense: 1, control: 1.16, meter: 1.06 },
  blade: { range: 1.16, defense: 0.92, control: 1.22, meter: 1.04 },
  quake: { range: 0.92, defense: 1.28, control: 0.82, meter: 0.9 },
  nova: { range: 1.1, defense: 1, control: 1.04, meter: 1.15 },
  glitch: { range: 1.14, defense: 0.86, control: 1.26, meter: 1.22 },
  aurora: { range: 1.2, defense: 0.94, control: 1.18, meter: 1.12 },
  reef: { range: 1.16, defense: 1.12, control: 0.96, meter: 0.98 },
  onyx: { range: 0.9, defense: 1.36, control: 0.76, meter: 0.86 },
  pulse: { range: 0.98, defense: 0.84, control: 1.35, meter: 1.08 },
  spectra: { range: 1.22, defense: 0.88, control: 1.24, meter: 1.2 },
  cipher: { range: 1.08, defense: 1.06, control: 1.02, meter: 1.1 },
  magma: { range: 0.94, defense: 1.26, control: 0.84, meter: 0.9 },
  zephyr: { range: 1.06, defense: 0.82, control: 1.36, meter: 1.05 }
};

const moveProfiles = {
  vpeak: {
    signature: { name: "Toxic Fang Flask", text: "Nox throws a venom flask that bursts into a poison cloud.", type: "poison", damage: 8, poison: 4.6, speed: 800, radius: 18, cloud: true },
    ultimateMove: { name: "Venom Skyfall", text: "Venom blobs rain across the arena.", type: "rain", count: 16, damage: 8.5, poison: 4.6 }
  },
  astra: {
    signature: { name: "Comet Script", text: "Astra fires a coded star that bends slightly in the air.", type: "star", damage: 8.5, speed: 900, radius: 16, wobble: 110 },
    ultimateMove: { name: "Debug Minefield", text: "Astra's dashes drop armed mines for ten seconds.", type: "mineShift", duration: 10, mines: 4 }
  },
  forge: {
    signature: { name: "Anvil Uppercut", text: "Pyroforge launches upward with a burning hammer hit.", type: "flare", damage: 13, knockX: 560, knockY: 760, lift: 710 },
    ultimateMove: { name: "Furnace Overdrive", text: "Pyroforge maxes his stats and burns forward.", type: "overdrive", duration: 10, burst: 130 }
  },
  tide: {
    signature: { name: "Undertow Ring", text: "Tide Zero sends a water ring that slows and shoves enemies.", type: "wave", damage: 7, speed: 650, radius: 28, drag: 0.42 },
    ultimateMove: { name: "Zero Barrier", text: "A water force field knocks everyone away.", type: "field", duration: 6.5, radius: 178 }
  },
  volt: {
    signature: { name: "Thunderline Dash", text: "Speed Demon darts forward with a lightning body check.", type: "bolt", damage: 9.2, dash: 1120, knockX: 710, knockY: 310 },
    ultimateMove: { name: "Redline Storm", text: "Speed doubles while lightning bolts fire ahead.", type: "storm", duration: 8.5, bolts: 8 }
  },
  ember: {
    signature: { name: "Blazing Draw", text: "A lightning-fast sword draw leaves burning fire hanging in the air.", type: "fireTrail" },
    ultimateMove: { name: "Ash & Cinder", text: "Dashes through enemies, then every marked target erupts in delayed fire.", type: "delayedBurst" }
  },
  frost: {
    signature: { name: "Glacial Mirage", text: "Creates a fragile ice clone that roots attackers in freezing mist.", type: "clone" },
    ultimateMove: { name: "Absolute Zero Domain", text: "Freezes the arena into a snowy valley that cripples speed and shatters armor.", type: "domain" }
  },
  shade: {
    signature: { name: "Void Step", text: "Vanishes into floor shadows and reappears behind a target for a backstab.", type: "shadowStep" },
    ultimateMove: { name: "Eclipse Execution", text: "Drops the arena into darkness while unseen blade strikes hit from every side.", type: "darkFlurry" }
  },
  lotus: {
    signature: { name: "Petal Chakram", text: "Throws a pink hard-light boomerang that damages enemies and restores the user.", type: "chakram" },
    ultimateMove: { name: "Celestial Bloom", text: "Plants a huge lotus that pulls enemies inward before a kinetic flash.", type: "pullBloom" }
  },
  iron: {
    signature: { name: "Scrap Ripper", text: "Lunges with hydraulic wolf claws that tear armor apart.", type: "armorRend" },
    ultimateMove: { name: "Apex Protocol", text: "A sonic roar stuns enemies before a feral rampage of unblockable hits.", type: "roarRampage" }
  },
  prism: {
    signature: { name: "Refraction Barrier", text: "Absorbs incoming projectiles and splits them into blinding light beams.", type: "reflectBarrier" },
    ultimateMove: { name: "Spectrum Cannon", text: "Channels a floating prism into a tracking rainbow orbital laser.", type: "orbitalLaser" }
  },
  echo: {
    signature: { name: "Sonic Slipstream", text: "Dashes at mach speed and leaves an afterimage that explodes a moment later.", type: "afterimage" },
    ultimateMove: { name: "Chrono-Acoustic Overdrive", text: "Hits everyone instantly, then delayed sonic impacts finish the combo.", type: "chronoSonic" }
  },
  lunar: {
    signature: { name: "Gravity Geyser", text: "Summons water and inverted gravity to lift enemies helplessly upward.", type: "geyser" },
    ultimateMove: { name: "Tide of the Crescent", text: "Calls down an ethereal koi that crashes into a crushing flood.", type: "koiFlood" }
  },
  blade: {
    signature: { name: "Feather Darts", text: "Backflips while throwing steel feathers that pin enemies in place.", type: "feathers" },
    ultimateMove: { name: "Thousand-Wing Tornado", text: "Becomes a blade hurricane that shreds enemies and deflects attacks.", type: "bladeTornado" }
  },
  quake: {
    signature: { name: "Faultline Stomp", text: "Sends a tracking underground shockwave that erupts beneath the target.", type: "trackingEruption" },
    ultimateMove: { name: "Tectonic Collapse", text: "Fractures the ground and erupts stalagmites across the arena.", type: "fissures" }
  },
  nova: {
    signature: { name: "Comet Shield", text: "Wraps the user in stardust invulnerability that burns nearby enemies.", type: "cometShield" },
    ultimateMove: { name: "Supernova Salvation", text: "Blasts enemies away with cosmic light while healing the user.", type: "supernovaHeal" }
  },
  glitch: {
    signature: { name: "Corrupt Code", text: "Fires a jagged packet that randomly silences, slows, or weakens defense.", type: "corruptCode" },
    ultimateMove: { name: "Fatal Exception", text: "Creates a glitch zone that damages enemies and reverses their controls.", type: "glitchZone" }
  },
  aurora: {
    signature: { name: "Magnetic Lullaby", text: "Sends a hypnotic neon wave that puts enemies to sleep.", type: "sleepWave" },
    ultimateMove: { name: "Polar Night's Wrath", text: "Summons an aurora storm that fires homing electromagnetic lightning.", type: "auroraStorm" }
  },
  reef: {
    signature: { name: "Coral Carapace", text: "Hardens into jagged coral armor that reduces and reflects melee damage.", type: "coralArmor" },
    ultimateMove: { name: "Trench Leviathan Slam", text: "Crashes down into an arena-wide tsunami that stuns and throws enemies.", type: "tsunami" }
  },
  onyx: {
    signature: { name: "Obsidian Spike", text: "Erupts a black volcanic-glass pillar beneath the target.", type: "obsidianSpike" },
    ultimateMove: { name: "Reign of the Black Jewel", text: "Drops a colossal onyx throne that pins enemies with gravity.", type: "gravityThrone" }
  },
  pulse: {
    signature: { name: "Electro-Bite", text: "Snaps twin electric daggers shut in a dash that drains ultimate energy.", type: "energyDrainDash" },
    ultimateMove: { name: "Blood in the Water", text: "Bounces between enemies in a frenzy of chain-lightning physical strikes.", type: "chainFrenzy" }
  },
  spectra: {
    signature: { name: "Phantom Phase", text: "Turns ethereal, dodging attacks while draining foes passed through.", type: "phaseDrain" },
    ultimateMove: { name: "Veil of the Beyond", text: "Opens a rift that releases phantoms to drain enemies' ultimate energy.", type: "phantomRift" }
  },
  cipher: {
    signature: { name: "Holographic Jaw", text: "Projects a digital T-Rex skull bite that marks targets and blocks stealth.", type: "trackingBite" },
    ultimateMove: { name: "Extinction.EXE", text: "Calls encrypted meteor data that locks abilities on impact.", type: "dataMeteor" }
  },
  magma: {
    signature: { name: "Basalt Barricade", text: "Raises a magma wall that blocks attacks, then bursts into shrapnel.", type: "basaltWall" },
    ultimateMove: { name: "Eruption Fortress", text: "Becomes a walking volcano with armor, lava pools, and falling boulders.", type: "volcanoMode" }
  },
  zephyr: {
    signature: { name: "Gale Clone", text: "Backsteps and leaves a pressure clone that explodes into an upward gust.", type: "windClone" },
    ultimateMove: { name: "Category Nine Hurricane", text: "Summons eight clones so all nine strike inside a crushing vortex.", type: "cloneVortex" }
  }
};

for (const fighter of fighters) {
  const moves = moveProfiles[fighter.id];
  fighter.stats = {
    range: 1,
    defense: 1,
    control: 1,
    meter: 1,
    ...fighter.stats,
    ...statProfiles[fighter.id]
  };
  fighter.signature = moves.signature;
  fighter.ultimateMove = moves.ultimateMove;
}

const conquest = {
  id: "conquest",
  name: "Conquest",
  title: "Three-Crown Boss",
  palette: {
    primary: "#261424",
    secondary: "#7c1f4f",
    trim: "#ff315d",
    accent: "#ffd86b",
    dark: "#080309",
    glow: "rgba(255, 49, 93, 0.62)"
  },
  stats: { speed: 470, jump: 835, weight: 1.45, power: 1.34, range: 1.22, defense: 1.4, control: 0.84, meter: 0.9 },
  signature: { name: "Crown Command", text: "Conquest orders three fighters into the arena.", type: "summon" },
  ultimateMove: { name: "Triad Dominion", text: "Conquest's arena has no falling and three one-life champions.", type: "dominion" },
  variant: "crown",
  bio: "Boss of the no-fall arena. His power is making you fight three one-life fighters at once."
};

const arenas = [
  {
    name: "Neon Rooftop",
    mood: "cold",
    skyTop: "#07121d",
    skyMid: "#142338",
    skyLow: "#08131d",
    floor: "#143e30",
    accent: "#58ff7b",
    second: "#65e4ff",
    notes: [110, 147, 196, 220],
    platforms: [
      { x: 140, y: FLOOR_Y, w: 1000, h: 36, kind: "main" },
      { x: 250, y: 462, w: 252, h: 24, kind: "side" },
      { x: 778, y: 462, w: 252, h: 24, kind: "side" },
      { x: 510, y: 344, w: 260, h: 22, kind: "top" }
    ]
  },
  {
    name: "Dojo Inferno",
    mood: "warm",
    skyTop: "#1f0c12",
    skyMid: "#40151a",
    skyLow: "#0b0808",
    floor: "#4a1d16",
    accent: "#ffd166",
    second: "#ff5d46",
    notes: [98, 131, 165, 196],
    platforms: [
      { x: 130, y: FLOOR_Y, w: 1020, h: 38, kind: "main" },
      { x: 210, y: 478, w: 250, h: 24, kind: "side" },
      { x: 820, y: 478, w: 250, h: 24, kind: "side" },
      { x: 505, y: 366, w: 270, h: 22, kind: "top" },
      { x: 565, y: 250, w: 150, h: 18, kind: "tiny" }
    ]
  },
  {
    name: "Storm Pier",
    mood: "storm",
    skyTop: "#061822",
    skyMid: "#12394a",
    skyLow: "#041016",
    floor: "#0c3438",
    accent: "#b5fff5",
    second: "#4bffcf",
    notes: [87, 123, 174, 246],
    platforms: [
      { x: 110, y: FLOOR_Y, w: 1060, h: 36, kind: "main" },
      { x: 185, y: 430, w: 220, h: 24, kind: "side" },
      { x: 875, y: 430, w: 220, h: 24, kind: "side" },
      { x: 455, y: 330, w: 370, h: 22, kind: "top" }
    ]
  }
];

const storyArena = {
  name: "Conquest Gate",
  mood: "boss",
  skyTop: "#100713",
  skyMid: "#271329",
  skyLow: "#07050a",
  floor: "#271321",
  accent: "#ff315d",
  second: "#ffd86b",
  notes: [73, 110, 146, 220],
  platforms: [
    { x: 52, y: FLOOR_Y, w: 1176, h: 42, kind: "main" },
    { x: 165, y: 452, w: 240, h: 24, kind: "side" },
    { x: 875, y: 452, w: 240, h: 24, kind: "side" },
    { x: 474, y: 336, w: 332, h: 22, kind: "top" }
  ]
};

const storyLines = [
  { speaker: "Nox", text: "Conquest has locked the gate. No ledges. No escape routes." },
  { speaker: "Conquest", text: "A single fighter is easy to break. I command three at once." },
  { speaker: "Nox", text: "Then I break the command chain." },
  { speaker: "Conquest", text: "Survive my triad, and I will remember your name." }
];

let platforms = arenas[0].platforms;

const difficulties = [
  { name: "Easy", reaction: 0.34, aggression: 0.42, special: 0.22, ultimate: 0.1 },
  { name: "Normal", reaction: 0.23, aggression: 0.62, special: 0.38, ultimate: 0.24 },
  { name: "Hard", reaction: 0.14, aggression: 0.82, special: 0.58, ultimate: 0.46 }
];

let gameState = "select";
let selectedIndex = 0;
let rivalIndex = 1;
let gameMode = "bot";
let difficultyIndex = 1;
let arenaIndex = 0;
let player = null;
let rival = null;
let rivals = [];
let projectiles = [];
let clouds = [];
let arenaEffects = [];
let particles = [];
let cards = [];
let buttons = [];
let storyLine = 0;
let storyResult = "";
let roundTime = 0;
let globalTime = 0;
let winner = null;
let paused = false;
let shake = 0;
let freeze = 0;
let lastTime = 0;
let audioContext = null;
let musicTimer = 0;
let musicStep = 0;

function keyWasPressed(codes) {
  return codes.some((code) => justPressed.has(code));
}

function keyIsDown(codes) {
  return codes.some((code) => keys.has(code));
}

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) {
    event.preventDefault();
  }
  if (!event.repeat) {
    justPressed.add(event.code);
  }
  keys.add(event.code);
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * WIDTH;
  mouse.y = ((event.clientY - rect.top) / rect.height) * HEIGHT;
});

canvas.addEventListener("mousedown", () => {
  mouse.down = true;
  mouse.clicked = true;
});

window.addEventListener("mouseup", () => {
  mouse.down = false;
});

function ensureAudio() {
  if (!window.AudioContext && !window.webkitAudioContext) return;
  if (!audioContext) {
    const AudioType = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioType();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playTone(freq, duration, type, gain, delay = 0) {
  if (!audioContext) return;
  const now = audioContext.currentTime + delay;
  const osc = audioContext.createOscillator();
  const amp = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(audioContext.destination);
  osc.start(now);
  osc.stop(now + duration + 0.04);
}

function updateMusic(dt) {
  if (gameState !== "fight" || paused) return;
  ensureAudio();
  if (!audioContext) return;
  musicTimer -= dt;
  if (musicTimer > 0) return;
  const arena = currentArena();
  const notes = arena.notes;
  const note = notes[musicStep % notes.length];
  const accent = musicStep % 4 === 0;
  playTone(note * 0.5, 0.22, "sine", accent ? 0.045 : 0.025);
  playTone(note * (musicStep % 3 === 0 ? 2 : 1.5), 0.08, arena.mood === "warm" ? "sawtooth" : "triangle", 0.018, 0.03);
  musicTimer = arena.mood === "storm" ? 0.24 : 0.29;
  musicStep += 1;
}

function currentArena() {
  return gameMode === "story" && gameState !== "select" ? storyArena : arenas[arenaIndex];
}

function makeFighter(index, x, y, isBot) {
  const character = fighters[index];
  return {
    character,
    index,
    bot: isBot,
    x,
    y,
    spawnX: x,
    spawnY: y,
    vx: 0,
    vy: 0,
    w: 62,
    h: 112,
    facing: isBot ? -1 : 1,
    onGround: false,
    jumps: 2,
    damage: 0,
    stocks: 3,
    stun: 0,
    invuln: 1,
    attackTimer: 0,
    attackFrame: 0,
    attackCooldown: 0,
    attackHits: new Set(),
    specialTimer: 0,
    specialCooldown: 0,
    dashCooldown: 0,
    ultimateMeter: 100,
    ultimateBuffer: 0,
    ultimateCooldown: 0,
    ultimateFlash: 0,
    jumpBuffer: 0,
    attackBuffer: 0,
    specialBuffer: 0,
    dashBuffer: 0,
    coyote: 0,
    poison: 0,
    poisonTick: 0,
    cloudTouchCooldown: 0,
    mineMode: 0,
    mineDropCooldown: 0,
    overdrive: 0,
    speedMode: 0,
    forceField: 0,
    fieldHitCooldown: 0,
    rootTimer: 0,
    slowTimer: 0,
    slowFactor: 1,
    armorBreak: 0,
    silence: 0,
    reverseControls: 0,
    sleep: 0,
    burn: 0,
    burnTick: 0,
    phase: 0,
    shadowHidden: 0,
    coralArmor: 0,
    cometShield: 0,
    refractionBarrier: 0,
    bladeTornado: 0,
    tracking: 0,
    respawnTimer: 0,
    aiTimer: 0,
    aiInput: blankInput(),
    flash: 0,
    combo: 0
  };
}

function blankInput() {
  return {
    left: false,
    right: false,
    down: false,
    jump: false,
    jumpHeld: false,
    light: false,
    special: false,
    dash: false,
    ultimate: false
  };
}

function inputFromKeys(bindings) {
  return {
    left: keyIsDown(bindings.left),
    right: keyIsDown(bindings.right),
    down: keyIsDown(bindings.down),
    jump: keyWasPressed(bindings.jump),
    jumpHeld: keyIsDown(bindings.jump),
    light: keyWasPressed(bindings.light),
    special: keyWasPressed(bindings.special),
    dash: keyWasPressed(bindings.dash),
    ultimate: keyWasPressed(bindings.ultimate)
  };
}

function activeRivals() {
  if (gameMode === "story") {
    return rivals.filter((fighter) => fighter && fighter.stocks > 0);
  }
  return rival ? [rival] : [];
}

function allCombatants() {
  return [player, ...activeRivals()].filter(Boolean);
}

function enemiesFor(fighter) {
  if (fighter === player) return activeRivals();
  return player && player.stocks > 0 ? [player] : [];
}

function nearestOpponent(fighter) {
  const enemies = enemiesFor(fighter);
  let nearest = enemies[0] || null;
  let best = Infinity;
  for (const enemy of enemies) {
    if (!enemy || enemy.respawnTimer > 0) continue;
    const distance = Math.hypot(enemy.x - fighter.x, enemy.y - fighter.y);
    if (distance < best) {
      best = distance;
      nearest = enemy;
    }
  }
  return nearest;
}

function pickRival() {
  if (gameMode === "local") {
    rivalIndex = (selectedIndex + 1) % fighters.length;
    return;
  }
  let choice = Math.floor(Math.random() * fighters.length);
  if (choice === selectedIndex) {
    choice = (choice + 1 + Math.floor(Math.random() * (fighters.length - 1))) % fighters.length;
  }
  rivalIndex = choice;
}

function startMatch() {
  ensureAudio();
  platforms = arenas[arenaIndex].platforms;
  pickRival();
  player = makeFighter(selectedIndex, 390, 260, false);
  rival = makeFighter(rivalIndex, 890, 260, gameMode === "bot");
  rivals = [];
  projectiles = [];
  clouds = [];
  arenaEffects = [];
  particles = [];
  roundTime = 0;
  musicTimer = 0;
  musicStep = 0;
  freeze = 0;
  shake = 0;
  winner = null;
  paused = false;
  gameState = "fight";
  burst(390, 270, fighters[selectedIndex].palette.trim, 24, 4);
  burst(890, 270, fighters[rivalIndex].palette.trim, 24, 4);
}

function startStoryIntro() {
  ensureAudio();
  gameMode = "story";
  platforms = storyArena.platforms;
  storyLine = 0;
  storyResult = "";
  projectiles = [];
  clouds = [];
  arenaEffects = [];
  particles = [];
  winner = null;
  paused = false;
  gameState = "storyIntro";
  burst(WIDTH / 2, 300, conquest.palette.trim, 45, 4);
}

function startStoryBattle() {
  ensureAudio();
  gameMode = "story";
  platforms = storyArena.platforms;
  player = makeFighter(selectedIndex, 260, 260, false);
  player.stocks = 3;
  const bossTeamIds = ["onyx", "cipher", "magma", "shade", "quake"];
  const bossTeam = bossTeamIds
    .map((id) => fighters.findIndex((fighter) => fighter.id === id))
    .filter((index) => index >= 0 && index !== selectedIndex)
    .slice(0, 3);
  while (bossTeam.length < 3) {
    const next = (bossTeam.length * 4 + 3) % fighters.length;
    if (next !== selectedIndex && !bossTeam.includes(next)) bossTeam.push(next);
  }
  rivals = bossTeam.map((index, slot) => {
    const bot = makeFighter(index, 820 + slot * 120, 240 + slot * 20, true);
    bot.stocks = 1;
    bot.ultimateMeter = 75;
    bot.facing = -1;
    return bot;
  });
  rival = rivals[0];
  projectiles = [];
  clouds = [];
  arenaEffects = [];
  particles = [];
  roundTime = 0;
  musicTimer = 0;
  musicStep = 0;
  freeze = 0;
  shake = 0;
  winner = null;
  storyResult = "";
  paused = false;
  gameState = "fight";
  burst(player.x, player.y, player.character.palette.trim, 30, 4);
  for (const bot of rivals) burst(bot.x, bot.y, bot.character.palette.trim, 24, 4);
}

function restartRound() {
  const current = selectedIndex;
  selectedIndex = current;
  if (gameMode === "story") startStoryBattle();
  else startMatch();
}

function backToSelect() {
  gameState = "select";
  winner = null;
  projectiles = [];
  clouds = [];
  arenaEffects = [];
  particles = [];
}

function update(dt) {
  globalTime += dt;
  updateMusic(dt);

  if (gameState === "select") {
    updateSelect();
    updateParticles(dt);
    mouse.clicked = false;
    return;
  }

  if (gameState === "storyIntro") {
    updateStoryIntro(dt);
    mouse.clicked = false;
    return;
  }

  if (gameState === "over") {
    updateParticles(dt);
    if (keyWasPressed(["Enter", "Space"])) {
      restartRound();
    }
    if (keyWasPressed(["Escape", "Backspace"])) {
      backToSelect();
    }
    if (mouse.clicked) {
      const hit = buttons.find((button) => pointInRect(mouse.x, mouse.y, button));
      if (hit && hit.action === "again") startMatch();
      if (hit && hit.action === "select") backToSelect();
    }
    mouse.clicked = false;
    return;
  }

  if (keyWasPressed(["KeyP", "Escape"])) {
    paused = !paused;
  }
  if (keyWasPressed(["KeyR"]) && gameMode !== "local") {
    restartRound();
    justPressed.clear();
    return;
  }
  if (paused) {
    updateParticles(dt * 0.25);
    mouse.clicked = false;
    return;
  }

  if (freeze > 0) {
    freeze -= dt;
    updateParticles(dt * 0.25);
    return;
  }

  roundTime += dt;
  if (gameMode === "story") {
    updateStoryFight(dt);
    mouse.clicked = false;
    return;
  }

  const pInput = inputFromKeys(gameMode === "local" ? p1Keys : soloKeys);
  const rInput = gameMode === "local" ? inputFromKeys(p2Keys) : aiInput(rival, player, dt);

  updateFighter(player, pInput, rival, dt);
  updateFighter(rival, rInput, player, dt);
  resolveMelee(player, rival);
  resolveMelee(rival, player);
  updateArenaEffects(dt);
  updateProjectiles(dt);
  updateClouds(dt);
  updateParticles(dt);
  checkBlastZones(player);
  checkBlastZones(rival);

  if (shake > 0) {
    shake = Math.max(0, shake - dt * 16);
  }

  if (player.stocks <= 0 || rival.stocks <= 0) {
    winner = player.stocks > 0 ? player : rival;
    gameState = "over";
    burst(winner.x, winner.y - 40, winner.character.palette.trim, 80, 7);
  }

  mouse.clicked = false;
}

function updateStoryIntro(dt) {
  updateParticles(dt);
  if (keyWasPressed(["Enter", "Space"]) || mouse.clicked) {
    storyLine += 1;
    if (storyLine >= storyLines.length) {
      startStoryBattle();
    } else {
      burst(WIDTH / 2, 340, storyLine % 2 ? conquest.palette.trim : fighters[selectedIndex].palette.trim, 22, 2.8);
    }
  }
  if (keyWasPressed(["Escape", "Backspace"])) {
    backToSelect();
  }
}

function updateStoryFight(dt) {
  const pInput = inputFromKeys(soloKeys);
  const enemies = activeRivals();
  const target = nearestOpponent(player);

  updateFighter(player, pInput, target, dt);
  keepInStoryArena(player);

  for (const bot of enemies) {
    const input = aiInput(bot, player, dt);
    updateFighter(bot, input, player, dt);
    keepInStoryArena(bot);
  }

  for (const bot of enemies) {
    resolveMelee(player, bot);
    resolveMelee(bot, player);
  }
  updateArenaEffects(dt);
  updateProjectiles(dt);
  updateClouds(dt);
  updateParticles(dt);
  checkStoryDefeat(player);
  for (const bot of enemies) checkStoryDefeat(bot);

  if (shake > 0) {
    shake = Math.max(0, shake - dt * 16);
  }

  if (player.stocks <= 0) {
    winner = { character: conquest, x: WIDTH / 2, y: 300 };
    storyResult = "Conquest controls the gate.";
    gameState = "over";
    burst(WIDTH / 2, 310, conquest.palette.trim, 90, 6);
    return;
  }

  if (activeRivals().length === 0) {
    winner = player;
    storyResult = "Conquest retreats. The gate is yours.";
    gameState = "over";
    burst(player.x, player.y - 40, player.character.palette.trim, 90, 7);
  }
}

function updateSelect() {
  if (keyWasPressed(["ArrowRight", "KeyD"])) {
    selectedIndex = (selectedIndex + 1) % fighters.length;
    burst(690, 360, fighters[selectedIndex].palette.trim, 14, 2);
  }
  if (keyWasPressed(["ArrowLeft", "KeyA"])) {
    selectedIndex = (selectedIndex - 1 + fighters.length) % fighters.length;
    burst(590, 360, fighters[selectedIndex].palette.trim, 14, 2);
  }
  if (keyWasPressed(["Enter", "Space"])) {
    if (gameMode === "story") startStoryIntro();
    else startMatch();
  }
  if (keyWasPressed(["KeyM"])) {
    gameMode = gameMode === "bot" ? "local" : gameMode === "local" ? "story" : "bot";
  }
  if (keyWasPressed(["KeyB"]) && gameMode !== "story") {
    difficultyIndex = (difficultyIndex + 1) % difficulties.length;
  }
  if (keyWasPressed(["KeyN"]) && gameMode !== "story") {
    arenaIndex = (arenaIndex + 1) % arenas.length;
    platforms = arenas[arenaIndex].platforms;
  }
  if (mouse.clicked) {
    const card = cards.find((item) => pointInRect(mouse.x, mouse.y, item));
    if (card) {
      selectedIndex = card.index;
      burst(card.x + card.w / 2, card.y + card.h / 2, fighters[selectedIndex].palette.trim, 18, 2);
    }
    const button = buttons.find((item) => pointInRect(mouse.x, mouse.y, item));
    if (button && button.action === "start") {
      if (gameMode === "story") startStoryIntro();
      else startMatch();
    }
    if (button && button.action === "mode") {
      gameMode = gameMode === "bot" ? "local" : gameMode === "local" ? "story" : "bot";
    }
    if (button && button.action === "difficulty" && gameMode !== "story") {
      difficultyIndex = (difficultyIndex + 1) % difficulties.length;
    }
    if (button && button.action === "arena" && gameMode !== "story") {
      arenaIndex = (arenaIndex + 1) % arenas.length;
      platforms = arenas[arenaIndex].platforms;
    }
    if (button && button.action === "prev") {
      selectedIndex = (selectedIndex - 1 + fighters.length) % fighters.length;
      burst(420, 600, fighters[selectedIndex].palette.trim, 14, 2);
    }
    if (button && button.action === "next") {
      selectedIndex = (selectedIndex + 1) % fighters.length;
      burst(860, 600, fighters[selectedIndex].palette.trim, 14, 2);
    }
  }
}

function aiInput(bot, target, dt) {
  bot.aiTimer -= dt;
  if (bot.aiTimer <= 0) {
    const difficulty = difficulties[difficultyIndex];
    const dx = target.x - bot.x;
    const dy = target.y - bot.y;
    const distance = Math.hypot(dx, dy);
    bot.aiInput = blankInput();

    if (Math.abs(dx) > 62) {
      bot.aiInput.left = dx < 0;
      bot.aiInput.right = dx > 0;
    }
    if (dy < -72 || (bot.onGround && Math.random() < 0.05 + difficulty.aggression * 0.04)) {
      bot.aiInput.jump = true;
    }
    if (bot.y > FLOOR_Y - 65 && Math.abs(dx) > 420 && Math.random() < 0.28) {
      bot.aiInput.jump = true;
    }
    if (distance < 134 && Math.random() < difficulty.aggression) {
      bot.aiInput.light = true;
    }
    if (distance > 120 && distance < 520 && Math.random() < difficulty.special) {
      bot.aiInput.special = true;
    }
    if (distance < 280 && Math.random() < 0.12 + difficulty.aggression * 0.12) {
      bot.aiInput.dash = true;
    }
    if (bot.ultimateMeter >= 100 && distance < 560 && Math.random() < difficulty.ultimate) {
      bot.aiInput.ultimate = true;
    }
    if (!bot.onGround && Math.random() < 0.1) {
      bot.aiInput.down = true;
    }
    bot.aiInput.jumpHeld = bot.aiInput.jump || dy < -72;
    bot.aiTimer = rand(difficulty.reaction, difficulty.reaction + 0.12);
  } else {
    bot.aiInput.jump = false;
    bot.aiInput.jumpHeld = false;
    bot.aiInput.light = false;
    bot.aiInput.special = false;
    bot.aiInput.dash = false;
    bot.aiInput.ultimate = false;
  }
  return bot.aiInput;
}

function updateFighter(f, input, opponent, dt) {
  if (f.respawnTimer > 0) {
    f.respawnTimer -= dt;
    f.invuln = Math.max(f.invuln, 0.8);
    return;
  }

  const char = f.character;
  const stats = char.stats;
  const prevY = f.y;
  const prevBottom = f.y + f.h / 2;
  const wasGrounded = f.onGround;

  f.attackCooldown = Math.max(0, f.attackCooldown - dt);
  f.specialCooldown = Math.max(0, f.specialCooldown - dt);
  f.dashCooldown = Math.max(0, f.dashCooldown - dt);
  f.stun = Math.max(0, f.stun - dt);
  f.invuln = Math.max(0, f.invuln - dt);
  f.attackTimer = Math.max(0, f.attackTimer - dt);
  f.specialTimer = Math.max(0, f.specialTimer - dt);
  f.flash = Math.max(0, f.flash - dt);
  f.cloudTouchCooldown = Math.max(0, f.cloudTouchCooldown - dt);
  f.ultimateCooldown = Math.max(0, f.ultimateCooldown - dt);
  f.ultimateFlash = Math.max(0, f.ultimateFlash - dt);
  f.mineMode = Math.max(0, f.mineMode - dt);
  f.mineDropCooldown = Math.max(0, f.mineDropCooldown - dt);
  f.overdrive = Math.max(0, f.overdrive - dt);
  f.speedMode = Math.max(0, f.speedMode - dt);
  f.forceField = Math.max(0, f.forceField - dt);
  f.fieldHitCooldown = Math.max(0, f.fieldHitCooldown - dt);
  f.rootTimer = Math.max(0, f.rootTimer - dt);
  f.slowTimer = Math.max(0, f.slowTimer - dt);
  f.armorBreak = Math.max(0, f.armorBreak - dt);
  f.silence = Math.max(0, f.silence - dt);
  f.reverseControls = Math.max(0, f.reverseControls - dt);
  f.sleep = Math.max(0, f.sleep - dt);
  f.burn = Math.max(0, f.burn - dt);
  f.phase = Math.max(0, f.phase - dt);
  f.shadowHidden = Math.max(0, f.shadowHidden - dt);
  f.coralArmor = Math.max(0, f.coralArmor - dt);
  f.cometShield = Math.max(0, f.cometShield - dt);
  f.refractionBarrier = Math.max(0, f.refractionBarrier - dt);
  f.bladeTornado = Math.max(0, f.bladeTornado - dt);
  f.tracking = Math.max(0, f.tracking - dt);
  f.ultimateMeter = clamp(f.ultimateMeter + dt * 5.5 * statValue(char, "meter"), 0, 100);
  f.jumpBuffer = input.jump ? 0.14 : Math.max(0, f.jumpBuffer - dt);
  f.attackBuffer = input.light ? 0.12 : Math.max(0, f.attackBuffer - dt);
  f.specialBuffer = input.special ? 0.12 : Math.max(0, f.specialBuffer - dt);
  f.dashBuffer = input.dash ? 0.12 : Math.max(0, f.dashBuffer - dt);
  f.ultimateBuffer = input.ultimate ? 0.18 : Math.max(0, f.ultimateBuffer - dt);
  f.coyote = wasGrounded ? 0.13 : Math.max(0, f.coyote - dt);

  if (f.poison > 0) {
    f.poison -= dt;
    f.poisonTick += dt;
    if (f.poisonTick > 0.55) {
      f.poisonTick = 0;
      f.damage += 1.1;
      f.flash = 0.08;
      puff(f.x + rand(-20, 20), f.y + rand(-42, 18), "#5cff72", 8);
    }
  } else {
    f.poisonTick = 0;
  }

  if (f.burn > 0) {
    f.burnTick += dt;
    if (f.burnTick > 0.34) {
      f.burnTick = 0;
      f.damage += 1.4;
      f.flash = 0.08;
      puff(f.x + rand(-18, 18), f.y + rand(-38, 12), "#ff9a36", 8);
    }
  } else {
    f.burnTick = 0;
  }

  if (f.sleep > 0) {
    input = blankInput();
    f.stun = Math.max(f.stun, 0.08);
    f.vx *= Math.pow(0.02, dt);
  } else if (f.reverseControls > 0) {
    const left = input.left;
    input.left = input.right;
    input.right = left;
  }
  if (f.silence > 0) {
    input.special = false;
    input.ultimate = false;
  }
  if (f.rootTimer > 0) {
    input.left = false;
    input.right = false;
    input.jump = false;
    input.jumpHeld = false;
    input.dash = false;
    f.vx *= Math.pow(0.025, dt);
  }

  if (f.stun <= 0) {
    const maxSpeed = effectiveSpeed(f);
    const accel = (f.onGround ? 3600 : 2100) * (maxSpeed / 520) * statValue(char, "control");
    if (input.left) {
      f.vx -= accel * dt;
      f.facing = -1;
    }
    if (input.right) {
      f.vx += accel * dt;
      f.facing = 1;
    }
    if (!input.left && !input.right && f.onGround) {
      f.vx *= Math.pow(0.0007, dt);
    }
    f.vx = clamp(f.vx, -maxSpeed, maxSpeed);

    if (f.jumpBuffer > 0 && (f.onGround || f.coyote > 0 || f.jumps > 0)) {
      const groundJump = f.onGround || f.coyote > 0;
      f.vy = -effectiveJump(f);
      if (!groundJump) {
        f.jumps -= 1;
      }
      f.onGround = false;
      f.coyote = 0;
      f.jumpBuffer = 0;
      puff(f.x, f.y + f.h / 2, "#c8fbff", 10);
    }

    if (f.dashBuffer > 0 && f.dashCooldown <= 0) {
      f.vx = f.facing * (780 + maxSpeed * 0.32);
      f.invuln = Math.max(f.invuln, 0.12);
      f.dashCooldown = 0.82 / statValue(char, "control");
      f.dashBuffer = 0;
      trail(f.x, f.y, char.palette.trim, 16);
      if (f.mineMode > 0 && f.mineDropCooldown <= 0) {
        dropMine(f);
      }
    }

    if (f.attackBuffer > 0 && f.attackCooldown <= 0) {
      startLight(f);
      f.attackBuffer = 0;
    }

    if (f.specialBuffer > 0 && f.specialCooldown <= 0) {
      startSpecial(f, opponent);
      f.specialBuffer = 0;
    }

    if (f.ultimateBuffer > 0 && f.ultimateMeter >= 100 && f.ultimateCooldown <= 0) {
      startUltimate(f, opponent);
      f.ultimateBuffer = 0;
    }
  }

  if (f.forceField > 0 && opponent && opponent.respawnTimer <= 0) {
    const distance = Math.hypot(opponent.x - f.x, opponent.y - f.y);
    if (distance < (f.fieldRadius || 165) * statValue(char, "range") && f.fieldHitCooldown <= 0) {
      const direction = Math.sign(opponent.x - f.x || f.facing);
      opponent.vx = direction * (720 + opponent.damage * 4);
      opponent.vy = -360 - opponent.damage * 1.2;
      opponent.damage += 5;
      opponent.stun = 0.22;
      opponent.flash = 0.12;
      f.fieldHitCooldown = 0.55;
      shake = Math.max(shake, 9);
      burst(opponent.x, opponent.y - 22, f.character.palette.trim, 28, 4.4);
    }
  }

  f.vy += 2220 * dt;
  if (input.down && !f.onGround) {
    f.vy += 960 * dt;
  }
  if (!f.bot && !input.jumpHeld && f.vy < -280) {
    f.vy += 1550 * dt;
  }

  f.x += f.vx * dt;
  f.y += f.vy * dt;
  f.onGround = false;

  for (const platform of platforms) {
    const horizontal = f.x + f.w / 2 > platform.x && f.x - f.w / 2 < platform.x + platform.w;
    const crossedTop = prevBottom <= platform.y + 5 && f.y + f.h / 2 >= platform.y;
    if (f.vy >= 0 && horizontal && crossedTop && prevY < platform.y) {
      f.y = platform.y - f.h / 2;
      f.vy = 0;
      f.onGround = true;
      f.jumps = 2;
      f.coyote = 0.13;
    }
  }

  if (f.onGround && Math.abs(f.vx) > 56) {
    if (Math.random() < 0.18) {
      puff(f.x - f.facing * 24, f.y + f.h / 2, "#c7f4ff", 3);
    }
  }
}

function startLight(f) {
  const control = statValue(f.character, "control");
  f.attackTimer = 0.18;
  f.attackFrame = 0.18;
  f.attackCooldown = 0.34 / control;
  f.attackHits = new Set();
  slash(f.x + f.facing * 52, f.y - 12, f.character.palette.trim, f.facing);
}

function effectiveSpeed(f) {
  let speed = f.character.stats.speed;
  if (f.overdrive > 0) speed = 690;
  if (f.speedMode > 0) speed *= 2;
  if (f.slowTimer > 0) speed *= f.slowFactor || 0.45;
  if (f.rootTimer > 0 || f.sleep > 0) speed = Math.min(speed, 80);
  return speed;
}

function effectiveJump(f) {
  if (f.overdrive > 0) return 980;
  return f.character.stats.jump;
}

function effectivePower(f) {
  if (f.overdrive > 0) return 1.45;
  return f.character.stats.power;
}

function effectiveDefense(f) {
  let defense = f.overdrive > 0 ? 1.4 : statValue(f.character, "defense");
  if (f.armorBreak > 0) defense *= 0.72;
  if (f.cometShield > 0) defense *= 1.55;
  return defense;
}

function statValue(character, key) {
  return character.stats[key] ?? 1;
}

function chargeUltimate(f, amount) {
  f.ultimateMeter = clamp(f.ultimateMeter + amount * statValue(f.character, "meter"), 0, 100);
}

function launchProjectile(f, options) {
  const range = statValue(f.character, "range");
  const direction = options.direction ?? f.facing;
  projectiles.push({
    type: options.type,
    owner: f,
    moveName: options.moveName || f.character.signature?.name || f.character.name,
    x: f.x + direction * (options.offsetX ?? 44),
    y: f.y + (options.offsetY ?? -24),
    vx: direction * (options.speed ?? 760) * range,
    vy: options.vy ?? 0,
    r: options.radius ?? 16,
    life: options.life ?? 1.05,
    damage: options.damage ?? 7,
    color: options.color || f.character.palette.trim,
    poison: options.poison || 0,
    knockX: options.knockX,
    knockY: options.knockY,
    drag: options.drag,
    cloud: options.cloud || false,
    extraStun: options.extraStun || 0,
    pull: options.pull || 0,
    gravity: options.gravity,
    split: options.split || 0,
    pulse: options.pulse
  });
}

function burstHit(f, target, options) {
  if (!target) return;
  const range = statValue(f.character, "range");
  if (options.lift) f.vy = Math.min(f.vy, -options.lift);
  if (options.push) f.vx += f.facing * options.push;
  const hitbox = {
    x: f.x + f.facing * (options.offsetX || 42) * range,
    y: f.y + (options.offsetY || -44),
    w: options.w || 126,
    h: options.h || 116
  };
  specialHit(f, target, hitbox, options.damage || 10, options.knockX || 520, options.knockY || 520, options.poison || 0);
  burst(f.x + f.facing * (options.fx || 38), f.y + (options.fy || -34), f.character.palette.trim, options.burst || 28, options.speed || 4);
}

function rainAttack(f, target, options) {
  const count = options.count || 12;
  const center = target || f;
  for (let i = 0; i < count; i += 1) {
    const x = clamp(center.x + rand(-(options.spread || 410), options.spread || 410), 80, WIDTH - 80);
    projectiles.push({
      type: "venomBlob",
      owner: f,
      moveName: options.moveName || f.character.ultimateMove?.name,
      x,
      y: -60 - i * (options.step || 32),
      vx: rand(-(options.drift || 35), options.drift || 35),
      vy: rand(options.minSpeed || 540, options.maxSpeed || 780),
      r: rand(options.minRadius || 16, options.maxRadius || 28),
      life: options.life || 3.2,
      damage: options.damage || 8,
      poison: options.poison || 0,
      cloud: options.cloud ?? true,
      color: options.color || f.character.palette.trim
    });
  }
  burst(f.x, f.y - 70, f.character.palette.trim, options.burst || 70, 6);
}

function mineShift(f, options = {}) {
  f.mineMode = options.duration || 10;
  f.mineDropCooldown = 0;
  for (let i = 0; i < (options.mines || 3); i += 1) {
    dropMine(f, { offset: -34 - i * 12, damage: options.damage || 9, radius: options.radius || 22 });
  }
  trail(f.x, f.y - 20, f.character.palette.trim, options.trail || 44);
}

function overdriveBurst(f, options = {}) {
  f.overdrive = options.duration || 10;
  f.vx += f.facing * (options.push || 320);
  f.vy = Math.min(f.vy, -(options.lift || 220));
  burst(f.x, f.y - 40, f.character.palette.trim, options.burst || 110, 7);
}

function fieldBurst(f, options = {}) {
  f.forceField = options.duration || 6;
  f.fieldRadius = options.radius || 165;
  f.invuln = Math.max(f.invuln, options.invuln || 0.35);
  burst(f.x, f.y - 20, f.character.palette.trim, options.burst || 80, 5);
}

function stormBurst(f, options = {}) {
  f.speedMode = options.duration || 8;
  const bolts = options.bolts || 7;
  for (let i = 0; i < bolts; i += 1) {
    projectiles.push({
      type: "lightning",
      owner: f,
      moveName: options.moveName || f.character.ultimateMove?.name,
      x: f.x + f.facing * (45 + i * 26),
      y: f.y - 60 + i * (options.stepY || 14),
      vx: f.facing * ((options.speed || 900) + i * 70),
      vy: rand(-(options.spreadY || 80), options.spreadY || 80),
      r: options.radius || 16,
      life: options.life || 0.92,
      damage: options.damage || 7,
      color: options.color || f.character.palette.trim
    });
  }
  trail(f.x, f.y - 12, f.character.palette.trim, options.trail || 80);
}

function radialShots(f, options = {}) {
  const count = options.count || 6;
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (i / Math.max(1, count - 1)) * Math.PI;
    projectiles.push({
      type: options.type || "star",
      owner: f,
      moveName: options.moveName || f.character.ultimateMove?.name,
      x: f.x,
      y: f.y - 34,
      vx: Math.cos(angle) * (options.speed || 760),
      vy: Math.sin(angle) * (options.speed || 760) * 0.55,
      r: options.radius || 14,
      life: options.life || 0.9,
      damage: options.damage || 7,
      color: options.color || f.character.palette.trim,
      knockX: options.knockX,
      knockY: options.knockY,
      drag: options.drag
    });
  }
}

function dropMine(f, options = {}) {
  projectiles.push({
    type: "mine",
    owner: f,
    moveName: f.character.ultimateMove?.name || f.character.signature?.name,
    x: f.x - f.facing * (options.offset ?? 34),
    y: f.y + f.h / 2 - 10,
    vx: 0,
    vy: 0,
    r: options.radius || 22,
    life: options.life || 7,
    damage: options.damage || 9,
    color: options.color || f.character.palette.trim,
    armed: 0.25,
    pulse: 0
  });
  f.mineDropCooldown = 0.42;
  puff(f.x - f.facing * 34, f.y + f.h / 2 - 12, f.character.palette.trim, 12);
}

function addArenaEffect(effect) {
  arenaEffects.push({
    age: 0,
    life: effect.life ?? 1,
    tick: effect.tick ?? 0,
    hit: new Set(),
    ...effect
  });
}

function activeEnemiesFor(owner) {
  return enemiesFor(owner).filter((enemy) => enemy && enemy.respawnTimer <= 0 && enemy.stocks > 0);
}

function setDebuff(target, debuff = {}) {
  if (!target || target.respawnTimer > 0) return;
  if (debuff.root) target.rootTimer = Math.max(target.rootTimer || 0, debuff.root);
  if (debuff.slow) {
    target.slowTimer = Math.max(target.slowTimer || 0, debuff.slow);
    target.slowFactor = Math.min(target.slowFactor || 1, debuff.slowFactor || 0.45);
  }
  if (debuff.armorBreak) target.armorBreak = Math.max(target.armorBreak || 0, debuff.armorBreak);
  if (debuff.silence) target.silence = Math.max(target.silence || 0, debuff.silence);
  if (debuff.reverse) target.reverseControls = Math.max(target.reverseControls || 0, debuff.reverse);
  if (debuff.sleep) target.sleep = Math.max(target.sleep || 0, debuff.sleep);
  if (debuff.burn) target.burn = Math.max(target.burn || 0, debuff.burn);
  if (debuff.tracking) target.tracking = Math.max(target.tracking || 0, debuff.tracking);
}

function applyAreaHit(owner, x, y, radius, damage, kbX = 540, kbY = 360, debuff = {}) {
  for (const enemy of activeEnemiesFor(owner)) {
    const distance = Math.hypot(enemy.x - x, enemy.y - y);
    if (distance > radius + 36) continue;
    const direction = Math.sign(enemy.x - x || owner.facing || 1);
    const fakeAttacker = { x, y, facing: direction, character: owner.character };
    applyHit(fakeAttacker, enemy, damage, kbX, kbY, debuff.poison || 0);
    setDebuff(enemy, debuff);
  }
}

function pullEnemies(owner, x, y, radius, force, dt) {
  for (const enemy of activeEnemiesFor(owner)) {
    const dx = x - enemy.x;
    const dy = y - enemy.y;
    const distance = Math.hypot(dx, dy);
    if (distance > radius || distance < 1) continue;
    enemy.vx += dx / distance * force * dt;
    enemy.vy += dy / distance * force * dt;
  }
}

function makeSlashEffect(owner, x, y, radius, color, life = 0.22) {
  addArenaEffect({ type: "slashFlash", owner, x, y, r: radius, color, life });
  burst(x, y, color, 18, 3.4);
}

function spawnFan(owner, type, count, baseSpeed, options = {}) {
  const spread = options.spread ?? 0.52;
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const angle = (t - 0.5) * spread;
    projectiles.push({
      type,
      owner,
      moveName: options.moveName,
      x: owner.x + owner.facing * (options.offsetX ?? 42),
      y: owner.y + (options.offsetY ?? -36),
      vx: owner.facing * Math.cos(angle) * baseSpeed,
      vy: Math.sin(angle) * baseSpeed - (options.lift ?? 0),
      r: options.radius ?? 12,
      life: options.life ?? 0.95,
      damage: options.damage ?? 5,
      color: options.color || owner.character.palette.trim,
      knockX: options.knockX,
      knockY: options.knockY,
      root: options.root,
      burn: options.burn,
      silence: options.silence
    });
  }
}

function updateArenaEffects(dt) {
  for (let i = arenaEffects.length - 1; i >= 0; i -= 1) {
    const e = arenaEffects[i];
    e.age += dt;
    e.life -= dt;
    if (e.followOwner && e.owner) {
      e.x = e.owner.x;
      e.y = e.owner.y + (e.followOffsetY || 0);
    }

    if (e.type === "fireTrail") {
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.18;
        const minX = Math.min(e.x1, e.x2) - 28;
        const maxX = Math.max(e.x1, e.x2) + 28;
        for (const enemy of activeEnemiesFor(e.owner)) {
          const inTrail = enemy.x > minX && enemy.x < maxX && Math.abs(enemy.y - e.y) < e.h;
          if (!inTrail) continue;
          enemy.damage += 1.9;
          setDebuff(enemy, { burn: 1.3 });
          enemy.flash = 0.08;
          puff(enemy.x, enemy.y - 18, e.color, 7);
        }
      }
    }

    if (e.type === "clone" || e.type === "windClone") {
      for (const enemy of activeEnemiesFor(e.owner)) {
        const distance = Math.hypot(enemy.x - e.x, enemy.y - e.y);
        const triggered = distance < e.r || (enemy.attackTimer > 0 && distance < e.r + 55);
        if (!triggered) continue;
        const debuff = e.type === "clone"
          ? { root: 1.2, slow: 1.8, slowFactor: 0.28 }
          : { root: 0.35 };
        setDebuff(enemy, debuff);
        enemy.vy = Math.min(enemy.vy, e.type === "clone" ? -220 : -650);
        enemy.vx += Math.sign(enemy.x - e.x || 1) * (e.type === "clone" ? 110 : 420);
        burst(e.x, e.y - 24, e.color, e.type === "clone" ? 34 : 42, 4.6);
        e.life = 0;
      }
    }

    if (e.type === "delayedExplosion") {
      e.delay -= dt;
      if (e.delay <= 0) {
        applyAreaHit(e.owner, e.x, e.y, e.r, e.damage, e.kbX, e.kbY, { burn: e.burn || 1.8 });
        burst(e.x, e.y, e.color, 80, 7);
        shake = Math.max(shake, 18);
        e.life = 0;
      }
    }

    if (e.type === "iceDomain") {
      e.tick -= dt;
      for (const enemy of activeEnemiesFor(e.owner)) {
        setDebuff(enemy, { slow: 0.32, slowFactor: 0.28, armorBreak: 0.45 });
      }
      if (e.tick <= 0) {
        e.tick = 0.5;
        for (const enemy of activeEnemiesFor(e.owner)) {
          enemy.damage += 1.6;
          puff(enemy.x, enemy.y - 32, e.color, 6);
        }
      }
    }

    if (e.type === "lotusBloom") {
      pullEnemies(e.owner, e.x, e.y, e.r, 1050, dt);
      e.delay -= dt;
      if (e.delay <= 0) {
        applyAreaHit(e.owner, e.x, e.y, e.r, 18, 880, 540, {});
        burst(e.x, e.y - 20, e.color, 110, 8);
        shake = Math.max(shake, 20);
        e.life = 0;
      }
    }

    if (e.type === "afterimageBomb") {
      e.delay -= dt;
      if (e.delay <= 0) {
        applyAreaHit(e.owner, e.x, e.y, e.r, e.damage || 9, 620, 420, {});
        burst(e.x, e.y - 20, e.color, 54, 6);
        e.life = 0;
      }
    }

    if (e.type === "geyser") {
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.12;
        for (const enemy of activeEnemiesFor(e.owner)) {
          if (Math.hypot(enemy.x - e.x, enemy.y - e.y) > e.r) continue;
          enemy.vy = Math.min(enemy.vy, -560);
          enemy.rootTimer = Math.max(enemy.rootTimer, 0.22);
          enemy.damage += 0.8;
          puff(enemy.x, enemy.y, e.color, 5);
        }
      }
    }

    if (e.type === "groundEruption") {
      e.delay -= dt;
      e.x += (e.targetX - e.x) * clamp(dt * 4.2, 0, 1);
      if (e.delay <= 0) {
        applyAreaHit(e.owner, e.targetX, FLOOR_Y - 40, e.r, e.damage || 12, 520, 780, {});
        burst(e.targetX, FLOOR_Y - 44, e.color, 62, 6);
        shake = Math.max(shake, 15);
        e.life = 0;
      }
    }

    if (e.type === "cometShield") {
      e.owner.cometShield = Math.max(e.owner.cometShield, 0.08);
      for (const enemy of activeEnemiesFor(e.owner)) {
        if (Math.hypot(enemy.x - e.x, enemy.y - e.y) < e.r) {
          enemy.damage += 1.1 * dt * 8;
          setDebuff(enemy, { burn: 1 });
        }
      }
    }

    if (e.type === "glitchZone") {
      e.tick -= dt;
      for (const enemy of activeEnemiesFor(e.owner)) {
        if (Math.hypot(enemy.x - e.x, enemy.y - e.y) > e.r) continue;
        setDebuff(enemy, { reverse: 0.35, slow: 0.35, slowFactor: 0.62 });
        if (e.tick <= 0) {
          enemy.damage += 2.2;
          enemy.flash = 0.08;
          puff(enemy.x + rand(-20, 20), enemy.y - 20, e.color, 7);
        }
      }
      if (e.tick <= 0) e.tick = 0.32;
    }

    if (e.type === "auroraStorm") {
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.28;
        const target = activeEnemiesFor(e.owner).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
        if (target) {
          const strikeX = target.x + rand(-18, 18);
          applyAreaHit(e.owner, strikeX, target.y - 20, 74, 5.5, 540, 260, { sleep: 0.12 });
          addArenaEffect({ type: "lightningStrike", owner: e.owner, x: strikeX, y: target.y, color: e.color, life: 0.2, r: 80 });
          shake = Math.max(shake, 7);
        }
      }
    }

    if (e.type === "tornado") {
      e.owner.bladeTornado = Math.max(e.owner.bladeTornado, 0.08);
      pullEnemies(e.owner, e.x, e.y, e.r, 820, dt);
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.22;
        applyAreaHit(e.owner, e.x, e.y, e.r, 3.8, 430, 420, {});
      }
    }

    if (e.type === "fissures") {
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.3;
        const x = clamp(e.x + rand(-e.r, e.r), 90, WIDTH - 90);
        applyAreaHit(e.owner, x, FLOOR_Y - 44, 82, 5.4, 430, 650, { root: 0.18 });
        addArenaEffect({ type: "spikeFlash", owner: e.owner, x, y: FLOOR_Y - 54, color: e.color, life: 0.35, r: 82 });
      }
    }

    if (e.type === "oneShot") {
      e.delay -= dt;
      if (e.delay <= 0) {
        applyAreaHit(e.owner, e.x, e.y, e.r, e.damage, e.kbX, e.kbY, e.debuff || {});
        burst(e.x, e.y, e.color, e.burst || 90, e.speed || 7);
        if (e.healOwner) e.owner.damage = Math.max(0, e.owner.damage - e.healOwner);
        shake = Math.max(shake, e.shake || 16);
        e.life = 0;
      }
    }

    if (e.type === "orbitalLaser") {
      if (e.target && e.target.respawnTimer <= 0) {
        e.x += (e.target.x - e.x) * clamp(dt * 4, 0, 1);
        e.y = e.target.y - 120;
      }
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.18;
        applyAreaHit(e.owner, e.x, e.y + 115, e.r, 2.7, 220, 160, { armorBreak: 0.45 });
        trail(e.x, e.y + 20, e.color, 8);
      }
    }

    if (e.type === "basaltWall") {
      e.delay -= dt;
      if (e.delay <= 0) {
        for (let shard = -3; shard <= 3; shard += 1) {
          projectiles.push({
            type: "shrapnel",
            owner: e.owner,
            moveName: e.moveName,
            x: e.x + e.owner.facing * 30,
            y: e.y - 92 + shard * 13,
            vx: e.owner.facing * (680 + Math.abs(shard) * 70),
            vy: shard * 82 - 120,
            r: 10,
            life: 1.1,
            damage: 5.8,
            burn: 1.5,
            color: e.color
          });
        }
        burst(e.x, e.y - 40, e.color, 62, 5.8);
        e.life = 0;
      }
    }

    if (e.type === "lavaPool") {
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.25;
        applyAreaHit(e.owner, e.x, e.y, e.r, 2.4, 260, 200, { burn: 1.2 });
      }
    }

    if (e.type === "magmaFortress") {
      e.owner.overdrive = Math.max(e.owner.overdrive, 0.08);
      e.owner.coralArmor = Math.max(e.owner.coralArmor, 0.08);
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.42;
        const lavaX = clamp(e.owner.x + rand(-180, 180), 90, WIDTH - 90);
        addArenaEffect({ type: "lavaPool", owner: e.owner, x: lavaX, y: FLOOR_Y - 30, r: 70, color: e.color, life: 2.4, tick: 0 });
        projectiles.push({
          type: "boulder",
          owner: e.owner,
          moveName: e.moveName,
          x: clamp(e.owner.x + rand(-360, 360), 80, WIDTH - 80),
          y: -60,
          vx: rand(-55, 55),
          vy: rand(520, 760),
          r: rand(18, 30),
          life: 3,
          damage: 8.4,
          color: e.color,
          burn: 2
        });
      }
    }

    if (e.type === "phaseAura") {
      e.owner.phase = Math.max(e.owner.phase, 0.08);
      for (const enemy of activeEnemiesFor(e.owner)) {
        if (Math.hypot(enemy.x - e.x, enemy.y - e.y) > e.r) continue;
        enemy.damage += 1.1;
        e.owner.damage = Math.max(0, e.owner.damage - 0.8);
        enemy.ultimateMeter = Math.max(0, enemy.ultimateMeter - 3);
        puff(enemy.x, enemy.y - 24, e.color, 6);
      }
    }

    if (e.type === "rift") {
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.28;
        for (const enemy of activeEnemiesFor(e.owner)) {
          enemy.ultimateMeter = Math.max(0, enemy.ultimateMeter - 5);
          enemy.damage += 1.5;
          projectiles.push({
            type: "phantom",
            owner: e.owner,
            moveName: e.moveName,
            target: enemy,
            x: e.x + rand(-e.r, e.r),
            y: e.y + rand(-90, 90),
            vx: 0,
            vy: 0,
            r: 14,
            life: 2.2,
            damage: 3,
            color: e.color
          });
        }
      }
    }

    if (e.type === "categoryNine") {
      e.tick -= dt;
      pullEnemies(e.owner, e.x, e.y, e.r, 1500, dt);
      if (e.tick <= 0) {
        e.tick = 0.16;
        applyAreaHit(e.owner, e.x, e.y, e.r, 3.2, 360, 390, {});
        makeSlashEffect(e.owner, e.x + rand(-70, 70), e.y + rand(-60, 30), 42, e.color, 0.16);
      }
    }

    if (e.life <= 0) {
      arenaEffects.splice(i, 1);
    }
  }
}

function startUltimate(f, opponent) {
  const move = f.character.ultimateMove || { type: f.character.ultimate, name: f.character.ultimate };
  const target = opponent || nearestOpponent(f) || f;
  f.ultimateMeter = 0;
  f.ultimateCooldown = 1.2;
  f.ultimateFlash = 1.1;
  freeze = Math.max(freeze, 0.08);
  shake = Math.max(shake, 16);

  switch (f.character.id) {
    case "vpeak":
      rainAttack(f, target, { moveName: move.name, count: 18, damage: 8.5, poison: 4.8, spread: 460, drift: 45, cloud: true, burst: 90 });
      break;
    case "astra":
      mineShift(f, { duration: 10, mines: 4, damage: 8, radius: 20, trail: 54 });
      radialShots(f, { moveName: move.name, count: 5, type: "star", speed: 680, radius: 12, damage: 5.5 });
      break;
    case "forge":
      overdriveBurst(f, { duration: 10, push: 380, lift: 260, burst: 140 });
      radialShots(f, { moveName: move.name, count: 7, type: "venomBlob", speed: 500, radius: 18, damage: 6, color: f.character.palette.trim });
      break;
    case "tide":
      fieldBurst(f, { duration: 6.5, radius: 188, burst: 100 });
      launchProjectile(f, { type: "wave", moveName: move.name, offsetX: 60, offsetY: 8, speed: 760, radius: 36, damage: 7.2, drag: 0.35, life: 1.3 });
      launchProjectile(f, { type: "wave", moveName: move.name, direction: -f.facing, offsetX: 60, offsetY: 8, speed: 760, radius: 36, damage: 7.2, drag: 0.35, life: 1.3 });
      break;
    case "volt":
      stormBurst(f, { moveName: move.name, duration: 8.5, bolts: 10, speed: 1040, damage: 7.4, trail: 110 });
      f.vx += f.facing * 650;
      break;
    case "ember":
      for (const enemy of activeEnemiesFor(f)) {
        f.x = clamp(enemy.x - f.facing * 55, 70, WIDTH - 70);
        makeSlashEffect(f, enemy.x, enemy.y - 24, 76, f.character.palette.trim, 0.35);
        enemy.flash = 0.16;
        setDebuff(enemy, { burn: 2.4 });
        addArenaEffect({ type: "delayedExplosion", owner: f, x: enemy.x, y: enemy.y - 24, r: 116, color: f.character.palette.trim, life: 1.1, delay: 0.78, damage: 16, kbX: 780, kbY: 520, burn: 2.6 });
      }
      f.invuln = Math.max(f.invuln, 0.65);
      break;
    case "frost":
      addArenaEffect({ type: "iceDomain", owner: f, x: WIDTH / 2, y: FLOOR_Y - 120, r: WIDTH, color: f.character.palette.accent, life: 6.2, tick: 0 });
      burst(WIDTH / 2, FLOOR_Y - 140, f.character.palette.accent, 90, 4.5);
      break;
    case "shade":
      addArenaEffect({ type: "darkness", owner: f, x: WIDTH / 2, y: HEIGHT / 2, r: WIDTH, color: f.character.palette.trim, life: 1.9 });
      for (const enemy of activeEnemiesFor(f)) {
        for (let i = 0; i < 5; i += 1) {
          addArenaEffect({ type: "delayedExplosion", owner: f, x: enemy.x + rand(-58, 58), y: enemy.y - 26 + rand(-38, 28), r: 54, color: f.character.palette.trim, life: 1.5, delay: 0.2 + i * 0.18, damage: 4.7, kbX: 390, kbY: 300 });
        }
      }
      f.shadowHidden = Math.max(f.shadowHidden, 1.2);
      f.invuln = Math.max(f.invuln, 1.2);
      break;
    case "lotus":
      addArenaEffect({ type: "lotusBloom", owner: f, x: WIDTH / 2, y: FLOOR_Y - 125, r: 360, color: f.character.palette.trim, life: 2.8, delay: 2.1 });
      break;
    case "iron":
      for (const enemy of activeEnemiesFor(f)) {
        setDebuff(enemy, { sleep: 0.85, armorBreak: 2.2 });
      }
      addArenaEffect({ type: "categoryNine", owner: f, x: target.x, y: target.y - 20, r: 230, color: f.character.palette.trim, life: 1.7, tick: 0.08 });
      f.overdrive = Math.max(f.overdrive, 5.5);
      break;
    case "prism":
      addArenaEffect({ type: "orbitalLaser", owner: f, target, x: target.x, y: 120, r: 105, color: f.character.palette.accent, life: 3.2, tick: 0 });
      break;
    case "echo":
      for (const enemy of activeEnemiesFor(f)) {
        for (let i = 0; i < 4; i += 1) {
          addArenaEffect({ type: "delayedExplosion", owner: f, x: enemy.x + rand(-28, 28), y: enemy.y - 24, r: 62, color: f.character.palette.trim, life: 1.3, delay: 0.18 + i * 0.14, damage: 4.5, kbX: 460, kbY: 270 });
        }
        addArenaEffect({ type: "afterimageBomb", owner: f, x: enemy.x, y: enemy.y, r: 98, color: f.character.palette.accent, life: 1.4, delay: 0.92, damage: 9.5 });
      }
      f.speedMode = Math.max(f.speedMode, 3);
      break;
    case "lunar":
      addArenaEffect({ type: "oneShot", owner: f, x: target.x, y: FLOOR_Y - 90, r: 280, color: f.character.palette.accent, life: 1.4, delay: 0.72, damage: 18, kbX: 720, kbY: 680, burst: 120, speed: 8, shake: 22 });
      addArenaEffect({ type: "geyser", owner: f, x: target.x, y: FLOOR_Y - 75, r: 240, color: f.character.palette.trim, life: 1.1, tick: 0 });
      break;
    case "blade":
      addArenaEffect({ type: "tornado", owner: f, followOwner: true, followOffsetY: -42, x: f.x, y: f.y - 42, r: 180, color: f.character.palette.trim, life: 4.2, tick: 0 });
      f.vy = Math.min(f.vy, -520);
      f.invuln = Math.max(f.invuln, 0.45);
      break;
    case "quake":
      addArenaEffect({ type: "fissures", owner: f, x: WIDTH / 2, y: FLOOR_Y - 40, r: 520, color: f.character.palette.trim, life: 3.5, tick: 0 });
      for (const enemy of activeEnemiesFor(f)) setDebuff(enemy, { root: 0.5, armorBreak: 2 });
      shake = Math.max(shake, 24);
      break;
    case "nova":
      f.vy = Math.min(f.vy, -620);
      addArenaEffect({ type: "oneShot", owner: f, x: f.x, y: f.y - 80, r: 420, color: f.character.palette.trim, life: 1.2, delay: 0.64, damage: 19, kbX: 920, kbY: 620, healOwner: 45, burst: 140, speed: 8.2, shake: 24 });
      f.cometShield = Math.max(f.cometShield, 1.6);
      break;
    case "glitch":
      addArenaEffect({ type: "glitchZone", owner: f, x: WIDTH / 2, y: FLOOR_Y - 160, r: 430, color: f.character.palette.trim, life: 5.2, tick: 0 });
      break;
    case "aurora":
      addArenaEffect({ type: "auroraStorm", owner: f, x: WIDTH / 2, y: 110, r: WIDTH, color: f.character.palette.trim, life: 5, tick: 0 });
      break;
    case "reef":
      f.vy = Math.min(f.vy, -720);
      addArenaEffect({ type: "oneShot", owner: f, x: WIDTH / 2, y: FLOOR_Y - 70, r: 620, color: f.character.palette.trim, life: 1.2, delay: 0.58, damage: 16, kbX: 1180, kbY: 360, debuff: { sleep: 0.55 }, burst: 120, speed: 7.5, shake: 22 });
      break;
    case "onyx":
      addArenaEffect({ type: "oneShot", owner: f, x: WIDTH / 2, y: FLOOR_Y - 95, r: 520, color: f.character.palette.trim, life: 1.45, delay: 0.82, damage: 18.5, kbX: 260, kbY: 260, debuff: { root: 1.4, armorBreak: 2.2 }, burst: 130, speed: 7.2, shake: 24 });
      break;
    case "pulse":
      f.speedMode = Math.max(f.speedMode, 4);
      for (const enemy of activeEnemiesFor(f)) {
        for (let i = 0; i < 5; i += 1) {
          addArenaEffect({ type: "delayedExplosion", owner: f, x: enemy.x + rand(-45, 45), y: enemy.y - 30, r: 58, color: f.character.palette.trim, life: 1.2, delay: 0.12 + i * 0.14, damage: 4.3, kbX: 500, kbY: 250 });
        }
        enemy.ultimateMeter = Math.max(0, enemy.ultimateMeter - 16);
      }
      break;
    case "spectra":
      addArenaEffect({ type: "rift", owner: f, x: WIDTH / 2, y: FLOOR_Y - 210, r: 430, color: f.character.palette.accent, life: 4.6, tick: 0, moveName: move.name });
      f.phase = Math.max(f.phase, 1.2);
      break;
    case "cipher":
      for (let i = 0; i < 18; i += 1) {
        projectiles.push({ type: "dataMeteor", owner: f, moveName: move.name, x: clamp(target.x + rand(-440, 440), 80, WIDTH - 80), y: -70 - i * 30, vx: rand(-60, 60), vy: rand(560, 820), r: rand(15, 24), life: 3.4, damage: 7.2, color: f.character.palette.trim });
      }
      break;
    case "magma":
      addArenaEffect({ type: "magmaFortress", owner: f, followOwner: true, followOffsetY: -36, x: f.x, y: f.y - 36, r: 150, color: f.character.palette.trim, life: 6.2, tick: 0, moveName: move.name });
      f.overdrive = Math.max(f.overdrive, 6.2);
      break;
    case "zephyr":
      addArenaEffect({ type: "categoryNine", owner: f, x: target.x, y: target.y - 22, r: 245, color: f.character.palette.accent, life: 2.1, tick: 0 });
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2;
        addArenaEffect({ type: "windClone", owner: f, x: target.x + Math.cos(angle) * 150, y: target.y + Math.sin(angle) * 80, r: 55, color: f.character.palette.accent, life: 0.9 });
      }
      break;
    default:
      if (move.type === "rain") rainAttack(f, target, { moveName: move.name, count: move.count || 12, damage: move.damage || 8, poison: move.poison || 0 });
      else if (move.type === "mineShift") mineShift(f, move);
      else if (move.type === "overdrive") overdriveBurst(f, move);
      else if (move.type === "field") fieldBurst(f, move);
      else if (move.type === "storm") stormBurst(f, { ...move, moveName: move.name });
      break;
  }
}

function startSpecial(f, opponent) {
  const char = f.character;
  const move = char.signature || { type: char.special, name: char.special };
  const target = opponent || nearestOpponent(f);
  const range = statValue(char, "range");
  const control = statValue(char, "control");
  f.specialTimer = 0.28;
  f.specialCooldown = (move.cooldown || 1.18) / control;

  switch (char.id) {
    case "vpeak":
      launchProjectile(f, { type: "poison", moveName: move.name, offsetX: 48, offsetY: -28, speed: 820, vy: -90, radius: 20, life: 1.18, damage: 8.2, poison: 4.8, cloud: true });
      launchProjectile(f, { type: "poison", moveName: move.name, offsetX: 30, offsetY: -8, speed: 620, vy: 90, radius: 13, life: 0.7, damage: 4.2, poison: 2.2, cloud: true });
      break;
    case "astra":
      launchProjectile(f, { type: "star", moveName: move.name, offsetX: 48, offsetY: -36, speed: 940, vy: Math.sin(globalTime * 5) * 120, radius: 18, life: 1, damage: 8.6, knockX: 590, knockY: 360 });
      dropMine(f, { offset: 42, damage: 5.5, radius: 15, life: 3.5 });
      break;
    case "forge":
      burstHit(f, target, { damage: 13.2, knockX: 570, knockY: 770, lift: 720, push: 240, w: 126, h: 140, burst: 42, speed: 5.2 });
      break;
    case "tide":
      launchProjectile(f, { type: "wave", moveName: move.name, offsetX: 52, offsetY: 8, speed: 680, radius: 32, life: 1.28, damage: 7.2, drag: 0.36, knockX: 430, knockY: 230 });
      f.forceField = Math.max(f.forceField, 0.38);
      f.fieldRadius = 92;
      break;
    case "volt":
      f.vx = f.facing * 1140 * control;
      f.invuln = Math.max(f.invuln, 0.14);
      if (target) burstHit(f, target, { damage: 9.4, knockX: 720, knockY: 310, w: 142, h: 84, offsetY: -28, burst: 28 });
      launchProjectile(f, { type: "lightning", moveName: move.name, offsetX: 78, offsetY: -58, speed: 960, vy: -40, radius: 13, life: 0.55, damage: 4.5 });
      break;
    case "ember": {
      const startX = f.x;
      f.vx = f.facing * 1180 * control;
      f.invuln = Math.max(f.invuln, 0.12);
      burstHit(f, target, { damage: 10.4, knockX: 620, knockY: 310, push: 170, w: 170, h: 88, offsetY: -28, burst: 28 });
      addArenaEffect({ type: "fireTrail", owner: f, x1: startX, x2: startX + f.facing * 300, y: f.y - 30, h: 78, color: char.palette.trim, life: 2.2, tick: 0 });
      break;
    }
    case "frost":
      addArenaEffect({ type: "clone", owner: f, x: f.x, y: f.y, r: 74, color: char.palette.accent, life: 4.4 });
      f.vx -= f.facing * 260;
      f.invuln = Math.max(f.invuln, 0.12);
      burst(f.x, f.y - 32, char.palette.accent, 28, 3);
      break;
    case "shade":
      if (target) {
        f.shadowHidden = 0.36;
        f.invuln = Math.max(f.invuln, 0.42);
        f.x = clamp(target.x - target.facing * 70, 70, WIDTH - 70);
        f.y = Math.min(target.y, FLOOR_Y - f.h / 2);
        f.facing = target.facing;
        burstHit(f, target, { damage: 13.2, knockX: 760, knockY: 360, w: 132, h: 110, offsetY: -34, burst: 36, speed: 5.2 });
      }
      break;
    case "lotus":
      projectiles.push({ type: "chakram", owner: f, moveName: move.name, x: f.x + f.facing * 46, y: f.y - 34, vx: f.facing * 760, vy: -170, r: 24, life: 2.2, damage: 7.8, color: char.palette.trim, knockX: 470, knockY: 320 });
      f.damage = Math.max(0, f.damage - 2.5);
      break;
    case "iron":
      f.vx = f.facing * 760;
      f.invuln = Math.max(f.invuln, 0.18);
      burstHit(f, target, { damage: 13.8, knockX: 720, knockY: 430, w: 172, h: 110, offsetY: -24, burst: 38, speed: 4.8 });
      if (target) setDebuff(target, { armorBreak: 2.2 });
      break;
    case "prism":
      f.refractionBarrier = Math.max(f.refractionBarrier, 1.65);
      addArenaEffect({ type: "refractionBarrier", owner: f, followOwner: true, followOffsetY: -34, x: f.x, y: f.y - 34, r: 120, color: char.palette.accent, life: 1.65 });
      burst(f.x, f.y - 42, char.palette.accent, 30, 3.3);
      break;
    case "echo": {
      const ghostX = f.x;
      f.vx = f.facing * 1320 * control;
      f.invuln = Math.max(f.invuln, 0.12);
      addArenaEffect({ type: "afterimageBomb", owner: f, x: ghostX, y: f.y, r: 92, color: char.palette.trim, life: 1.2, delay: 0.62, damage: 9.5 });
      break;
    }
    case "lunar":
      addArenaEffect({ type: "geyser", owner: f, x: target ? target.x : f.x + f.facing * 170, y: target ? target.y : f.y, r: 88, color: char.palette.accent, life: 1.45, tick: 0 });
      burst(target ? target.x : f.x + f.facing * 170, FLOOR_Y - 60, char.palette.accent, 34, 4);
      break;
    case "blade":
      f.vx = -f.facing * 520;
      f.vy = Math.min(f.vy, -440);
      f.invuln = Math.max(f.invuln, 0.12);
      spawnFan(f, "feather", 5, 820, { moveName: move.name, offsetY: -42, radius: 11, damage: 5.3, root: 0.75, color: char.palette.trim, spread: 0.7 });
      break;
    case "quake":
      addArenaEffect({ type: "groundEruption", owner: f, x: f.x, targetX: target ? target.x : f.x + f.facing * 260, y: FLOOR_Y - 42, r: 95, color: char.palette.trim, life: 0.9, delay: 0.45, damage: 12.8 });
      shake = Math.max(shake, 8);
      break;
    case "nova":
      f.cometShield = Math.max(f.cometShield, 3.2);
      addArenaEffect({ type: "cometShield", owner: f, followOwner: true, followOffsetY: -32, x: f.x, y: f.y - 32, r: 108, color: char.palette.trim, life: 3.2 });
      f.damage = Math.max(0, f.damage - 4);
      break;
    case "glitch":
      launchProjectile(f, { type: "glitch", moveName: move.name, offsetX: 48, offsetY: -34, speed: 880, vy: rand(-120, 120), radius: 18, life: 1.25, damage: 7.2, color: char.palette.trim });
      break;
    case "aurora":
      launchProjectile(f, { type: "sleepWave", moveName: move.name, offsetX: 52, offsetY: -20, speed: 720, radius: 42, life: 1.35, damage: 3.2, color: char.palette.trim });
      break;
    case "reef":
      f.coralArmor = Math.max(f.coralArmor, 3.4);
      addArenaEffect({ type: "coralArmor", owner: f, followOwner: true, followOffsetY: -24, x: f.x, y: f.y - 24, r: 86, color: char.palette.trim, life: 3.4 });
      burst(f.x, f.y - 22, char.palette.trim, 32, 3.8);
      break;
    case "onyx":
      addArenaEffect({ type: "groundEruption", owner: f, x: target ? target.x : f.x + f.facing * 180, targetX: target ? target.x : f.x + f.facing * 180, y: FLOOR_Y - 42, r: 78, color: char.palette.trim, life: 0.7, delay: 0.28, damage: 12.2 });
      break;
    case "pulse":
      f.vx = f.facing * 1260 * control;
      f.invuln = Math.max(f.invuln, 0.12);
      burstHit(f, target, { damage: 10.6, knockX: 720, knockY: 290, w: 146, h: 82, offsetY: -28, burst: 30 });
      if (target) target.ultimateMeter = Math.max(0, target.ultimateMeter - 18);
      break;
    case "spectra":
      f.phase = Math.max(f.phase, 1.45);
      f.invuln = Math.max(f.invuln, 0.42);
      addArenaEffect({ type: "phaseAura", owner: f, followOwner: true, followOffsetY: -24, x: f.x, y: f.y - 24, r: 82, color: char.palette.accent, life: 1.45 });
      break;
    case "cipher":
      if (target) {
        addArenaEffect({ type: "slashFlash", owner: f, x: target.x, y: target.y - 28, r: 88, color: char.palette.trim, life: 0.38 });
        applyAreaHit(f, target.x, target.y - 28, 80, 9.4, 520, 350, { tracking: 4, silence: 0.55 });
      }
      break;
    case "magma": {
      const wallX = clamp(f.x + f.facing * 115, 80, WIDTH - 80);
      addArenaEffect({ type: "basaltWall", owner: f, x: wallX, y: FLOOR_Y - 45, w: 74, h: 170, color: char.palette.trim, life: 3.1, delay: 3, moveName: move.name });
      f.invuln = Math.max(f.invuln, 0.12);
      break;
    }
    case "zephyr": {
      const cloneX = f.x;
      f.vx = -f.facing * 820;
      f.invuln = Math.max(f.invuln, 0.14);
      addArenaEffect({ type: "windClone", owner: f, x: cloneX, y: f.y, r: 82, color: char.palette.accent, life: 3.2 });
      break;
    }
    default:
      if (move.type === "poison") launchProjectile(f, { type: "poison", moveName: move.name, speed: move.speed || 760, radius: move.radius || 15, damage: move.damage || 7, poison: move.poison || 3.8, cloud: true });
      if (move.type === "star") launchProjectile(f, { type: "star", moveName: move.name, speed: move.speed || 870, radius: move.radius || 14, damage: move.damage || 8, knockX: move.knockX || 560, knockY: move.knockY || 340 });
      if (move.type === "wave") launchProjectile(f, { type: "wave", moveName: move.name, speed: move.speed || 620, radius: move.radius || 24, damage: move.damage || 6.5, drag: move.drag || 0.55 });
      if (move.type === "flare") burstHit(f, target, { damage: move.damage || 12, knockX: move.knockX || 520, knockY: move.knockY || 720, lift: move.lift || 680, push: 220 });
      if (move.type === "bolt") {
        f.vx = f.facing * (move.dash || 1040) * control;
        if (target) burstHit(f, target, { damage: move.damage || 9, knockX: move.knockX || 650, knockY: move.knockY || 300, w: 128, h: 82, offsetY: -26 });
      }
      break;
  }
}

function resolveMelee(attacker, defender) {
  if (attacker.attackTimer <= 0 || attacker.respawnTimer > 0 || defender.respawnTimer > 0) return;
  const active = attacker.attackTimer < 0.16 && attacker.attackTimer > 0.04;
  if (!active || attacker.attackHits.has(defender)) return;

  const range = statValue(attacker.character, "range");
  const hitbox = {
    x: attacker.x + attacker.facing * (46 + 16 * range),
    y: attacker.y - 16,
    w: 92 + 34 * range,
    h: 84
  };
  if (rectCircleHit(hitbox, defender)) {
    attacker.attackHits.add(defender);
    const poison = attacker.character.id === "vpeak" ? 2.6 : 0;
    applyHit(attacker, defender, 6.5 * effectivePower(attacker), 420, 280, poison);
  }
}

function specialHit(attacker, defender, hitbox, damage, kbX, kbY, poisonTime) {
  if (rectCircleHit(hitbox, defender)) {
    applyHit(attacker, defender, damage * effectivePower(attacker), kbX, kbY, poisonTime);
  }
}

function handleProjectileDefenses(projectile) {
  for (const fighter of allCombatants()) {
    if (!fighter || fighter === projectile.owner || fighter.respawnTimer > 0) continue;
    const distance = Math.hypot(projectile.x - fighter.x, projectile.y - fighter.y);
    if (fighter.refractionBarrier > 0 && distance < 118) {
      for (let i = -2; i <= 2; i += 1) {
        projectiles.push({
          type: "star",
          owner: fighter,
          moveName: "Refraction Barrier",
          x: fighter.x + fighter.facing * 48,
          y: fighter.y - 34 + i * 8,
          vx: fighter.facing * (720 + Math.abs(i) * 70),
          vy: i * 100,
          r: 10,
          life: 0.85,
          damage: 4.8,
          color: fighter.character.palette.accent,
          knockX: 420,
          knockY: 220
        });
      }
      burst(fighter.x, fighter.y - 40, fighter.character.palette.trim, 34, 4.5);
      return true;
    }
    if (fighter.bladeTornado > 0 && distance < 145) {
      projectile.owner = fighter;
      projectile.vx = -projectile.vx * 1.25 + fighter.facing * 140;
      projectile.vy = -Math.abs(projectile.vy) - 80;
      projectile.color = fighter.character.palette.trim;
      burst(projectile.x, projectile.y, fighter.character.palette.trim, 18, 3);
      return false;
    }
  }
  for (const effect of arenaEffects) {
    if (effect.type !== "basaltWall" || effect.owner === projectile.owner) continue;
    const inWall = projectile.x > effect.x - effect.w / 2 && projectile.x < effect.x + effect.w / 2 && projectile.y > effect.y - effect.h && projectile.y < effect.y + 20;
    if (inWall) {
      burst(projectile.x, projectile.y, effect.color, 18, 3.2);
      return true;
    }
  }
  return false;
}

function applyHit(attacker, defender, damage, kbX, kbY, poisonTime) {
  if (defender.invuln > 0) return;
  if (defender.phase > 0 || defender.shadowHidden > 0) {
    defender.damage = Math.max(0, defender.damage - 0.4);
    return;
  }
  let incomingDamage = damage;
  if (defender.coralArmor > 0) {
    incomingDamage *= 0.36;
    if (attacker && attacker.damage !== undefined && Math.hypot((attacker.x || defender.x) - defender.x, (attacker.y || defender.y) - defender.y) < 170) {
      attacker.damage += 4.2;
      attacker.vx += Math.sign(attacker.x - defender.x || defender.facing || 1) * 380;
      attacker.vy = Math.min(attacker.vy || 0, -260);
      attacker.flash = 0.1;
    }
    burst(defender.x, defender.y - 28, defender.character.palette.trim, 20, 3.4);
  }
  if (defender.cometShield > 0) {
    incomingDamage *= 0.45;
    if (attacker && attacker.damage !== undefined && Math.hypot((attacker.x || defender.x) - defender.x, (attacker.y || defender.y) - defender.y) < 150) {
      attacker.burn = Math.max(attacker.burn || 0, 1.8);
    }
  }
  const defense = effectiveDefense(defender);
  const finalDamage = incomingDamage / defense;
  const scale = 1 + defender.damage / 95;
  const resistance = defender.character.stats.weight * clamp(defense, 0.82, 1.4);
  defender.damage += finalDamage;
  defender.vx = attacker.facing * kbX * scale / resistance;
  defender.vy = -kbY * scale / resistance;
  defender.stun = clamp((0.13 + defender.damage / 280) / defense, 0.11, 0.62);
  defender.flash = 0.12;
  defender.combo += 1;
  if (poisonTime > 0) {
    defender.poison = Math.max(defender.poison, poisonTime);
  }
  if (attacker.ultimateMeter !== undefined) chargeUltimate(attacker, 9 + finalDamage * 0.7);
  if (defender.ultimateMeter !== undefined) chargeUltimate(defender, 5);
  freeze = 0.022;
  shake = Math.max(shake, 5 + finalDamage * 0.25);
  burst(defender.x, defender.y - 20, attacker.character.palette.trim, Math.round(12 + finalDamage), 3.2);
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i -= 1) {
    const p = projectiles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.armed !== undefined) p.armed -= dt;
    if (p.pulse !== undefined) p.pulse += dt * 8;
    if (p.type === "chakram") {
      p.age = (p.age || 0) + dt;
      if (p.age > 0.45) {
        const dx = p.owner.x - p.x;
        const dy = p.owner.y - 24 - p.y;
        const distance = Math.hypot(dx, dy) || 1;
        p.vx += dx / distance * 1500 * dt;
        p.vy += dy / distance * 1500 * dt;
        p.vx = clamp(p.vx, -920, 920);
        p.vy = clamp(p.vy, -520, 520);
        if (distance < 34) {
          projectiles.splice(i, 1);
          continue;
        }
      }
    }
    if (p.type === "phantom" && p.target && p.target.respawnTimer <= 0) {
      const dx = p.target.x - p.x;
      const dy = p.target.y - 28 - p.y;
      const distance = Math.hypot(dx, dy) || 1;
      p.vx += dx / distance * 1100 * dt;
      p.vy += dy / distance * 1100 * dt;
      p.vx = clamp(p.vx, -760, 760);
      p.vy = clamp(p.vy, -520, 520);
    }
    const gravity = p.gravity ?? (p.type === "poison" || p.type === "venomBlob" ? 310 : p.type === "mine" ? 900 : 40);
    p.vy += gravity * dt;

    if (handleProjectileDefenses(p)) {
      projectiles.splice(i, 1);
      continue;
    }

    if (p.type === "mine") {
      for (const platform of platforms) {
        const onPlatform = p.x > platform.x && p.x < platform.x + platform.w && p.y + p.r >= platform.y && p.y < platform.y + platform.h;
        if (onPlatform && p.vy >= 0) {
          p.y = platform.y - p.r;
          p.vy = 0;
        }
      }
    }

    const target = enemiesFor(p.owner).find((enemy) => enemy.respawnTimer <= 0 && !(p.hit && p.hit.has(enemy)) && circleFighterHit(p, enemy));
    if (target) {
      if (p.type === "poison") {
        applyProjectileHit(p, target, p.knockX || 540, p.knockY || 260, p.poison || 3.8);
        makeCloud(p.x, p.y, p.owner);
        applyProjectileExtras(p, target);
      } else if (p.type === "venomBlob") {
        applyProjectileHit(p, target, p.knockX || 620, p.knockY || 420, p.poison || 4.2);
        makeCloud(p.x, p.y, p.owner);
        applyProjectileExtras(p, target);
      } else if (p.type === "mine") {
        if (p.armed > 0) continue;
        applyProjectileHit(p, target, 760, 520, 0);
        burst(p.x, p.y, p.color, 42, 5);
        applyProjectileExtras(p, target);
      } else if (p.type === "lightning") {
        applyProjectileHit(p, target, p.knockX || 650, p.knockY || 260, 0);
        trail(p.x, p.y, p.color, 18);
        applyProjectileExtras(p, target);
      } else if (p.type === "star") {
        applyProjectileHit(p, target, p.knockX || 560, p.knockY || 340, 0);
        applyProjectileExtras(p, target);
      } else if (p.type === "wave") {
        applyProjectileHit(p, target, p.knockX || 430, p.knockY || 210, 0);
        target.vx *= p.drag || 0.55;
        applyProjectileExtras(p, target);
      } else if (p.type === "chakram") {
        if (!p.hit) p.hit = new Set();
        p.hit.add(target);
        applyProjectileHit(p, target, p.knockX || 480, p.knockY || 320, 0);
        setDebuff(target, { slow: 0.6, slowFactor: 0.7 });
        p.age = Math.max(p.age || 0, 0.5);
        continue;
      } else if (p.type === "feather") {
        applyProjectileHit(p, target, p.knockX || 360, p.knockY || 240, 0);
        setDebuff(target, { root: p.root || 0.85 });
      } else if (p.type === "glitch") {
        applyProjectileHit(p, target, 420, 280, 0);
        const roll = Math.random();
        setDebuff(target, roll < 0.34 ? { silence: 1.4 } : roll < 0.67 ? { slow: 1.6, slowFactor: 0.42 } : { armorBreak: 1.8 });
        burst(p.x, p.y, p.color, 36, 4.4);
      } else if (p.type === "sleepWave") {
        applyProjectileHit(p, target, 260, 140, 0);
        setDebuff(target, { sleep: 1.1, slow: 1.4, slowFactor: 0.25 });
      } else if (p.type === "dataMeteor") {
        applyProjectileHit(p, target, 660, 520, 0);
        setDebuff(target, { silence: 1.8, burn: 1.4 });
        burst(p.x, p.y, p.color, 48, 5.5);
      } else if (p.type === "shrapnel" || p.type === "boulder") {
        applyProjectileHit(p, target, p.type === "boulder" ? 740 : 520, p.type === "boulder" ? 560 : 310, 0);
        setDebuff(target, { burn: p.burn || 1.4 });
        burst(p.x, p.y, p.color, p.type === "boulder" ? 52 : 26, 4.8);
      } else if (p.type === "phantom") {
        applyProjectileHit(p, target, 280, 180, 0);
        target.ultimateMeter = Math.max(0, target.ultimateMeter - 10);
        setDebuff(target, { slow: 0.8, slowFactor: 0.65 });
      }
      projectiles.splice(i, 1);
      continue;
    }

    if ((p.type === "poison" || p.type === "venomBlob") && p.life <= 0) {
      makeCloud(p.x, p.y, p.owner);
    }

    if (p.life <= 0 || p.x < -120 || p.x > WIDTH + 120 || p.y > HEIGHT + 150) {
      projectiles.splice(i, 1);
    }
  }
}

function applyProjectileHit(projectile, defender, kbX, kbY, poisonTime) {
  const fakeAttacker = {
    x: projectile.x,
    y: projectile.y,
    facing: projectile.vx >= 0 ? 1 : -1,
    character: projectile.owner.character
  };
  applyHit(fakeAttacker, defender, projectile.damage, kbX, kbY, poisonTime);
}

function applyProjectileExtras(projectile, defender) {
  if (projectile.extraStun) {
    defender.stun = Math.max(defender.stun, projectile.extraStun);
  }
  if (projectile.pull) {
    const pullDirection = Math.sign(projectile.owner.x - defender.x || projectile.owner.facing || 1);
    defender.vx += pullDirection * projectile.pull;
  }
  if (projectile.cloud && projectile.type !== "poison" && projectile.type !== "venomBlob") {
    makeCloud(projectile.x, projectile.y, projectile.owner);
  }
}

function makeCloud(x, y, owner) {
  clouds.push({
    owner,
    x,
    y,
    r: 62,
    life: 3.2,
    pulse: rand(0, Math.PI * 2)
  });
  burst(x, y, "#58ff7b", 24, 2.2);
}

function updateClouds(dt) {
  for (let i = clouds.length - 1; i >= 0; i -= 1) {
    const cloud = clouds[i];
    cloud.life -= dt;
    cloud.pulse += dt * 4;
    for (const f of allCombatants()) {
      if (f === cloud.owner || f.respawnTimer > 0) continue;
      const distance = Math.hypot(f.x - cloud.x, f.y - cloud.y);
      if (distance < cloud.r + 34 && f.cloudTouchCooldown <= 0) {
        f.cloudTouchCooldown = 0.48;
        f.poison = Math.max(f.poison, 2.4);
        f.damage += 2;
        f.vx += Math.sign(f.x - cloud.x || 1) * 120;
        f.flash = 0.08;
        puff(f.x, f.y - 20, "#65ff78", 11);
      }
    }
    if (cloud.life <= 0) {
      clouds.splice(i, 1);
    }
  }
}

function checkBlastZones(f) {
  if (f.respawnTimer > 0) return;
  if (gameMode === "story") {
    keepInStoryArena(f);
    return;
  }
  if (f.y > HEIGHT + 210 || f.x < -260 || f.x > WIDTH + 260) {
    f.stocks -= 1;
    burst(clamp(f.x, 60, WIDTH - 60), clamp(f.y, 80, HEIGHT - 80), f.character.palette.trim, 40, 6);
    if (f.stocks > 0) {
      f.x = f.spawnX;
      f.y = 150;
      f.vx = 0;
      f.vy = 0;
      f.damage = 0;
      f.poison = 0;
      f.ultimateMeter = 35;
      f.mineMode = 0;
      f.overdrive = 0;
      f.speedMode = 0;
      f.forceField = 0;
      f.fieldRadius = 0;
      f.rootTimer = 0;
      f.slowTimer = 0;
      f.armorBreak = 0;
      f.silence = 0;
      f.reverseControls = 0;
      f.sleep = 0;
      f.burn = 0;
      f.phase = 0;
      f.shadowHidden = 0;
      f.coralArmor = 0;
      f.cometShield = 0;
      f.refractionBarrier = 0;
      f.bladeTornado = 0;
      f.tracking = 0;
      f.respawnTimer = 0.8;
      f.invuln = 1.8;
      f.stun = 0;
    }
  }
}

function keepInStoryArena(f) {
  const leftWall = 76;
  const rightWall = WIDTH - 76;
  if (f.x < leftWall) {
    f.x = leftWall;
    f.vx = Math.abs(f.vx) * 0.35;
  }
  if (f.x > rightWall) {
    f.x = rightWall;
    f.vx = -Math.abs(f.vx) * 0.35;
  }
  if (f.y > FLOOR_Y - f.h / 2 + 6) {
    f.y = FLOOR_Y - f.h / 2;
    f.vy = 0;
    f.onGround = true;
    f.jumps = 2;
    f.coyote = 0.13;
  }
}

function checkStoryDefeat(f) {
  if (f.respawnTimer > 0 || f.stocks <= 0) return;
  if (f === player) {
    if (f.damage >= 210) {
      f.stocks -= 1;
      burst(f.x, f.y - 40, f.character.palette.trim, 60, 6);
      if (f.stocks > 0) {
        f.x = f.spawnX;
        f.y = 170;
        f.vx = 0;
        f.vy = 0;
        f.damage = 0;
        f.poison = 0;
        f.rootTimer = 0;
        f.slowTimer = 0;
        f.armorBreak = 0;
        f.silence = 0;
        f.reverseControls = 0;
        f.sleep = 0;
        f.burn = 0;
        f.phase = 0;
        f.shadowHidden = 0;
        f.coralArmor = 0;
        f.cometShield = 0;
        f.refractionBarrier = 0;
        f.bladeTornado = 0;
        f.tracking = 0;
        f.respawnTimer = 0.9;
        f.invuln = 1.8;
      }
    }
    return;
  }
  if (f.damage >= 125) {
    f.stocks = 0;
    f.respawnTimer = 999;
    burst(f.x, f.y - 30, f.character.palette.trim, 70, 7);
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.size *= Math.pow(0.05, dt);
    if (p.life <= 0 || p.size < 0.5) {
      particles.splice(i, 1);
    }
  }
}

function burst(x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = rand(0, Math.PI * 2);
    const velocity = rand(65, 120) * speed;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      size: rand(3, 9),
      life: rand(0.28, 0.72),
      gravity: rand(220, 740),
      color
    });
  }
}

function puff(x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: x + rand(-10, 10),
      y: y + rand(-8, 8),
      vx: rand(-80, 80),
      vy: rand(-100, 10),
      size: rand(3, 12),
      life: rand(0.2, 0.5),
      gravity: rand(60, 180),
      color
    });
  }
}

function slash(x, y, color, facing) {
  for (let i = 0; i < 12; i += 1) {
    particles.push({
      x: x - facing * i * 3,
      y: y + rand(-34, 34),
      vx: facing * rand(80, 210),
      vy: rand(-70, 70),
      size: rand(2, 7),
      life: rand(0.12, 0.26),
      gravity: 20,
      color
    });
  }
}

function trail(x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: x + rand(-24, 24),
      y: y + rand(-44, 44),
      vx: rand(-160, 160),
      vy: rand(-160, 160),
      size: rand(2, 8),
      life: rand(0.16, 0.38),
      gravity: 40,
      color
    });
  }
}

function draw() {
  ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.save();
  const shakeX = shake > 0 ? rand(-shake, shake) : 0;
  const shakeY = shake > 0 ? rand(-shake, shake) : 0;
  ctx.translate(shakeX, shakeY);
  drawBackground();

  if (gameState === "select") {
    drawSelect();
  } else if (gameState === "storyIntro") {
    drawArena();
    drawArenaForeground();
    drawParticles();
    drawStoryIntro();
  } else {
    drawArena();
    drawArenaForeground();
    drawArenaEffects();
    drawClouds();
    drawProjectiles();
    drawParticles();
    drawFighter(player);
    for (const bot of activeRivals()) drawFighter(bot);
    drawHud();
    if (paused) drawPause();
    if (gameState === "over") drawOver();
  }
  drawCinematicOverlay();
  ctx.restore();
}

function drawBackground() {
  const arena = currentArena();
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, arena.skyTop);
  sky.addColorStop(0.32, arena.skyMid);
  sky.addColorStop(0.74, arena.skyLow);
  sky.addColorStop(1, "#04080d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = ctx.createRadialGradient(WIDTH * 0.52, 90, 40, WIDTH * 0.52, 160, 580);
  glow.addColorStop(0, "rgba(162, 245, 255, 0.22)");
  glow.addColorStop(0.42, "rgba(57, 119, 167, 0.12)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const keyLight = ctx.createRadialGradient(WIDTH * 0.5, 260, 40, WIDTH * 0.5, 310, 520);
  keyLight.addColorStop(0, rgba(arena.accent, arena.mood === "warm" ? 0.22 : 0.16));
  keyLight.addColorStop(0.5, rgba(arena.second, 0.08));
  keyLight.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = keyLight;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 6; i += 1) {
    const x = 145 + i * 196 + Math.sin(globalTime * 0.18 + i) * 18;
    const beam = ctx.createLinearGradient(x, 0, x + 90, FLOOR_Y);
    beam.addColorStop(0, i % 2 ? rgba(arena.accent, 0.1) : rgba(arena.second, 0.08));
    beam.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 18, 0);
    ctx.lineTo(x + 34, 0);
    ctx.lineTo(x + 168, FLOOR_Y);
    ctx.lineTo(x - 106, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.58;
  for (let i = 0; i < 42; i += 1) {
    const x = (i * 73 + Math.sin(globalTime * 0.28 + i) * 12) % (WIDTH + 90) - 45;
    const y = 42 + (i * 37) % 250;
    ctx.fillStyle = i % 3 === 0 ? "rgba(255, 77, 190, 0.18)" : i % 2 ? rgba(arena.second, 0.32) : rgba(arena.accent, 0.24);
    ctx.fillRect(x, y, 2, 42 + (i % 5) * 17);
    ctx.globalAlpha = 0.2;
    ctx.fillRect(x - 14, y + 21, 28, 1);
    ctx.globalAlpha = 0.58;
  }
  ctx.restore();

  for (let layer = 0; layer < 3; layer += 1) {
    ctx.save();
    ctx.globalAlpha = [0.19, 0.3, 0.46][layer];
    const baseY = 300 + layer * 70;
    for (let i = 0; i < 18; i += 1) {
      const w = 54 + ((i * 31 + layer * 17) % 70);
      const h = 90 + ((i * 47 + layer * 30) % 170);
      const x = (i * 92 + layer * 46) % (WIDTH + 160) - 80;
      const grad = ctx.createLinearGradient(0, baseY - h, 0, baseY);
      grad.addColorStop(0, layer === 2 ? "#1a3247" : "#192b46");
      grad.addColorStop(0.8, "#08121b");
      grad.addColorStop(1, "#03070b");
      ctx.fillStyle = grad;
      roundRect(x, baseY - h, w, h, 3);
      ctx.fill();
      ctx.fillStyle = layer === 1 ? "rgba(255, 77, 190, 0.17)" : rgba(arena.second, 0.16);
      for (let wy = baseY - h + 20; wy < baseY - 16; wy += 32) {
        ctx.fillRect(x + 12, wy, w - 24, 3);
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
      ctx.fillRect(x + 6, baseY - h + 10, 2, h - 20);
    }
    ctx.restore();
  }

  drawArenaSetPieces(arena);

  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.strokeStyle = "rgba(142, 255, 213, 0.28)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const y = FLOOR_Y + 15 + i * 10;
    ctx.beginPath();
    ctx.moveTo(90 + i * 12, y);
    ctx.lineTo(WIDTH - 90 - i * 12, y);
    ctx.stroke();
  }
  for (let i = 0; i < 16; i += 1) {
    const x = 170 + i * 62;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 10);
    ctx.lineTo(lerp(WIDTH / 2, x, 1.5), HEIGHT);
    ctx.stroke();
  }
  ctx.restore();

  const floorGlow = ctx.createLinearGradient(0, FLOOR_Y - 42, 0, HEIGHT);
  floorGlow.addColorStop(0, rgba(arena.accent, 0.25));
  floorGlow.addColorStop(0.45, rgba(arena.floor, 0.55));
  floorGlow.addColorStop(1, "rgba(4, 8, 13, 0.96)");
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, FLOOR_Y - 42, WIDTH, HEIGHT - FLOOR_Y + 42);

  const vignette = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 190, WIDTH / 2, HEIGHT / 2, 760);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.42)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawArenaSetPieces(arena) {
  ctx.save();
  if (arena.mood === "warm") {
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 5; i += 1) {
      const x = 170 + i * 230;
      const banner = ctx.createLinearGradient(x, 96, x + 70, 390);
      banner.addColorStop(0, "rgba(255, 209, 102, 0.42)");
      banner.addColorStop(0.18, "rgba(255, 93, 70, 0.2)");
      banner.addColorStop(1, "rgba(30, 8, 9, 0)");
      ctx.fillStyle = banner;
      ctx.beginPath();
      ctx.moveTo(x, 74);
      ctx.lineTo(x + 82, 84);
      ctx.lineTo(x + 52, 408);
      ctx.lineTo(x - 34, 392);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 44; i += 1) {
      const x = (i * 71 + globalTime * 22) % (WIDTH + 80) - 40;
      const y = 130 + ((i * 47) % 440);
      ctx.fillStyle = i % 2 ? "rgba(255, 209, 102, 0.36)" : "rgba(255, 93, 70, 0.24)";
      ctx.beginPath();
      ctx.ellipse(x, y + Math.sin(globalTime * 2 + i) * 8, 2.5, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (arena.mood === "storm") {
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = rgba(arena.second, 0.38);
    ctx.lineWidth = 2;
    for (let i = 0; i < 38; i += 1) {
      const x = (i * 49 + globalTime * 270) % (WIDTH + 220) - 120;
      const y = (i * 83 + globalTime * 520) % (HEIGHT + 140) - 70;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 34, y + 76);
      ctx.stroke();
    }
    if (Math.sin(globalTime * 2.8) > 0.94) {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
  } else {
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = rgba(arena.accent, 0.24);
    ctx.lineWidth = 3;
    for (let i = 0; i < 7; i += 1) {
      const x = 100 + i * 180 + Math.sin(globalTime * 0.4 + i) * 10;
      ctx.beginPath();
      ctx.moveTo(x, 100);
      ctx.lineTo(x + 36, 390);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawArenaForeground() {
  const arena = currentArena();
  ctx.save();
  ctx.globalAlpha = 0.38;
  const haze = ctx.createLinearGradient(0, 250, 0, FLOOR_Y + 90);
  haze.addColorStop(0, "rgba(0,0,0,0)");
  haze.addColorStop(0.55, rgba(arena.second, 0.08));
  haze.addColorStop(1, "rgba(0,0,0,0.32)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 250, WIDTH, HEIGHT - 250);

  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 9; i += 1) {
    const x = 80 + i * 150 + Math.sin(globalTime * 0.5 + i) * 12;
    const floorBeam = ctx.createRadialGradient(x, FLOOR_Y + 20, 8, x, FLOOR_Y + 35, 160);
    floorBeam.addColorStop(0, rgba(i % 2 ? arena.accent : arena.second, 0.16));
    floorBeam.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = floorBeam;
    ctx.fillRect(x - 180, FLOOR_Y - 70, 360, 180);
  }
  ctx.restore();
}

function drawCinematicOverlay() {
  ctx.save();
  const top = ctx.createLinearGradient(0, 0, 0, 120);
  top.addColorStop(0, "rgba(0,0,0,0.35)");
  top.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, WIDTH, 130);

  const bottom = ctx.createLinearGradient(0, HEIGHT - 150, 0, HEIGHT);
  bottom.addColorStop(0, "rgba(0,0,0,0)");
  bottom.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, HEIGHT - 150, WIDTH, 150);

  ctx.globalAlpha = 0.07;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 95; i += 1) {
    const x = (i * 137 + Math.floor(globalTime * 24) * 31) % WIDTH;
    const y = (i * 71 + Math.floor(globalTime * 18) * 17) % HEIGHT;
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.restore();
}

function drawArena() {
  for (const platform of platforms) {
    drawPlatform(platform);
  }
}

function drawPlatform(platform) {
  ctx.save();
  ctx.shadowBlur = platform.kind === "main" ? 32 : 18;
  ctx.shadowColor = platform.kind === "main" ? "rgba(88, 255, 123, 0.48)" : "rgba(120, 226, 255, 0.42)";
  ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
  roundRect(platform.x + 8, platform.y + 13, platform.w - 16, platform.h + 10, 8);
  ctx.fill();

  const grad = ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.h);
  grad.addColorStop(0, "#52657a");
  grad.addColorStop(0.18, "#253446");
  grad.addColorStop(0.62, "#121c29");
  grad.addColorStop(1, "#04070d");
  ctx.fillStyle = grad;
  roundRect(platform.x, platform.y, platform.w, platform.h, 8);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  roundRect(platform.x + 12, platform.y + 5, platform.w - 24, 4, 2);
  ctx.fill();

  ctx.strokeStyle = platform.kind === "main" ? "rgba(98, 255, 132, 0.95)" : "rgba(146, 241, 255, 0.82)";
  ctx.lineWidth = platform.kind === "main" ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(platform.x + 12, platform.y + 3);
  ctx.lineTo(platform.x + platform.w - 12, platform.y + 3);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let x = platform.x + 34; x < platform.x + platform.w - 34; x += 58) {
    ctx.beginPath();
    ctx.moveTo(x, platform.y + 9);
    ctx.lineTo(x + 15, platform.y + platform.h - 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArenaEffects() {
  for (const e of arenaEffects) {
    const color = e.color || e.owner?.character.palette.trim || "#ffffff";
    const alpha = clamp(e.life / Math.max(e.life + e.age, 0.001), 0.12, 1);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.shadowBlur = 28;
    ctx.shadowColor = color;
    if (e.type === "darkness") {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.72 * alpha;
      ctx.fillStyle = "#020207";
      ctx.fillRect(-40, -40, WIDTH + 80, HEIGHT + 80);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i += 1) {
        ctx.beginPath();
        ctx.moveTo(rand(100, WIDTH - 100), rand(120, FLOOR_Y - 50));
        ctx.lineTo(rand(100, WIDTH - 100), rand(120, FLOOR_Y - 50));
        ctx.stroke();
      }
    } else if (e.type === "fireTrail") {
      const grad = ctx.createLinearGradient(e.x1, e.y, e.x2, e.y);
      grad.addColorStop(0, rgba(color, 0));
      grad.addColorStop(0.45, rgba(color, 0.55 * alpha));
      grad.addColorStop(1, rgba("#ffed9a", 0.25 * alpha));
      ctx.strokeStyle = grad;
      ctx.lineWidth = e.h;
      ctx.beginPath();
      ctx.moveTo(e.x1, e.y);
      ctx.lineTo(e.x2, e.y);
      ctx.stroke();
    } else if (e.type === "clone" || e.type === "windClone") {
      ctx.globalAlpha = 0.34 + Math.sin(globalTime * 8) * 0.08;
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y - 12, e.r * 0.42, e.r * 0.86, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(e.x, e.y - 62, e.r * 0.24, 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.type === "basaltWall") {
      ctx.globalCompositeOperation = "source-over";
      const grad = ctx.createLinearGradient(e.x, e.y - e.h, e.x, e.y);
      grad.addColorStop(0, rgba("#ff7547", 0.95));
      grad.addColorStop(0.28, "#211418");
      grad.addColorStop(1, "#070508");
      ctx.fillStyle = grad;
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      roundRect(e.x - e.w / 2, e.y - e.h, e.w, e.h, 10);
      ctx.fill();
      ctx.stroke();
    } else if (e.type === "iceDomain" || e.type === "glitchZone" || e.type === "lotusBloom" || e.type === "auroraStorm" || e.type === "fissures" || e.type === "categoryNine" || e.type === "rift") {
      const r = e.r * (0.92 + Math.sin(globalTime * 3.5) * 0.035);
      const grad = ctx.createRadialGradient(e.x, e.y, 10, e.x, e.y, r);
      grad.addColorStop(0, rgba(color, e.type === "lotusBloom" ? 0.36 : 0.22));
      grad.addColorStop(0.62, rgba(color, 0.1));
      grad.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(color, 0.45);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r * 0.52, globalTime * 1.7, globalTime * 1.7 + Math.PI * 1.4);
      ctx.stroke();
    } else if (e.type === "orbitalLaser") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(e.x, 54);
      ctx.lineTo(e.x, FLOOR_Y + 20);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 6;
      ctx.stroke();
    } else if (e.type === "geyser") {
      ctx.fillStyle = rgba(color, 0.3 * alpha);
      ctx.beginPath();
      ctx.ellipse(e.x, FLOOR_Y - 86, e.r * 0.55, 130, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === "groundEruption" || e.type === "spikeFlash") {
      ctx.fillStyle = rgba(color, 0.42 * alpha);
      ctx.beginPath();
      ctx.moveTo(e.x - e.r * 0.45, FLOOR_Y);
      ctx.lineTo(e.x, FLOOR_Y - e.r * 1.35);
      ctx.lineTo(e.x + e.r * 0.45, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
    } else if (e.type === "delayedExplosion" || e.type === "afterimageBomb" || e.type === "oneShot" || e.type === "slashFlash" || e.type === "lightningStrike" || e.type === "cometShield" || e.type === "coralArmor" || e.type === "phaseAura" || e.type === "lavaPool" || e.type === "magmaFortress" || e.type === "tornado" || e.type === "refractionBarrier") {
      const r = e.r * (0.85 + Math.sin(globalTime * 9) * 0.08);
      ctx.strokeStyle = color;
      ctx.lineWidth = e.type === "lightningStrike" ? 8 : 4;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, globalTime * 2, globalTime * 2 + Math.PI * 1.65);
      ctx.stroke();
      ctx.fillStyle = rgba(color, 0.14 * alpha);
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
      ctx.fill();
      if (e.type === "lightningStrike") {
        ctx.beginPath();
        ctx.moveTo(e.x, 80);
        ctx.lineTo(e.x + rand(-16, 16), e.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function drawClouds() {
  for (const cloud of clouds) {
    const alpha = clamp(cloud.life / 3.2, 0, 1);
    const r = cloud.r + Math.sin(cloud.pulse) * 6;
    const grad = ctx.createRadialGradient(cloud.x, cloud.y, 8, cloud.x, cloud.y, r);
    grad.addColorStop(0, `rgba(175, 255, 109, ${0.4 * alpha})`);
    grad.addColorStop(0.34, `rgba(96, 255, 113, ${0.25 * alpha})`);
    grad.addColorStop(0.72, `rgba(36, 146, 63, ${0.12 * alpha})`);
    grad.addColorStop(1, "rgba(96, 255, 113, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = alpha * 0.42;
    ctx.strokeStyle = "#b0ff6d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, r * 0.62, cloud.pulse * 0.5, cloud.pulse * 0.5 + Math.PI * 1.25);
    ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      const angle = cloud.pulse + i * 1.27;
      ctx.fillStyle = i % 2 ? "#58ff7b" : "#dcff8e";
      ctx.beginPath();
      ctx.arc(cloud.x + Math.cos(angle) * r * 0.34, cloud.y + Math.sin(angle * 1.6) * r * 0.2, 3 + i % 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawProjectiles() {
  for (const p of projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.shadowBlur = p.type === "mine" ? 26 : 18;
    ctx.shadowColor = p.color;
    if (p.type === "feather") {
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(-20, -8);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-20, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (p.type === "glitch" || p.type === "dataMeteor") {
      ctx.rotate(globalTime * 10);
      ctx.fillStyle = p.color;
      for (let i = 0; i < 5; i += 1) {
        ctx.globalAlpha = 0.75;
        ctx.fillRect(rand(-p.r, p.r), rand(-p.r, p.r), rand(6, 16), rand(4, 13));
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(-p.r, -p.r, p.r * 2, p.r * 2);
    } else if (p.type === "chakram") {
      ctx.rotate(globalTime * 14);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 0.55, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.type === "sleepWave") {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 6;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, p.r - i * 12, -0.9, 0.9);
        ctx.stroke();
      }
    } else if (p.type === "phantom") {
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 0.8, p.r * 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-4, -4, 3, 0, Math.PI * 2);
      ctx.arc(5, -4, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === "shrapnel" || p.type === "boulder") {
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.fillStyle = p.type === "boulder" ? "#231315" : p.color;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      starPath(0, 0, p.r + 8, p.r * 0.58, p.type === "boulder" ? 7 : 5);
      ctx.fill();
      ctx.stroke();
    } else if (p.type === "star") {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(-12, 0);
      ctx.stroke();
      ctx.restore();
      ctx.rotate(globalTime * 9);
      const starGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, p.r + 15);
      starGrad.addColorStop(0, "#ffffff");
      starGrad.addColorStop(0.32, p.color);
      starGrad.addColorStop(1, "rgba(255, 216, 77, 0)");
      ctx.fillStyle = starGrad;
      starPath(0, 0, p.r + 12, p.r * 0.5, 5);
      ctx.fill();
    } else if (p.type === "wave") {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, -0.9, 0.9);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-14, 0, p.r * 0.65, -0.9, 0.9);
      ctx.stroke();
    } else if (p.type === "lightning") {
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-32, 0);
      ctx.lineTo(-12, -10);
      ctx.lineTo(2, 8);
      ctx.lineTo(26, -2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (p.type === "mine") {
      const pulse = 1 + Math.sin((p.pulse || 0) * 2) * 0.12;
      ctx.scale(pulse, pulse);
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const mineGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, p.r + 18);
      mineGlow.addColorStop(0, rgba(p.color, 0.4));
      mineGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mineGlow;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#090d12";
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.armed > 0 ? "rgba(255,255,255,0.45)" : p.color;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 0.55, -0.4, Math.PI * 1.2);
      ctx.stroke();
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.save();
      ctx.rotate(Math.atan2(p.vy, p.vx));
      const tail = ctx.createLinearGradient(-46, 0, 4, 0);
      tail.addColorStop(0, "rgba(88, 255, 123, 0)");
      tail.addColorStop(1, "rgba(88, 255, 123, 0.5)");
      ctx.fillStyle = tail;
      ctx.beginPath();
      ctx.ellipse(-18, 0, 36, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const grad = ctx.createRadialGradient(-4, -4, 2, 0, 0, p.r + 8);
      grad.addColorStop(0, "#e1ffb2");
      grad.addColorStop(0.35, p.color);
      grad.addColorStop(1, "rgba(88, 255, 123, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#122519";
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(225, 255, 178, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-3, -4, p.r * 0.32, 0.1, Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawParticles() {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = clamp(p.life * 2.1, 0, 1);
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFighter(f) {
  if (!f || f.respawnTimer > 0) return;
  if (f.shadowHidden > 0) {
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = f.character.palette.dark;
    ctx.shadowBlur = 28;
    ctx.shadowColor = f.character.palette.trim;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y + f.h / 2 + 7, 64, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (f.invuln > 0 && Math.floor(globalTime * 18) % 2 === 0) return;

  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.phase > 0) ctx.globalAlpha = 0.45 + Math.sin(globalTime * 16) * 0.12;

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#010306";
  ctx.beginPath();
  ctx.ellipse(0, f.h / 2 + 8, 58, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const rim = ctx.createRadialGradient(0, -38, 14, 0, -28, 112);
  rim.addColorStop(0, rgba(f.character.palette.trim, f.ultimateFlash > 0 ? 0.35 : 0.18));
  rim.addColorStop(0.55, rgba(f.character.palette.trim, f.ultimateMeter >= 100 ? 0.16 : 0.07));
  rim.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.ellipse(0, -18, 72, 114, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (f.poison > 0) {
    ctx.save();
    ctx.globalAlpha = 0.18 + Math.sin(globalTime * 8) * 0.05;
    ctx.shadowBlur = 24;
    ctx.shadowColor = "#58ff7b";
    ctx.strokeStyle = "#58ff7b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -20, 52, 76, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (f.ultimateMeter >= 100) {
    ctx.save();
    ctx.globalAlpha = 0.32 + Math.sin(globalTime * 7) * 0.08;
    ctx.shadowBlur = 28;
    ctx.shadowColor = f.character.palette.trim;
    ctx.strokeStyle = f.character.palette.trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -34, 72, globalTime * 1.3, globalTime * 1.3 + Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();
  }

  if (f.forceField > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.34 + Math.sin(globalTime * 9) * 0.06;
    ctx.strokeStyle = f.character.palette.trim;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, -24, (f.fieldRadius || 155) + Math.sin(globalTime * 6) * 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -24, (f.fieldRadius || 155) * 0.74, Math.PI * 0.1, Math.PI * 1.28);
    ctx.stroke();
    ctx.restore();
  }

  if (f.overdrive > 0 || f.speedMode > 0 || f.mineMode > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = f.character.palette.trim;
    ctx.lineWidth = f.speedMode > 0 ? 8 : 5;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-52 - i * 12, -70 + i * 34);
      ctx.lineTo(-102 - i * 8, -44 + i * 28);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (f.flash > 0) {
    ctx.shadowBlur = 22;
    ctx.shadowColor = "#ffffff";
  } else {
    ctx.shadowBlur = 14;
    ctx.shadowColor = f.character.palette.glow;
  }

  ctx.rotate(clamp(f.vx / 6200, -0.08, 0.08));
  ctx.scale(f.facing, 1);
  drawCharacterSprite(f);

  if (f.attackTimer > 0) {
    ctx.globalAlpha = clamp(f.attackTimer * 5, 0, 0.55);
    ctx.strokeStyle = f.character.palette.trim;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(46, -10, 54, -0.75, 0.72);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function metalGradient(palette, x, y, w, h) {
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#7e9294");
  grad.addColorStop(0.08, palette.secondary);
  grad.addColorStop(0.46, palette.primary);
  grad.addColorStop(1, palette.dark);
  return grad;
}

function drawArmorCapsule(x, y, w, h, r, palette, trim = true) {
  ctx.save();
  ctx.fillStyle = metalGradient(palette, x, y, w, h);
  roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.72)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#ffffff";
  roundRect(x + Math.max(4, w * 0.12), y + 5, Math.max(3, w * 0.2), Math.max(8, h * 0.58), Math.min(8, r));
  ctx.fill();
  ctx.globalAlpha = 1;
  if (trim) {
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.18, y + h * 0.32);
    ctx.lineTo(x + w * 0.62, y + h * 0.32);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArmorPanel(points, fillStyle, strokeStyle, lineWidth = 2) {
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point[0], point[1]);
    else ctx.lineTo(point[0], point[1]);
  });
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawGlowPath(points, color, width = 4) {
  ctx.save();
  ctx.shadowBlur = 16;
  ctx.shadowColor = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point[0], point[1]);
    else ctx.lineTo(point[0], point[1]);
  });
  ctx.stroke();
  ctx.restore();
}

function drawCharacterSprite(f) {
  if (f.character.id === "vpeak") return drawVPeak(f);
  if (f.character.id === "astra") return drawAstra(f);
  if (f.character.id === "forge") return drawForge(f);
  if (f.character.id === "tide") return drawTide(f);
  if (f.character.id === "volt") return drawVolt(f);
  return drawVariantFighter(f);
}

function drawBodyBase(palette, options = {}) {
  const shoulder = options.shoulder || 1;
  const bulk = options.bulk || 1;

  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.shadowBlur = 30;
  ctx.shadowColor = palette.trim;
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.ellipse(0, 6, 58 * shoulder, 102, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawArmorCapsule(-23, 45, 18, 58, 8, palette, false);
  drawArmorCapsule(5, 45, 18, 58, 8, palette, false);
  drawArmorCapsule(-26, 92, 22, 12, 6, palette, false);
  drawArmorCapsule(4, 92, 22, 12, 6, palette, false);

  drawArmorCapsule(-59 * shoulder, -22, 28 * bulk, 34, 12, palette);
  drawArmorCapsule(31 * shoulder, -22, 28 * bulk, 34, 12, palette);
  drawArmorCapsule(-57 * shoulder, 4, 24 * bulk, 50, 11, palette);
  drawArmorCapsule(33 * shoulder, 4, 24 * bulk, 50, 11, palette);

  const torso = metalGradient(palette, -31 * shoulder, -30, 62 * shoulder, 88);
  drawArmorPanel(
    [
      [-30 * shoulder, -22],
      [-18 * shoulder, -34],
      [18 * shoulder, -34],
      [30 * shoulder, -22],
      [26 * shoulder, 42],
      [12 * shoulder, 58],
      [-12 * shoulder, 58],
      [-26 * shoulder, 42]
    ],
    torso,
    "rgba(0, 0, 0, 0.76)",
    3
  );

  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = "#ffffff";
  drawArmorPanel(
    [
      [-17 * shoulder, -25],
      [-5, -30],
      [-2, 1],
      [-18 * shoulder, 31]
    ],
    "rgba(255, 255, 255, 0.16)",
    "rgba(255, 255, 255, 0)"
  );
  ctx.restore();

  drawArmorPanel(
    [
      [-19, 13],
      [-4, 7],
      [-2, 22],
      [-15, 28]
    ],
    "rgba(0, 0, 0, 0.28)",
    "rgba(255, 255, 255, 0.1)",
    1.5
  );
  drawArmorPanel(
    [
      [19, 13],
      [4, 7],
      [2, 22],
      [15, 28]
    ],
    "rgba(0, 0, 0, 0.28)",
    "rgba(255, 255, 255, 0.1)",
    1.5
  );
  drawArmorPanel(
    [
      [-14, 33],
      [14, 33],
      [9, 48],
      [-9, 48]
    ],
    "rgba(0, 0, 0, 0.32)",
    "rgba(255, 255, 255, 0.1)",
    1.5
  );

  drawGlowPath([[-19, -18], [0, 8], [19, -18]], palette.trim, 4);
  drawGlowPath([[-45 * shoulder, 4], [-34 * shoulder, 4]], palette.trim, 3);
  drawGlowPath([[34 * shoulder, 4], [45 * shoulder, 4]], palette.trim, 3);
}

function drawVPeak(f) {
  const p = f.character.palette;
  drawBodyBase(p, { shoulder: 1.12 });

  ctx.save();
  ctx.shadowBlur = 24;
  ctx.shadowColor = p.glow;
  const hood = ctx.createLinearGradient(-50, -126, 48, -42);
  hood.addColorStop(0, "#2f3d3d");
  hood.addColorStop(0.28, "#142222");
  hood.addColorStop(0.68, "#091111");
  hood.addColorStop(1, "#030707");
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.moveTo(-52, -55);
  ctx.bezierCurveTo(-50, -98, -29, -126, 2, -129);
  ctx.bezierCurveTo(36, -126, 54, -96, 50, -55);
  ctx.bezierCurveTo(31, -76, 12, -87, -1, -87);
  ctx.bezierCurveTo(-18, -86, -36, -76, -52, -55);
  ctx.fill();
  ctx.strokeStyle = rgba(p.trim, 0.92);
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.globalAlpha = 0.34;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-35, -73);
  ctx.bezierCurveTo(-26, -109, -4, -120, 24, -111);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.save();
  ctx.shadowBlur = 12;
  ctx.shadowColor = p.glow;
  const shell = ctx.createLinearGradient(-31, -111, 44, -44);
  shell.addColorStop(0, "#b7c7c6");
  shell.addColorStop(0.12, "#627777");
  shell.addColorStop(0.48, "#26383a");
  shell.addColorStop(1, "#071011");
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.moveTo(-35, -70);
  ctx.bezierCurveTo(-35, -96, -15, -112, 8, -109);
  ctx.bezierCurveTo(33, -106, 47, -86, 40, -62);
  ctx.bezierCurveTo(32, -44, 12, -38, -9, -42);
  ctx.bezierCurveTo(-29, -46, -38, -56, -35, -70);
  ctx.fill();
  ctx.strokeStyle = "#010606";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const snout = ctx.createLinearGradient(-4, -78, 49, -55);
  snout.addColorStop(0, "#42585a");
  snout.addColorStop(0.55, "#182629");
  snout.addColorStop(1, "#071011");
  ctx.fillStyle = snout;
  ctx.beginPath();
  ctx.moveTo(-9, -73);
  ctx.lineTo(24, -79);
  ctx.quadraticCurveTo(46, -76, 50, -63);
  ctx.quadraticCurveTo(39, -55, 18, -53);
  ctx.quadraticCurveTo(3, -55, -9, -64);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.68)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const plates = [
    [[-20, -91], [-4, -106], [4, -83], [-6, -72]],
    [[5, -100], [25, -91], [18, -73], [3, -82]],
    [[-28, -68], [-5, -72], [-12, -52], [-30, -57]],
    [[2, -69], [30, -74], [31, -59], [10, -51]],
    [[-7, -83], [6, -82], [4, -68], [-5, -67]]
  ];
  for (const plate of plates) {
    drawArmorPanel(plate, "rgba(180, 210, 207, 0.2)", "rgba(0, 0, 0, 0.58)", 1.4);
  }

  for (let i = 0; i < 4; i += 1) {
    const y = -100 + i * 9;
    drawArmorPanel(
      [[-4, y], [7, y + 3], [3, y + 10], [-7, y + 6]],
      i % 2 ? "rgba(88, 255, 123, 0.24)" : "rgba(210, 232, 230, 0.16)",
      "rgba(0, 0, 0, 0.42)",
      1
    );
  }

  ctx.save();
  ctx.shadowBlur = 18;
  ctx.shadowColor = p.trim;
  const eyeGrad = ctx.createRadialGradient(0, -76, 2, 0, -76, 24);
  eyeGrad.addColorStop(0, "#ffffff");
  eyeGrad.addColorStop(0.28, p.accent);
  eyeGrad.addColorStop(1, p.trim);
  ctx.fillStyle = eyeGrad;
  ctx.beginPath();
  ctx.moveTo(-26, -79);
  ctx.quadraticCurveTo(-14, -88, -2, -79);
  ctx.quadraticCurveTo(-13, -70, -26, -79);
  ctx.moveTo(7, -80);
  ctx.quadraticCurveTo(22, -90, 37, -78);
  ctx.quadraticCurveTo(23, -70, 7, -80);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.shadowBlur = 9;
  ctx.shadowColor = "#111";
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.beginPath();
  ctx.moveTo(17, -66);
  ctx.lineTo(35, -65);
  ctx.lineTo(24, -58);
  ctx.lineTo(5, -60);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.trim;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.arc(31, -66, 2.4, 0, Math.PI * 2);
  ctx.arc(38, -63, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-27, -63);
  ctx.quadraticCurveTo(-8, -55, 16, -54);
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 4.5;
  ctx.shadowBlur = 15;
  ctx.shadowColor = p.trim;
  ctx.beginPath();
  ctx.moveTo(5, -47);
  ctx.lineTo(15, -22);
  ctx.stroke();
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-17, -47);
  ctx.lineTo(-26, -27);
  ctx.moveTo(25, -49);
  ctx.lineTo(31, -32);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "rgba(88, 255, 123, 0.18)";
  ctx.strokeStyle = rgba(p.trim, 0.75);
  ctx.lineWidth = 2;
  roundRect(-47, -29, 14, 42, 7);
  ctx.fill();
  ctx.stroke();
  roundRect(37, -30, 12, 38, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawAstra(f) {
  const p = f.character.palette;
  drawBodyBase(p, { shoulder: 0.94 });

  const helmet = ctx.createLinearGradient(-26, -101, 27, -49);
  helmet.addColorStop(0, "#a8b7ff");
  helmet.addColorStop(0.22, p.secondary);
  helmet.addColorStop(1, p.dark);
  ctx.fillStyle = p.dark;
  roundRect(-31, -101, 62, 56, 22);
  ctx.fill();
  ctx.fillStyle = helmet;
  roundRect(-24, -94, 48, 43, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -72, 29, 0.25, Math.PI * 1.18);
  ctx.stroke();

  ctx.save();
  ctx.shadowBlur = 16;
  ctx.shadowColor = p.trim;
  ctx.fillStyle = p.trim;
  starPath(0, -117, 16, 6, 5);
  ctx.fill();
  ctx.restore();

  const visor = ctx.createLinearGradient(-18, -78, 20, -70);
  visor.addColorStop(0, "#dffbff");
  visor.addColorStop(0.45, p.accent);
  visor.addColorStop(1, "#27366f");
  ctx.fillStyle = visor;
  ctx.beginPath();
  ctx.ellipse(-10, -74, 8, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(13, -74, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  drawGlowPath([[-21, -62], [0, -55], [21, -62]], p.accent, 2);
}

function drawForge(f) {
  const p = f.character.palette;
  drawBodyBase(p, { shoulder: 1.25 });

  const helm = ctx.createLinearGradient(-34, -104, 34, -48);
  helm.addColorStop(0, "#6a4a4a");
  helm.addColorStop(0.38, p.primary);
  helm.addColorStop(1, p.dark);
  ctx.fillStyle = p.dark;
  roundRect(-34, -100, 68, 55, 16);
  ctx.fill();
  ctx.fillStyle = helm;
  roundRect(-26, -91, 52, 41, 13);
  ctx.fill();
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-25, -108);
  ctx.lineTo(-8, -89);
  ctx.moveTo(25, -108);
  ctx.lineTo(8, -89);
  ctx.stroke();

  ctx.save();
  ctx.shadowBlur = 18;
  ctx.shadowColor = p.secondary;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(-12, -72, 5, 0, Math.PI * 2);
  ctx.arc(13, -72, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = p.secondary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -58);
  ctx.quadraticCurveTo(0, -49, 18, -58);
  ctx.stroke();
  drawGlowPath([[-5, -18], [0, 4], [6, -18]], p.trim, 3);

  ctx.fillStyle = p.trim;
  roundRect(32, 24, 30, 22, 8);
  ctx.fill();
}

function drawTide(f) {
  const p = f.character.palette;
  drawBodyBase(p, { shoulder: 1.03 });

  const shell = ctx.createLinearGradient(-34, -112, 34, -48);
  shell.addColorStop(0, "#b5fff5");
  shell.addColorStop(0.25, p.secondary);
  shell.addColorStop(1, p.dark);
  ctx.fillStyle = p.dark;
  ctx.beginPath();
  ctx.moveTo(-37, -52);
  ctx.quadraticCurveTo(-27, -106, 0, -116);
  ctx.quadraticCurveTo(37, -104, 37, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shell;
  roundRect(-27, -96, 54, 45, 19);
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
  ctx.lineWidth = 2;
  for (let i = -16; i <= 16; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, -98);
    ctx.lineTo(i * 0.35, -54);
    ctx.stroke();
  }
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -66);
  ctx.quadraticCurveTo(0, -78, 23, -66);
  ctx.stroke();
  ctx.save();
  ctx.shadowBlur = 14;
  ctx.shadowColor = p.accent;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(-10, -75, 5, 0, Math.PI * 2);
  ctx.arc(12, -75, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawGlowPath([[-21, -44], [-9, -31], [0, -41], [10, -31], [22, -44]], p.trim, 2.5);
}

function drawVolt(f) {
  const p = f.character.palette;
  drawBodyBase(p, { shoulder: 0.9 });

  const helm = ctx.createLinearGradient(-27, -101, 27, -47);
  helm.addColorStop(0, "#605f86");
  helm.addColorStop(0.4, p.primary);
  helm.addColorStop(1, p.dark);
  ctx.fillStyle = p.dark;
  roundRect(-29, -100, 58, 54, 18);
  ctx.fill();
  ctx.fillStyle = helm;
  roundRect(-22, -91, 44, 39, 15);
  ctx.fill();
  ctx.save();
  ctx.shadowBlur = 16;
  ctx.shadowColor = p.secondary;
  ctx.fillStyle = p.secondary;
  ctx.beginPath();
  ctx.moveTo(8, -120);
  ctx.lineTo(-8, -84);
  ctx.lineTo(6, -86);
  ctx.lineTo(-8, -50);
  ctx.lineTo(22, -92);
  ctx.lineTo(8, -90);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -67);
  ctx.lineTo(22, -67);
  ctx.stroke();
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.ellipse(-10, -73, 6, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(12, -73, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  drawGlowPath([[-17, -49], [-5, -37], [6, -50], [19, -38]], p.secondary, 2.5);
}

function drawVariantFighter(f) {
  const p = f.character.palette;
  const weight = f.character.stats.weight;
  const shoulder = clamp(0.88 + weight * 0.18, 0.95, 1.24);
  const bulk = clamp(0.92 + weight * 0.16, 0.94, 1.18);
  const variant = f.character.variant || "visor";
  drawBodyBase(p, { shoulder, bulk });

  const helm = ctx.createLinearGradient(-34, -108, 34, -46);
  helm.addColorStop(0, p.accent);
  helm.addColorStop(0.18, p.secondary);
  helm.addColorStop(0.68, p.primary);
  helm.addColorStop(1, p.dark);
  ctx.fillStyle = p.dark;
  roundRect(-34, -101, 68, 56, variant === "block" ? 10 : 19);
  ctx.fill();
  ctx.fillStyle = helm;
  roundRect(-27, -94, 54, 44, variant === "block" ? 8 : 16);
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.65)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.shadowBlur = 16;
  ctx.shadowColor = p.trim;
  ctx.fillStyle = p.trim;
  if (variant === "horn") {
    ctx.beginPath();
    ctx.moveTo(-25, -108);
    ctx.lineTo(-6, -88);
    ctx.lineTo(-15, -87);
    ctx.closePath();
    ctx.moveTo(25, -108);
    ctx.lineTo(6, -88);
    ctx.lineTo(15, -87);
    ctx.closePath();
    ctx.fill();
  } else if (variant === "crest") {
    ctx.beginPath();
    ctx.moveTo(0, -124);
    ctx.quadraticCurveTo(24, -104, 18, -83);
    ctx.quadraticCurveTo(0, -99, -18, -83);
    ctx.quadraticCurveTo(-24, -104, 0, -124);
    ctx.fill();
  } else if (variant === "halo") {
    ctx.strokeStyle = p.trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -107, 24, Math.PI * 0.05, Math.PI * 1.9);
    ctx.stroke();
    starPath(0, -125, 11, 4, 5);
    ctx.fill();
  } else if (variant === "wing") {
    drawArmorPanel([[-32, -86], [-64, -74], [-34, -63]], rgba(p.trim, 0.55), "rgba(0,0,0,0.35)", 2);
    drawArmorPanel([[32, -86], [64, -74], [34, -63]], rgba(p.trim, 0.55), "rgba(0,0,0,0.35)", 2);
  } else if (variant === "fin") {
    drawArmorPanel([[0, -124], [15, -92], [0, -82], [-15, -92]], p.trim, "rgba(0,0,0,0.45)", 2);
  } else if (variant === "crown") {
    drawArmorPanel([[-30, -98], [-18, -124], [-6, -100], [0, -130], [8, -100], [20, -124], [32, -98]], p.trim, "rgba(0,0,0,0.55)", 2);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(0, -116, 4, 0, Math.PI * 2);
    ctx.arc(-20, -110, 3, 0, Math.PI * 2);
    ctx.arc(20, -110, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = p.trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, -69);
    ctx.lineTo(24, -69);
    ctx.stroke();
  }
  ctx.restore();

  const visorGrad = ctx.createLinearGradient(-22, -78, 22, -72);
  visorGrad.addColorStop(0, "#ffffff");
  visorGrad.addColorStop(0.35, p.accent);
  visorGrad.addColorStop(1, p.trim);
  ctx.save();
  ctx.shadowBlur = 12;
  ctx.shadowColor = p.trim;
  ctx.fillStyle = visorGrad;
  if (variant === "block") {
    roundRect(-18, -78, 36, 10, 4);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(-11, -75, 7, 4, -0.1, 0, Math.PI * 2);
    ctx.ellipse(12, -75, 7, 4, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 3;
  if (variant === "visor" || variant === "block") {
    drawGlowPath([[-21, -58], [0, -51], [21, -58]], p.trim, 2.5);
  } else {
    drawGlowPath([[-14, -47], [-2, -34], [12, -48]], p.trim, 2.5);
  }

  drawSignatureDetails(f.character);
}

function drawSignatureDetails(character) {
  const p = character.palette;
  const id = character.id;

  ctx.save();
  ctx.shadowBlur = 14;
  ctx.shadowColor = p.trim;
  ctx.strokeStyle = p.trim;
  ctx.fillStyle = p.trim;
  ctx.lineWidth = 3;

  if (id === "ember") {
    ctx.strokeStyle = p.trim;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(48, 42);
    ctx.lineTo(78, -52);
    ctx.stroke();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, -70);
    ctx.lineTo(21, -58);
    ctx.moveTo(-20, -60);
    ctx.lineTo(-35, -72);
    ctx.stroke();
  } else if (id === "frost") {
    for (let i = 0; i < 5; i += 1) {
      const x = -32 + i * 16;
      drawArmorPanel([[x, -107], [x + 8, -130], [x + 16, -107]], rgba(p.trim, 0.45), "rgba(255,255,255,0.25)", 1.5);
    }
    drawArmorPanel([[-61, 4], [-42, -25], [-25, 4], [-42, 35]], rgba(p.accent, 0.38), p.trim, 2);
  } else if (id === "shade") {
    ctx.fillStyle = "rgba(5, 5, 11, 0.62)";
    ctx.beginPath();
    ctx.moveTo(-46, -92);
    ctx.quadraticCurveTo(-82, -42, -50, 48);
    ctx.quadraticCurveTo(-30, 19, -31, -70);
    ctx.closePath();
    ctx.fill();
    drawGlowPath([[-34, -83], [-52, -44], [-42, 18]], p.trim, 2);
  } else if (id === "lotus") {
    for (let i = 0; i < 6; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      ctx.save();
      ctx.translate(Math.cos(angle) * 24, -108 + Math.sin(angle) * 10);
      ctx.rotate(angle);
      ctx.fillStyle = rgba(p.secondary, 0.72);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (id === "iron") {
    drawArmorPanel([[-69, 18], [-48, 2], [-33, 34], [-56, 53]], p.secondary, "rgba(0,0,0,0.55)", 2.5);
    drawArmorPanel([[69, 18], [48, 2], [33, 34], [56, 53]], p.secondary, "rgba(0,0,0,0.55)", 2.5);
    ctx.fillStyle = p.trim;
    ctx.fillRect(-9, -111, 18, 8);
  } else if (id === "prism") {
    const shards = [[-48, -28], [48, -26], [-34, 38], [36, 36], [0, -126]];
    for (const [x, y] of shards) {
      drawArmorPanel([[x, y - 18], [x + 10, y], [x, y + 18], [x - 10, y]], rgba(p.accent, 0.5), p.trim, 1.5);
    }
  } else if (id === "echo") {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-44, -66, 20 + i * 13, -0.6, 0.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(44, -66, 20 + i * 13, Math.PI - 0.72, Math.PI + 0.6);
      ctx.stroke();
    }
  } else if (id === "lunar") {
    ctx.fillStyle = p.trim;
    ctx.beginPath();
    ctx.arc(0, -126, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.dark;
    ctx.beginPath();
    ctx.arc(8, -130, 19, 0, Math.PI * 2);
    ctx.fill();
    drawGlowPath([[-37, 21], [-17, 9], [2, 20], [23, 9], [42, 21]], p.accent, 2);
  } else if (id === "blade") {
    drawArmorPanel([[-37, -98], [-79, -76], [-41, -63]], rgba(p.trim, 0.62), "rgba(0,0,0,0.38)", 2);
    drawArmorPanel([[37, -98], [79, -76], [41, -63]], rgba(p.trim, 0.62), "rgba(0,0,0,0.38)", 2);
    ctx.strokeStyle = p.secondary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-75, -75);
    ctx.lineTo(-41, -72);
    ctx.moveTo(75, -75);
    ctx.lineTo(41, -72);
    ctx.stroke();
  } else if (id === "quake") {
    drawArmorPanel([[47, 18], [79, 4], [94, 32], [59, 52]], p.secondary, "rgba(0,0,0,0.6)", 3);
    ctx.strokeStyle = p.trim;
    ctx.beginPath();
    ctx.moveTo(42, -11);
    ctx.lineTo(78, 12);
    ctx.stroke();
  } else if (id === "nova") {
    for (let i = 0; i < 10; i += 1) {
      const angle = i * Math.PI * 0.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 23, -106 + Math.sin(angle) * 23);
      ctx.lineTo(Math.cos(angle) * 37, -106 + Math.sin(angle) * 37);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -106, 18, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === "glitch") {
    ctx.shadowBlur = 0;
    const blocks = [[-48, -92, 12], [37, -109, 9], [46, -50, 14], [-56, -35, 10], [19, 32, 8], [-25, 45, 7]];
    for (const [x, y, size] of blocks) {
      ctx.fillStyle = Math.random() > 0.5 ? p.trim : p.secondary;
      ctx.fillRect(x, y, size, size);
    }
  } else if (id === "aurora") {
    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-58, -22);
    ctx.bezierCurveTo(-18, -94, 20, -12, 59, -78);
    ctx.stroke();
    ctx.strokeStyle = p.trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-60, 8);
    ctx.bezierCurveTo(-20, -48, 18, 24, 60, -36);
    ctx.stroke();
  } else if (id === "reef") {
    ctx.strokeStyle = p.secondary;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-38, -87);
    ctx.lineTo(-58, -116);
    ctx.moveTo(-51, -105);
    ctx.lineTo(-66, -96);
    ctx.moveTo(38, -87);
    ctx.lineTo(58, -116);
    ctx.moveTo(51, -105);
    ctx.lineTo(66, -96);
    ctx.stroke();
  } else if (id === "onyx") {
    drawArmorPanel([[-32, -98], [-20, -124], [-8, -99], [0, -129], [10, -99], [22, -124], [34, -98]], p.trim, "rgba(0,0,0,0.55)", 2);
    ctx.fillStyle = p.dark;
    roundRect(-21, -100, 42, 10, 4);
    ctx.fill();
  } else if (id === "pulse") {
    drawArmorPanel([[0, -128], [19, -91], [0, -77], [-19, -91]], rgba(p.trim, 0.72), "rgba(0,0,0,0.42)", 2);
    ctx.strokeStyle = p.secondary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-54, 34);
    ctx.lineTo(-76, 52);
    ctx.moveTo(54, 34);
    ctx.lineTo(76, 52);
    ctx.stroke();
  } else if (id === "spectra") {
    ctx.globalAlpha = 0.44;
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.moveTo(-42, -96);
    ctx.bezierCurveTo(-67, -32, -36, 26, -55, 66);
    ctx.bezierCurveTo(-12, 47, -13, -54, -8, -90);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(42, -96);
    ctx.bezierCurveTo(67, -32, 36, 26, 55, 66);
    ctx.bezierCurveTo(12, 47, 13, -54, 8, -90);
    ctx.closePath();
    ctx.fill();
  } else if (id === "cipher") {
    ctx.strokeStyle = p.trim;
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 11, -114);
      ctx.lineTo(i * 11, -88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(i * 11, -84, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGlowPath([[-38, 31], [-14, 18], [13, 33], [38, 17]], p.trim, 2);
  } else if (id === "magma") {
    ctx.strokeStyle = p.trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-25, -88);
    ctx.lineTo(-12, -76);
    ctx.lineTo(-24, -62);
    ctx.moveTo(25, -88);
    ctx.lineTo(12, -76);
    ctx.lineTo(24, -62);
    ctx.stroke();
    ctx.fillStyle = p.secondary;
    ctx.beginPath();
    ctx.ellipse(0, 43, 25, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === "zephyr") {
    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.translate(-50 - i * 5, -42 + i * 20);
      ctx.rotate(-0.6);
      ctx.fillStyle = rgba(p.accent, 0.48);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(50 + i * 5, -42 + i * 20);
      ctx.rotate(0.6);
      ctx.fillStyle = rgba(p.accent, 0.48);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawHud() {
  drawPlayerPanel(28, 24, player, gameMode === "local" ? "P1" : "YOU");
  if (gameMode === "story") {
    drawConquestPanel(WIDTH - 418, 24);
  } else {
    drawPlayerPanel(WIDTH - 418, 24, rival, gameMode === "local" ? "P2" : "RIVAL");
  }

  ctx.save();
  ctx.textAlign = "center";
  ctx.shadowBlur = 18;
  ctx.shadowColor = rgba(currentArena().second, 0.5);
  ctx.fillStyle = "rgba(5, 8, 13, 0.78)";
  roundRect(WIDTH / 2 - 92, 22, 184, 48, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = rgba(currentArena().second, 0.45);
  ctx.stroke();
  ctx.fillStyle = "#f6fbff";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText(formatTime(roundTime), WIDTH / 2, 54);
  ctx.restore();
}

function drawConquestPanel(x, y) {
  const p = conquest.palette;
  const remaining = activeRivals().length;
  ctx.save();
  ctx.shadowBlur = 22;
  ctx.shadowColor = rgba(p.trim, 0.35);
  const panelGrad = ctx.createLinearGradient(x, y, x + 390, y + 86);
  panelGrad.addColorStop(0, "rgba(11, 5, 13, 0.94)");
  panelGrad.addColorStop(0.58, "rgba(35, 12, 31, 0.78)");
  panelGrad.addColorStop(1, rgba(p.trim, 0.2));
  ctx.fillStyle = panelGrad;
  roundRect(x, y, 390, 86, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = p.primary;
  roundRect(x + 12, y + 13, 58, 58, 8);
  ctx.fill();
  ctx.save();
  ctx.translate(x + 41, y + 67);
  ctx.scale(0.34, 0.34);
  drawCharacterSprite({ character: conquest, poison: 0, attackTimer: 0, invuln: 0, respawnTimer: 0, h: 112 });
  ctx.restore();
  ctx.fillStyle = "#a8b9c9";
  ctx.font = "800 12px system-ui, sans-serif";
  ctx.fillText("BOSS", x + 86, y + 24);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText("CONQUEST", x + 86, y + 50);
  ctx.fillStyle = p.trim;
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`${remaining}/3`, x + 364, y + 50);
  ctx.textAlign = "left";
  ctx.fillStyle = "#a8b9c9";
  ctx.font = "800 10px system-ui, sans-serif";
  ctx.fillText("ONE-LIFE FIGHTERS LEFT", x + 168, y + 70);
  ctx.restore();
}

function drawPlayerPanel(x, y, f, tag) {
  const p = f.character.palette;
  ctx.save();
  ctx.shadowBlur = 20;
  ctx.shadowColor = rgba(p.trim, 0.28);
  const panelGrad = ctx.createLinearGradient(x, y, x + 390, y + 86);
  panelGrad.addColorStop(0, "rgba(8, 12, 18, 0.9)");
  panelGrad.addColorStop(0.55, "rgba(14, 20, 29, 0.72)");
  panelGrad.addColorStop(1, rgba(p.trim, 0.13));
  ctx.fillStyle = panelGrad;
  roundRect(x, y, 390, 86, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = p.primary;
  roundRect(x + 12, y + 13, 58, 58, 8);
  ctx.fill();
  ctx.save();
  ctx.translate(x + 41, y + 67);
  ctx.scale(0.34, 0.34);
  drawCharacterSprite(f);
  ctx.restore();

  ctx.fillStyle = "#a8b9c9";
  ctx.font = "800 12px system-ui, sans-serif";
  ctx.fillText(tag, x + 86, y + 24);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText(f.character.name, x + 86, y + 50);

  ctx.textAlign = "right";
  ctx.fillStyle = f.poison > 0 ? "#69ff74" : "#ffffff";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText(`${Math.floor(f.damage)}%`, x + 366, y + 51);

  ctx.textAlign = "left";
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < f.stocks ? p.trim : "rgba(255, 255, 255, 0.16)";
    ctx.beginPath();
    ctx.arc(x + 86 + i * 24, y + 68, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  roundRect(x + 168, y + 62, 190, 10, 5);
  ctx.fill();
  ctx.fillStyle = f.ultimateMeter >= 100 ? p.trim : "rgba(255, 255, 255, 0.55)";
  roundRect(x + 168, y + 62, 190 * (f.ultimateMeter / 100), 10, 5);
  ctx.fill();
  ctx.fillStyle = "#a8b9c9";
  ctx.font = "800 10px system-ui, sans-serif";
  ctx.fillText("ULT", x + 136, y + 71);
  ctx.restore();
}

function drawPause() {
  ctx.save();
  ctx.fillStyle = "rgba(3, 8, 12, 0.58)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 68px system-ui, sans-serif";
  ctx.fillText("PAUSED", WIDTH / 2, HEIGHT / 2);
  ctx.restore();
}

function drawStoryIntro() {
  const line = storyLines[storyLine] || storyLines[storyLines.length - 1];
  const speakerColor = line.speaker === "Conquest" ? conquest.palette.trim : fighters[selectedIndex].palette.trim;
  buttons = [{ x: WIDTH / 2 - 98, y: 586, w: 196, h: 54, label: "CONTINUE", action: "storyNext" }];

  ctx.save();
  ctx.textAlign = "center";
  ctx.globalCompositeOperation = "screen";
  const glow = ctx.createRadialGradient(WIDTH / 2, 250, 30, WIDTH / 2, 280, 430);
  glow.addColorStop(0, rgba(conquest.palette.trim, 0.22));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();

  ctx.save();
  ctx.translate(338, 424);
  ctx.scale(1.25, 1.25);
  drawCharacterSprite({ character: fighters[selectedIndex], poison: 0, attackTimer: 0, invuln: 0, respawnTimer: 0, h: 112 });
  ctx.restore();

  ctx.save();
  ctx.translate(930, 420);
  ctx.scale(-1.45, 1.45);
  drawCharacterSprite({ character: conquest, poison: 0, attackTimer: 0, invuln: 0, respawnTimer: 0, h: 112 });
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "rgba(5, 8, 13, 0.86)";
  roundRect(166, 482, 948, 88, 8);
  ctx.fill();
  ctx.strokeStyle = speakerColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = speakerColor;
  ctx.font = "900 18px system-ui, sans-serif";
  ctx.fillText(line.speaker.toUpperCase(), 194, 514);
  ctx.fillStyle = "#f6fbff";
  ctx.font = "800 24px system-ui, sans-serif";
  wrapText(line.text, 194, 546, 870, 28);

  const button = buttons[0];
  const hover = pointInRect(mouse.x, mouse.y, button);
  ctx.fillStyle = hover ? speakerColor : "rgba(7, 12, 19, 0.86)";
  roundRect(button.x, button.y, button.w, button.h, 8);
  ctx.fill();
  ctx.strokeStyle = speakerColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = hover ? "#08090d" : "#ffffff";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.fillText(button.label, button.x + button.w / 2, button.y + 34);
  ctx.restore();
}

function drawOver() {
  ctx.save();
  ctx.fillStyle = "rgba(3, 8, 12, 0.62)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = winner.character.palette.trim;
  ctx.shadowBlur = 22;
  ctx.shadowColor = winner.character.palette.trim;
  ctx.font = "900 72px system-ui, sans-serif";
  ctx.fillText(`${winner.character.name} WINS`, WIDTH / 2, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f6fbff";
  ctx.font = "700 24px system-ui, sans-serif";
  ctx.fillText(storyResult || (winner === player ? "Clean victory." : "The rival takes the round."), WIDTH / 2, 294);

  buttons = [
    { x: WIDTH / 2 - 190, y: 350, w: 170, h: 58, label: "REMATCH", action: "again" },
    { x: WIDTH / 2 + 20, y: 350, w: 170, h: 58, label: "SELECT", action: "select" }
  ];
  for (const button of buttons) {
    const hover = pointInRect(mouse.x, mouse.y, button);
    ctx.fillStyle = hover ? "rgba(98, 255, 132, 0.28)" : "rgba(7, 12, 19, 0.78)";
    roundRect(button.x, button.y, button.w, button.h, 8);
    ctx.fill();
    ctx.strokeStyle = hover ? "#62ff84" : "rgba(146, 241, 255, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(button.label, button.x + button.w / 2, button.y + 37);
  }
  ctx.restore();
}

function drawSelect() {
  cards = [];
  buttons = [];

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const heroGlow = ctx.createRadialGradient(WIDTH / 2, 265, 30, WIDTH / 2, 330, 420);
  heroGlow.addColorStop(0, rgba(fighters[selectedIndex].palette.trim, 0.2));
  heroGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = heroGlow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();

  drawParticles();
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 78px system-ui, sans-serif";
  ctx.shadowBlur = 24;
  ctx.shadowColor = fighters[selectedIndex].palette.glow;
  ctx.fillText("VENOM ARENA", WIDTH / 2, 96);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.32;
  ctx.strokeStyle = fighters[selectedIndex].palette.trim;
  ctx.lineWidth = 2;
  ctx.strokeText("VENOM ARENA", WIDTH / 2, 96);
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#b8cbda";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText("Choose your fighter, arena, and mode", WIDTH / 2, 130);
  ctx.restore();

  const selected = fighters[selectedIndex];
  ctx.save();
  ctx.translate(WIDTH / 2, 382);
  ctx.scale(1.86, 1.86);
  const fake = { character: selected, poison: selected.id === "vpeak" ? 1 : 0, attackTimer: 0, invuln: 0, respawnTimer: 0, h: 112 };
  drawCharacterSprite(fake);
  ctx.restore();

  const panelX = 104;
  const panelY = 160;
  ctx.save();
  ctx.fillStyle = "rgba(6, 11, 18, 0.76)";
  roundRect(panelX, panelY, 326, 356, 8);
  ctx.fill();
  ctx.strokeStyle = selected.palette.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = selected.palette.trim;
  ctx.font = "900 44px system-ui, sans-serif";
  ctx.fillText(selected.name, panelX + 26, panelY + 62);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 20px system-ui, sans-serif";
  ctx.fillText(selected.title, panelX + 28, panelY + 94);
  ctx.fillStyle = "#b8cbda";
  ctx.font = "600 17px system-ui, sans-serif";
  wrapText(selected.bio, panelX + 28, panelY + 133, 270, 27);
  ctx.fillStyle = selected.palette.trim;
  ctx.font = "900 12px system-ui, sans-serif";
  ctx.fillText("SIGNATURE", panelX + 30, panelY + 178);
  ctx.fillText("ULTIMATE", panelX + 30, panelY + 198);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.fillText(selected.signature.name, panelX + 118, panelY + 178);
  ctx.fillText(selected.ultimateMove.name, panelX + 118, panelY + 198);
  drawStat(panelX + 30, panelY + 212, "SPD", selected.stats.speed / 620, selected.palette.trim);
  drawStat(panelX + 30, panelY + 236, "AIR", selected.stats.jump / 965, selected.palette.trim);
  drawStat(panelX + 30, panelY + 260, "POW", selected.stats.power / 1.3, selected.palette.trim);
  drawStat(panelX + 30, panelY + 284, "RNG", selected.stats.range / 1.24, selected.palette.trim);
  drawStat(panelX + 30, panelY + 308, "DEF", selected.stats.defense / 1.36, selected.palette.trim);
  drawStat(panelX + 30, panelY + 332, "CTL", selected.stats.control / 1.36, selected.palette.trim);
  drawStat(panelX + 30, panelY + 356, "ULT", selected.stats.meter / 1.24, selected.palette.trim);
  ctx.restore();

  const modeLabel = gameMode === "bot" ? "BOT" : gameMode === "local" ? "2 PLAYERS" : "STORY";
  const optionButtons = [
    { x: WIDTH - 370, y: 180, w: 260, h: 46, label: `MODE: ${modeLabel}`, action: "mode" },
    { x: WIDTH - 370, y: 240, w: 260, h: 46, label: gameMode === "story" ? "BOSS: CONQUEST" : `BOT: ${difficulties[difficultyIndex].name}`, action: "difficulty" },
    { x: WIDTH - 370, y: 300, w: 260, h: 46, label: gameMode === "story" ? "ARENA: CONQUEST GATE" : `ARENA: ${arenas[arenaIndex].name}`, action: "arena" }
  ];
  for (const option of optionButtons) {
    buttons.push(option);
    const optionHover = pointInRect(mouse.x, mouse.y, option);
    ctx.save();
    ctx.fillStyle = optionHover ? rgba(selected.palette.trim, 0.22) : "rgba(7, 12, 19, 0.76)";
    roundRect(option.x, option.y, option.w, option.h, 8);
    ctx.fill();
    ctx.strokeStyle = optionHover ? selected.palette.trim : "rgba(146, 241, 255, 0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.fillText(option.label, option.x + option.w / 2, option.y + 29);
    ctx.restore();
  }

  const startButton = { x: WIDTH - 310, y: 430, w: 196, h: 62, label: gameMode === "story" ? "STORY" : "START", action: "start" };
  buttons.push(startButton);
  ctx.save();
  const hover = pointInRect(mouse.x, mouse.y, startButton);
  ctx.fillStyle = hover ? selected.palette.trim : "rgba(7, 12, 19, 0.78)";
  roundRect(startButton.x, startButton.y, startButton.w, startButton.h, 8);
  ctx.fill();
  ctx.strokeStyle = selected.palette.trim;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = hover ? "#061016" : "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "900 27px system-ui, sans-serif";
  ctx.fillText(startButton.label, startButton.x + startButton.w / 2, startButton.y + 40);
  ctx.restore();

  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#b8cbda";
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.fillText(`${selectedIndex + 1} / ${fighters.length} FIGHTERS`, WIDTH / 2, 526);
  ctx.restore();

  const navButtons = [
    { x: 80, y: 570, w: 58, h: 58, label: "<", action: "prev" },
    { x: WIDTH - 138, y: 570, w: 58, h: 58, label: ">", action: "next" }
  ];
  for (const nav of navButtons) {
    buttons.push(nav);
    const hoverNav = pointInRect(mouse.x, mouse.y, nav);
    ctx.save();
    ctx.fillStyle = hoverNav ? rgba(selected.palette.trim, 0.24) : "rgba(7, 12, 19, 0.78)";
    roundRect(nav.x, nav.y, nav.w, nav.h, 8);
    ctx.fill();
    ctx.strokeStyle = hoverNav ? selected.palette.trim : "rgba(146, 241, 255, 0.42)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText(nav.label, nav.x + nav.w / 2, nav.y + 38);
    ctx.restore();
  }

  const cardW = 180;
  const gap = 18;
  const visibleCount = 5;
  const startX = WIDTH / 2 - (visibleCount * cardW + (visibleCount - 1) * gap) / 2;
  const y = 542;
  for (let slot = 0; slot < visibleCount; slot += 1) {
    const i = (selectedIndex - 2 + slot + fighters.length) % fighters.length;
    const x = startX + slot * (cardW + gap);
    const card = { x, y, w: cardW, h: 110, index: i };
    cards.push(card);
    drawCharacterCard(card, fighters[i], i === selectedIndex);
  }
}

function drawCharacterCard(card, character, selected) {
  ctx.save();
  const hover = pointInRect(mouse.x, mouse.y, card);
  ctx.fillStyle = selected ? "rgba(98, 255, 132, 0.22)" : hover ? "rgba(146, 241, 255, 0.16)" : "rgba(7, 12, 19, 0.74)";
  roundRect(card.x, card.y, card.w, card.h, 8);
  ctx.fill();
  ctx.strokeStyle = selected ? character.palette.trim : "rgba(146, 241, 255, 0.32)";
  ctx.lineWidth = selected ? 4 : 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(card.x + 45, card.y + 84);
  ctx.scale(0.42, 0.42);
  const fake = { character, poison: 0, attackTimer: 0, invuln: 0, respawnTimer: 0, h: 112 };
  drawCharacterSprite(fake);
  ctx.restore();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 18px system-ui, sans-serif";
  ctx.fillText(character.name, card.x + 78, card.y + 38);
  ctx.fillStyle = "#a8b9c9";
  ctx.font = "700 12px system-ui, sans-serif";
  ctx.fillText(character.title.toUpperCase(), card.x + 78, card.y + 61);
  ctx.restore();
}

function drawStat(x, y, label, value, color) {
  ctx.fillStyle = "#a8b9c9";
  ctx.font = "900 13px system-ui, sans-serif";
  ctx.fillText(label, x, y);
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  roundRect(x + 48, y - 12, 190, 12, 6);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(x + 48, y - 12, 190 * clamp(value, 0, 1), 12, 6);
  ctx.fill();
}

function rectCircleHit(rect, fighter) {
  const closestX = clamp(fighter.x, rect.x - rect.w / 2, rect.x + rect.w / 2);
  const closestY = clamp(fighter.y, rect.y - rect.h / 2, rect.y + rect.h / 2);
  const dx = fighter.x - closestX;
  const dy = fighter.y - closestY;
  return dx * dx + dy * dy < 46 * 46;
}

function circleFighterHit(circle, fighter) {
  const dx = circle.x - fighter.x;
  const dy = circle.y - (fighter.y - 20);
  return dx * dx + dy * dy < (circle.r + 42) * (circle.r + 42);
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${secs}`;
}

function roundRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function starPath(x, y, outer, inner, points) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

function gameLoop(time) {
  const dt = Math.min(0.033, (time - lastTime) / 1000 || 0);
  lastTime = time;
  update(dt);
  draw();
  justPressed.clear();
  mouse.clicked = false;
  requestAnimationFrame(gameLoop);
}

pickRival();
for (let i = 0; i < 36; i += 1) {
  particles.push({
    x: rand(0, WIDTH),
    y: rand(0, HEIGHT * 0.65),
    vx: rand(-16, 16),
    vy: rand(-8, 14),
    size: rand(1, 4),
    life: rand(1, 4),
    gravity: 0,
    color: i % 2 ? "rgba(101, 228, 255, 0.8)" : "rgba(88, 255, 123, 0.8)"
  });
}
requestAnimationFrame(gameLoop);
