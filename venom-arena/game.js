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
  }
];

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
let projectiles = [];
let clouds = [];
let particles = [];
let cards = [];
let buttons = [];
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
  const arena = arenas[arenaIndex];
  const notes = arena.notes;
  const note = notes[musicStep % notes.length];
  const accent = musicStep % 4 === 0;
  playTone(note * 0.5, 0.22, "sine", accent ? 0.045 : 0.025);
  playTone(note * (musicStep % 3 === 0 ? 2 : 1.5), 0.08, arena.mood === "warm" ? "sawtooth" : "triangle", 0.018, 0.03);
  musicTimer = arena.mood === "storm" ? 0.24 : 0.29;
  musicStep += 1;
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
  projectiles = [];
  clouds = [];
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

function restartRound() {
  const current = selectedIndex;
  selectedIndex = current;
  startMatch();
}

function backToSelect() {
  gameState = "select";
  winner = null;
  projectiles = [];
  clouds = [];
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

  if (gameState === "over") {
    updateParticles(dt);
    if (keyWasPressed(["Enter", "Space"])) {
      startMatch();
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
  const pInput = inputFromKeys(gameMode === "local" ? p1Keys : soloKeys);
  const rInput = gameMode === "local" ? inputFromKeys(p2Keys) : aiInput(rival, player, dt);

  updateFighter(player, pInput, rival, dt);
  updateFighter(rival, rInput, player, dt);
  resolveMelee(player, rival);
  resolveMelee(rival, player);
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
    startMatch();
  }
  if (keyWasPressed(["KeyM"])) {
    gameMode = gameMode === "bot" ? "local" : "bot";
  }
  if (keyWasPressed(["KeyB"])) {
    difficultyIndex = (difficultyIndex + 1) % difficulties.length;
  }
  if (keyWasPressed(["KeyN"])) {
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
      startMatch();
    }
    if (button && button.action === "mode") {
      gameMode = gameMode === "bot" ? "local" : "bot";
    }
    if (button && button.action === "difficulty") {
      difficultyIndex = (difficultyIndex + 1) % difficulties.length;
    }
    if (button && button.action === "arena") {
      arenaIndex = (arenaIndex + 1) % arenas.length;
      platforms = arenas[arenaIndex].platforms;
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
  f.ultimateMeter = clamp(f.ultimateMeter + dt * 5.5, 0, 100);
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

  if (f.stun <= 0) {
    const maxSpeed = effectiveSpeed(f);
    const accel = (f.onGround ? 3600 : 2100) * (maxSpeed / 520);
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
      f.dashCooldown = 0.8;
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
    if (distance < 165 && f.fieldHitCooldown <= 0) {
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
  f.attackTimer = 0.18;
  f.attackFrame = 0.18;
  f.attackCooldown = 0.32;
  f.attackHits = new Set();
  slash(f.x + f.facing * 52, f.y - 12, f.character.palette.trim, f.facing);
}

function effectiveSpeed(f) {
  let speed = f.character.stats.speed;
  if (f.overdrive > 0) speed = 690;
  if (f.speedMode > 0) speed *= 2;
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

function chargeUltimate(f, amount) {
  f.ultimateMeter = clamp(f.ultimateMeter + amount, 0, 100);
}

function dropMine(f) {
  projectiles.push({
    type: "mine",
    owner: f,
    x: f.x - f.facing * 34,
    y: f.y + f.h / 2 - 10,
    vx: 0,
    vy: 0,
    r: 22,
    life: 7,
    damage: 9,
    color: f.character.palette.trim,
    armed: 0.25,
    pulse: 0
  });
  f.mineDropCooldown = 0.42;
  puff(f.x - f.facing * 34, f.y + f.h / 2 - 12, f.character.palette.trim, 12);
}

function startUltimate(f, opponent) {
  f.ultimateMeter = 0;
  f.ultimateCooldown = 1.2;
  f.ultimateFlash = 1.1;
  freeze = Math.max(freeze, 0.08);
  shake = Math.max(shake, 16);

  if (f.character.ultimate === "venomRain") {
    for (let i = 0; i < 14; i += 1) {
      const x = clamp(opponent.x + rand(-420, 420), 80, WIDTH - 80);
      projectiles.push({
        type: "venomBlob",
        owner: f,
        x,
        y: -60 - i * 34,
        vx: rand(-35, 35),
        vy: rand(560, 760),
        r: rand(18, 28),
        life: 3.2,
        damage: 8,
        color: f.character.palette.trim
      });
    }
    burst(f.x, f.y - 70, f.character.palette.trim, 80, 6.5);
  }

  if (f.character.ultimate === "mineShift") {
    f.mineMode = 10;
    f.mineDropCooldown = 0;
    for (let i = 0; i < 3; i += 1) dropMine(f);
    trail(f.x, f.y - 20, f.character.palette.trim, 48);
  }

  if (f.character.ultimate === "overdrive") {
    f.overdrive = 10;
    f.vx += f.facing * 320;
    f.vy = Math.min(f.vy, -220);
    burst(f.x, f.y - 40, f.character.palette.trim, 120, 7);
  }

  if (f.character.ultimate === "forceField") {
    f.forceField = 6;
    f.invuln = Math.max(f.invuln, 0.35);
    burst(f.x, f.y - 20, f.character.palette.trim, 90, 5);
  }

  if (f.character.ultimate === "stormSprint") {
    f.speedMode = 8;
    for (let i = 0; i < 7; i += 1) {
      projectiles.push({
        type: "lightning",
        owner: f,
        x: f.x + f.facing * (45 + i * 26),
        y: f.y - 60 + i * 14,
        vx: f.facing * (900 + i * 70),
        vy: rand(-80, 80),
        r: 16,
        life: 0.92,
        damage: 7,
        color: f.character.palette.trim
      });
    }
    trail(f.x, f.y - 12, f.character.palette.trim, 90);
  }
}

function startSpecial(f, opponent) {
  const char = f.character;
  f.specialTimer = 0.28;
  f.specialCooldown = 1.15;

  if (char.special === "poison") {
    projectiles.push({
      type: "poison",
      owner: f,
      x: f.x + f.facing * 44,
      y: f.y - 24,
      vx: f.facing * 760,
      vy: -80,
      r: 15,
      life: 1.08,
      damage: 7,
      color: char.palette.trim
    });
    puff(f.x + f.facing * 40, f.y - 26, char.palette.trim, 13);
  }

  if (char.special === "star") {
    projectiles.push({
      type: "star",
      owner: f,
      x: f.x + f.facing * 44,
      y: f.y - 34,
      vx: f.facing * 870,
      vy: Math.sin(globalTime * 5) * 80,
      r: 14,
      life: 0.92,
      damage: 8,
      color: char.palette.trim
    });
    trail(f.x, f.y - 26, char.palette.trim, 18);
  }

  if (char.special === "flare") {
    f.vy = Math.min(f.vy, -680);
    f.vx += f.facing * 220;
    const hitbox = { x: f.x + f.facing * 38, y: f.y - 54, w: 106, h: 134 };
    specialHit(f, opponent, hitbox, 12, 520, 720, 0);
    burst(f.x + f.facing * 42, f.y - 38, char.palette.trim, 34, 5);
  }

  if (char.special === "wave") {
    projectiles.push({
      type: "wave",
      owner: f,
      x: f.x + f.facing * 46,
      y: f.y + 10,
      vx: f.facing * 620,
      vy: 0,
      r: 24,
      life: 1.18,
      damage: 6.5,
      color: char.palette.trim
    });
    puff(f.x + f.facing * 36, f.y + 16, char.palette.trim, 18);
  }

  if (char.special === "bolt") {
    f.vx = f.facing * 1040;
    f.invuln = Math.max(f.invuln, 0.1);
    const hitbox = { x: f.x + f.facing * 64, y: f.y - 26, w: 126, h: 82 };
    specialHit(f, opponent, hitbox, 9, 650, 300, 0);
    trail(f.x, f.y - 8, char.palette.trim, 32);
  }
}

function resolveMelee(attacker, defender) {
  if (attacker.attackTimer <= 0 || attacker.respawnTimer > 0 || defender.respawnTimer > 0) return;
  const active = attacker.attackTimer < 0.16 && attacker.attackTimer > 0.04;
  if (!active || attacker.attackHits.has(defender)) return;

  const hitbox = {
    x: attacker.x + attacker.facing * 58,
    y: attacker.y - 16,
    w: 104,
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

function applyHit(attacker, defender, damage, kbX, kbY, poisonTime) {
  if (defender.invuln > 0) return;
  const scale = 1 + defender.damage / 95;
  defender.damage += damage;
  defender.vx = attacker.facing * kbX * scale / defender.character.stats.weight;
  defender.vy = -kbY * scale / defender.character.stats.weight;
  defender.stun = clamp(0.13 + defender.damage / 280, 0.13, 0.62);
  defender.flash = 0.12;
  defender.combo += 1;
  if (poisonTime > 0) {
    defender.poison = Math.max(defender.poison, poisonTime);
  }
  if (attacker.ultimateMeter !== undefined) chargeUltimate(attacker, 9 + damage * 0.7);
  if (defender.ultimateMeter !== undefined) chargeUltimate(defender, 5);
  freeze = 0.022;
  shake = Math.max(shake, 5 + damage * 0.25);
  burst(defender.x, defender.y - 20, attacker.character.palette.trim, Math.round(12 + damage), 3.2);
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i -= 1) {
    const p = projectiles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.armed !== undefined) p.armed -= dt;
    if (p.pulse !== undefined) p.pulse += dt * 8;
    p.vy += (p.type === "poison" || p.type === "venomBlob" ? 310 : p.type === "mine" ? 900 : 40) * dt;

    if (p.type === "mine") {
      for (const platform of platforms) {
        const onPlatform = p.x > platform.x && p.x < platform.x + platform.w && p.y + p.r >= platform.y && p.y < platform.y + platform.h;
        if (onPlatform && p.vy >= 0) {
          p.y = platform.y - p.r;
          p.vy = 0;
        }
      }
    }

    const target = p.owner === player ? rival : player;
    if (target.respawnTimer <= 0 && circleFighterHit(p, target)) {
      if (p.type === "poison") {
        applyProjectileHit(p, target, 540, 260, 3.8);
        makeCloud(p.x, p.y, p.owner);
      } else if (p.type === "venomBlob") {
        applyProjectileHit(p, target, 620, 420, 4.2);
        makeCloud(p.x, p.y, p.owner);
      } else if (p.type === "mine") {
        if (p.armed > 0) continue;
        applyProjectileHit(p, target, 760, 520, 0);
        burst(p.x, p.y, p.color, 42, 5);
      } else if (p.type === "lightning") {
        applyProjectileHit(p, target, 650, 260, 0);
        trail(p.x, p.y, p.color, 18);
      } else if (p.type === "star") {
        applyProjectileHit(p, target, 560, 340, 0);
      } else if (p.type === "wave") {
        applyProjectileHit(p, target, 430, 210, 0);
        target.vx *= 0.55;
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
    for (const f of [player, rival]) {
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
      f.respawnTimer = 0.8;
      f.invuln = 1.8;
      f.stun = 0;
    }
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
  } else {
    drawArena();
    drawArenaForeground();
    drawClouds();
    drawProjectiles();
    drawParticles();
    drawFighter(player);
    drawFighter(rival);
    drawHud();
    if (paused) drawPause();
    if (gameState === "over") drawOver();
  }
  drawCinematicOverlay();
  ctx.restore();
}

function drawBackground() {
  const arena = arenas[arenaIndex];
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
  const arena = arenas[arenaIndex];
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
    if (p.type === "star") {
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
  if (f.invuln > 0 && Math.floor(globalTime * 18) % 2 === 0) return;

  ctx.save();
  ctx.translate(f.x, f.y);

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
    ctx.arc(0, -24, 155 + Math.sin(globalTime * 6) * 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -24, 120, Math.PI * 0.1, Math.PI * 1.28);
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
  if (f.character.id === "vpeak") drawVPeak(f);
  if (f.character.id === "astra") drawAstra(f);
  if (f.character.id === "forge") drawForge(f);
  if (f.character.id === "tide") drawTide(f);
  if (f.character.id === "volt") drawVolt(f);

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
  ctx.shadowBlur = 18;
  ctx.shadowColor = p.glow;
  const hood = ctx.createLinearGradient(-42, -120, 42, -46);
  hood.addColorStop(0, "#1e2a2a");
  hood.addColorStop(0.42, "#0d1515");
  hood.addColorStop(1, "#050909");
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.moveTo(-45, -61);
  ctx.quadraticCurveTo(-34, -112, 4, -120);
  ctx.quadraticCurveTo(44, -113, 45, -58);
  ctx.quadraticCurveTo(27, -80, 2, -84);
  ctx.quadraticCurveTo(-25, -81, -45, -61);
  ctx.fill();
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();

  const helmet = ctx.createLinearGradient(-26, -102, 28, -42);
  helmet.addColorStop(0, "#78898b");
  helmet.addColorStop(0.16, "#405255");
  helmet.addColorStop(0.62, "#1c292b");
  helmet.addColorStop(1, "#071011");
  ctx.fillStyle = helmet;
  ctx.beginPath();
  ctx.moveTo(-30, -71);
  ctx.quadraticCurveTo(-20, -104, 13, -101);
  ctx.quadraticCurveTo(36, -92, 33, -62);
  ctx.quadraticCurveTo(18, -43, -10, -45);
  ctx.quadraticCurveTo(-31, -52, -30, -71);
  ctx.fill();
  ctx.strokeStyle = "#010606";
  ctx.lineWidth = 3;
  ctx.stroke();

  const plates = [
    [[-18, -89], [-3, -102], [5, -80], [-4, -69]],
    [[7, -96], [24, -88], [18, -70], [4, -80]],
    [[-23, -67], [-3, -69], [-9, -52], [-25, -56]],
    [[0, -65], [25, -73], [25, -59], [9, -51]]
  ];
  for (const plate of plates) {
    drawArmorPanel(plate, "rgba(165, 189, 190, 0.18)", "rgba(0, 0, 0, 0.58)", 1.4);
  }

  ctx.fillStyle = p.trim;
  ctx.shadowBlur = 14;
  ctx.shadowColor = p.trim;
  ctx.beginPath();
  ctx.ellipse(-13, -76, 10, 5, -0.22, 0, Math.PI * 2);
  ctx.ellipse(18, -78, 9, 5, 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.beginPath();
  ctx.moveTo(-2, -69);
  ctx.lineTo(12, -64);
  ctx.lineTo(3, -57);
  ctx.lineTo(-9, -61);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(5, -47);
  ctx.lineTo(15, -22);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.moveTo(-17, -47);
  ctx.lineTo(-26, -27);
  ctx.moveTo(25, -49);
  ctx.lineTo(31, -32);
  ctx.stroke();
  ctx.globalAlpha = 1;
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

function drawHud() {
  drawPlayerPanel(28, 24, player, gameMode === "local" ? "P1" : "YOU");
  drawPlayerPanel(WIDTH - 418, 24, rival, gameMode === "local" ? "P2" : "RIVAL");

  ctx.save();
  ctx.textAlign = "center";
  ctx.shadowBlur = 18;
  ctx.shadowColor = rgba(arenas[arenaIndex].second, 0.5);
  ctx.fillStyle = "rgba(5, 8, 13, 0.78)";
  roundRect(WIDTH / 2 - 92, 22, 184, 48, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = rgba(arenas[arenaIndex].second, 0.45);
  ctx.stroke();
  ctx.fillStyle = "#f6fbff";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText(formatTime(roundTime), WIDTH / 2, 54);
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
  if (f.character.id === "vpeak") drawVPeak(f);
  if (f.character.id === "astra") drawAstra(f);
  if (f.character.id === "forge") drawForge(f);
  if (f.character.id === "tide") drawTide(f);
  if (f.character.id === "volt") drawVolt(f);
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
  ctx.fillText(winner === player ? "Clean victory." : "The rival takes the round.", WIDTH / 2, 294);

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
  if (selected.id === "vpeak") drawVPeak(fake);
  if (selected.id === "astra") drawAstra(fake);
  if (selected.id === "forge") drawForge(fake);
  if (selected.id === "tide") drawTide(fake);
  if (selected.id === "volt") drawVolt(fake);
  ctx.restore();

  const panelX = 104;
  const panelY = 176;
  ctx.save();
  ctx.fillStyle = "rgba(6, 11, 18, 0.76)";
  roundRect(panelX, panelY, 326, 310, 8);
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
  drawStat(panelX + 30, panelY + 212, "SPD", selected.stats.speed / 620, selected.palette.trim);
  drawStat(panelX + 30, panelY + 244, "AIR", selected.stats.jump / 960, selected.palette.trim);
  drawStat(panelX + 30, panelY + 276, "POW", selected.stats.power / 1.25, selected.palette.trim);
  ctx.restore();

  const optionButtons = [
    { x: WIDTH - 370, y: 180, w: 260, h: 46, label: `MODE: ${gameMode === "bot" ? "BOT" : "2 PLAYERS"}`, action: "mode" },
    { x: WIDTH - 370, y: 240, w: 260, h: 46, label: `BOT: ${difficulties[difficultyIndex].name}`, action: "difficulty" },
    { x: WIDTH - 370, y: 300, w: 260, h: 46, label: `ARENA: ${arenas[arenaIndex].name}`, action: "arena" }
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

  const startButton = { x: WIDTH - 310, y: 430, w: 196, h: 62, label: "START", action: "start" };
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

  const cardW = 180;
  const gap = 18;
  const startX = WIDTH / 2 - (fighters.length * cardW + (fighters.length - 1) * gap) / 2;
  const y = 542;
  for (let i = 0; i < fighters.length; i += 1) {
    const x = startX + i * (cardW + gap);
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
  if (character.id === "vpeak") drawVPeak(fake);
  if (character.id === "astra") drawAstra(fake);
  if (character.id === "forge") drawForge(fake);
  if (character.id === "tide") drawTide(fake);
  if (character.id === "volt") drawVolt(fake);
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
