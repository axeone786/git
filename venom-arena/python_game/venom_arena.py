import math
import random
import sys
from dataclasses import dataclass

try:
    import pygame
except ImportError:
    print("Pygame is not installed yet.")
    print("In VS Code Terminal, run: python3 -m pip install -r requirements.txt")
    raise SystemExit(1)


WIDTH = 1280
HEIGHT = 720
FLOOR_Y = 606
FPS = 60
GRAVITY = 2250


@dataclass(frozen=True)
class FighterSpec:
    key: str
    name: str
    title: str
    primary: tuple[int, int, int]
    secondary: tuple[int, int, int]
    trim: tuple[int, int, int]
    accent: tuple[int, int, int]
    speed: float
    jump: float
    weight: float
    power: float
    special: str


FIGHTERS = [
    FighterSpec("vpeak", "Nox", "Venom Operative", (26, 39, 39), (57, 76, 76), (88, 255, 123), (190, 255, 104), 520, 900, 1.0, 1.0, "poison"),
    FighterSpec("astra", "Astra Byte", "Star Coder", (35, 49, 95), (93, 126, 255), (255, 216, 77), (146, 241, 255), 560, 930, 0.92, 0.92, "star"),
    FighterSpec("forge", "Pyroforge", "Arcade Smith", (64, 34, 43), (255, 93, 70), (255, 209, 102), (255, 240, 166), 455, 820, 1.2, 1.22, "flare"),
    FighterSpec("tide", "Tide Zero", "Wave Runner", (16, 52, 71), (39, 194, 214), (181, 255, 245), (75, 255, 207), 500, 875, 1.03, 0.98, "wave"),
    FighterSpec("volt", "Speed Demon", "Circuit Sprinter", (38, 35, 62), (244, 255, 77), (101, 228, 255), (255, 255, 255), 610, 890, 0.88, 0.9, "bolt"),
]

PLATFORMS = [
    pygame.Rect(140, FLOOR_Y, 1000, 36),
    pygame.Rect(250, 462, 252, 24),
    pygame.Rect(778, 462, 252, 24),
    pygame.Rect(510, 344, 260, 22),
]


def clamp(value, low, high):
    return max(low, min(high, value))


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def with_alpha(color, alpha):
    return (color[0], color[1], color[2], alpha)


def draw_soft_circle(surface, x, y, radius, color, alpha):
    glow = pygame.Surface((radius * 2 + 4, radius * 2 + 4), pygame.SRCALPHA)
    for r in range(radius, 0, -6):
        a = int(alpha * (r / radius) ** 2)
        pygame.draw.circle(glow, with_alpha(color, a), (radius + 2, radius + 2), r)
    surface.blit(glow, (x - radius - 2, y - radius - 2), special_flags=pygame.BLEND_PREMULTIPLIED)


def draw_panel(surface, points, fill, outline=(2, 5, 8), width=3):
    pygame.draw.polygon(surface, fill, points)
    pygame.draw.polygon(surface, outline, points, width)


def draw_capsule(surface, rect, fill, trim=None):
    pygame.draw.rect(surface, fill, rect, border_radius=min(rect.width, rect.height) // 3)
    pygame.draw.rect(surface, (3, 8, 11), rect, width=3, border_radius=min(rect.width, rect.height) // 3)
    highlight = pygame.Rect(rect.x + rect.width * 0.16, rect.y + 6, max(4, rect.width * 0.2), rect.height * 0.55)
    pygame.draw.rect(surface, with_alpha((255, 255, 255), 42), highlight, border_radius=5)
    if trim:
        y = rect.y + rect.height * 0.34
        pygame.draw.line(surface, trim, (rect.x + rect.width * 0.18, y), (rect.x + rect.width * 0.66, y), 3)


class Fighter:
    def __init__(self, spec, x, y, bot=False):
        self.spec = spec
        self.spawn = pygame.Vector2(x, y)
        self.pos = pygame.Vector2(x, y)
        self.vel = pygame.Vector2(0, 0)
        self.bot = bot
        self.facing = -1 if bot else 1
        self.width = 62
        self.height = 112
        self.on_ground = False
        self.jumps = 2
        self.damage = 0.0
        self.stocks = 3
        self.stun = 0.0
        self.invuln = 1.0
        self.flash = 0.0
        self.attack_timer = 0.0
        self.attack_cooldown = 0.0
        self.special_cooldown = 0.0
        self.dash_cooldown = 0.0
        self.jump_buffer = 0.0
        self.attack_buffer = 0.0
        self.special_buffer = 0.0
        self.dash_buffer = 0.0
        self.coyote = 0.0
        self.poison = 0.0
        self.poison_tick = 0.0
        self.cloud_touch = 0.0
        self.respawn = 0.0
        self.ai_timer = 0.0
        self.ai_input = blank_input()
        self.attack_hits = set()

    @property
    def rect(self):
        return pygame.Rect(self.pos.x - self.width / 2, self.pos.y - self.height / 2, self.width, self.height)

    def reset_after_stock(self):
        self.pos = pygame.Vector2(self.spawn.x, 150)
        self.vel = pygame.Vector2(0, 0)
        self.damage = 0
        self.poison = 0
        self.respawn = 0.8
        self.invuln = 1.8
        self.stun = 0
        self.jumps = 2


def blank_input():
    return {
        "left": False,
        "right": False,
        "down": False,
        "jump": False,
        "jump_held": False,
        "light": False,
        "special": False,
        "dash": False,
    }


def player_input(keys, pressed):
    jump_keys = (pygame.K_w, pygame.K_UP, pygame.K_SPACE)
    return {
        "left": keys[pygame.K_a] or keys[pygame.K_LEFT],
        "right": keys[pygame.K_d] or keys[pygame.K_RIGHT],
        "down": keys[pygame.K_s] or keys[pygame.K_DOWN],
        "jump": any(pressed.get(k, False) for k in jump_keys),
        "jump_held": any(keys[k] for k in jump_keys),
        "light": pressed.get(pygame.K_j, False) or pressed.get(pygame.K_z, False),
        "special": pressed.get(pygame.K_k, False) or pressed.get(pygame.K_x, False),
        "dash": pressed.get(pygame.K_l, False) or pressed.get(pygame.K_c, False) or pressed.get(pygame.K_LSHIFT, False) or pressed.get(pygame.K_RSHIFT, False),
    }


def ai_input(bot, target, dt):
    bot.ai_timer -= dt
    if bot.ai_timer <= 0:
        dx = target.pos.x - bot.pos.x
        dy = target.pos.y - bot.pos.y
        distance = math.hypot(dx, dy)
        choice = blank_input()
        if abs(dx) > 56:
            choice["left"] = dx < 0
            choice["right"] = dx > 0
        if dy < -75 or (bot.on_ground and random.random() < 0.08):
            choice["jump"] = True
            choice["jump_held"] = True
        if distance < 140 and random.random() < 0.64:
            choice["light"] = True
        if 130 < distance < 520 and random.random() < 0.42:
            choice["special"] = True
        if distance < 290 and random.random() < 0.16:
            choice["dash"] = True
        if not bot.on_ground and random.random() < 0.1:
            choice["down"] = True
        bot.ai_input = choice
        bot.ai_timer = random.uniform(0.13, 0.28)
    else:
        bot.ai_input["jump"] = False
        bot.ai_input["light"] = False
        bot.ai_input["special"] = False
        bot.ai_input["dash"] = False
    return bot.ai_input


def spawn_burst(particles, x, y, color, count, speed=1.0):
    for _ in range(count):
        angle = random.random() * math.tau
        vel = random.uniform(90, 380) * speed
        particles.append({
            "pos": pygame.Vector2(x, y),
            "vel": pygame.Vector2(math.cos(angle) * vel, math.sin(angle) * vel),
            "life": random.uniform(0.22, 0.7),
            "size": random.uniform(2, 8),
            "color": color,
            "gravity": random.uniform(80, 520),
        })


def start_light(fighter, particles):
    fighter.attack_timer = 0.18
    fighter.attack_cooldown = 0.32
    fighter.attack_hits = set()
    spawn_burst(particles, fighter.pos.x + fighter.facing * 52, fighter.pos.y - 14, fighter.spec.trim, 12, 0.65)


def start_special(fighter, opponent, projectiles, clouds, particles):
    spec = fighter.spec
    fighter.special_cooldown = 1.12

    if spec.special == "poison":
        projectiles.append({
            "kind": "poison",
            "owner": fighter,
            "pos": pygame.Vector2(fighter.pos.x + fighter.facing * 46, fighter.pos.y - 24),
            "vel": pygame.Vector2(fighter.facing * 760, -80),
            "radius": 15,
            "life": 1.08,
            "damage": 7,
            "color": spec.trim,
        })
        spawn_burst(particles, fighter.pos.x + fighter.facing * 40, fighter.pos.y - 25, spec.trim, 14, 0.45)

    elif spec.special == "star":
        projectiles.append({
            "kind": "star",
            "owner": fighter,
            "pos": pygame.Vector2(fighter.pos.x + fighter.facing * 44, fighter.pos.y - 34),
            "vel": pygame.Vector2(fighter.facing * 870, math.sin(pygame.time.get_ticks() / 120) * 80),
            "radius": 14,
            "life": 0.92,
            "damage": 8,
            "color": spec.trim,
        })

    elif spec.special == "wave":
        projectiles.append({
            "kind": "wave",
            "owner": fighter,
            "pos": pygame.Vector2(fighter.pos.x + fighter.facing * 46, fighter.pos.y + 10),
            "vel": pygame.Vector2(fighter.facing * 620, 0),
            "radius": 24,
            "life": 1.18,
            "damage": 6.5,
            "color": spec.trim,
        })

    elif spec.special == "flare":
        fighter.vel.y = min(fighter.vel.y, -680)
        fighter.vel.x += fighter.facing * 220
        hitbox = pygame.Rect(fighter.pos.x + fighter.facing * 40 - 58, fighter.pos.y - 105, 116, 132)
        if hitbox.colliderect(opponent.rect):
            apply_hit(fighter, opponent, 12 * spec.power, 520, 720, 0, particles)
        spawn_burst(particles, fighter.pos.x + fighter.facing * 45, fighter.pos.y - 40, spec.trim, 36, 1.2)

    elif spec.special == "bolt":
        fighter.vel.x = fighter.facing * 1040
        fighter.invuln = max(fighter.invuln, 0.1)
        hitbox = pygame.Rect(fighter.pos.x + fighter.facing * 64 - 62, fighter.pos.y - 68, 124, 84)
        if hitbox.colliderect(opponent.rect):
            apply_hit(fighter, opponent, 9 * spec.power, 650, 300, 0, particles)
        spawn_burst(particles, fighter.pos.x, fighter.pos.y - 12, spec.trim, 26, 0.9)


def apply_hit(attacker, defender, damage, kb_x, kb_y, poison_time, particles):
    if defender.invuln > 0:
        return
    scale = 1 + defender.damage / 95
    defender.damage += damage
    defender.vel.x = attacker.facing * kb_x * scale / defender.spec.weight
    defender.vel.y = -kb_y * scale / defender.spec.weight
    defender.stun = clamp(0.13 + defender.damage / 280, 0.13, 0.62)
    defender.flash = 0.12
    if poison_time:
        defender.poison = max(defender.poison, poison_time)
    spawn_burst(particles, defender.pos.x, defender.pos.y - 22, attacker.spec.trim, int(12 + damage), 0.8)


def update_fighter(fighter, controls, opponent, dt, projectiles, clouds, particles):
    if fighter.respawn > 0:
        fighter.respawn -= dt
        fighter.invuln = max(fighter.invuln, 0.8)
        return

    previous_bottom = fighter.pos.y + fighter.height / 2
    was_grounded = fighter.on_ground

    fighter.attack_cooldown = max(0, fighter.attack_cooldown - dt)
    fighter.special_cooldown = max(0, fighter.special_cooldown - dt)
    fighter.dash_cooldown = max(0, fighter.dash_cooldown - dt)
    fighter.attack_timer = max(0, fighter.attack_timer - dt)
    fighter.stun = max(0, fighter.stun - dt)
    fighter.invuln = max(0, fighter.invuln - dt)
    fighter.flash = max(0, fighter.flash - dt)
    fighter.cloud_touch = max(0, fighter.cloud_touch - dt)
    fighter.coyote = 0.13 if was_grounded else max(0, fighter.coyote - dt)

    fighter.jump_buffer = 0.14 if controls["jump"] else max(0, fighter.jump_buffer - dt)
    fighter.attack_buffer = 0.12 if controls["light"] else max(0, fighter.attack_buffer - dt)
    fighter.special_buffer = 0.12 if controls["special"] else max(0, fighter.special_buffer - dt)
    fighter.dash_buffer = 0.12 if controls["dash"] else max(0, fighter.dash_buffer - dt)

    if fighter.poison > 0:
        fighter.poison -= dt
        fighter.poison_tick += dt
        if fighter.poison_tick > 0.55:
            fighter.poison_tick = 0
            fighter.damage += 1.1
            fighter.flash = 0.08
            spawn_burst(particles, fighter.pos.x + random.uniform(-20, 20), fighter.pos.y + random.uniform(-42, 18), (88, 255, 123), 6, 0.25)

    if fighter.stun <= 0:
        accel = (3600 if fighter.on_ground else 2100) * (fighter.spec.speed / 520)
        if controls["left"]:
            fighter.vel.x -= accel * dt
            fighter.facing = -1
        if controls["right"]:
            fighter.vel.x += accel * dt
            fighter.facing = 1
        if not controls["left"] and not controls["right"] and fighter.on_ground:
            fighter.vel.x *= 0.78
        fighter.vel.x = clamp(fighter.vel.x, -fighter.spec.speed, fighter.spec.speed)

        if fighter.jump_buffer > 0 and (fighter.on_ground or fighter.coyote > 0 or fighter.jumps > 0):
            ground_jump = fighter.on_ground or fighter.coyote > 0
            fighter.vel.y = -fighter.spec.jump
            if not ground_jump:
                fighter.jumps -= 1
            fighter.on_ground = False
            fighter.coyote = 0
            fighter.jump_buffer = 0
            spawn_burst(particles, fighter.pos.x, fighter.pos.y + fighter.height / 2, (200, 251, 255), 10, 0.45)

        if fighter.dash_buffer > 0 and fighter.dash_cooldown <= 0:
            fighter.vel.x = fighter.facing * (780 + fighter.spec.speed * 0.32)
            fighter.invuln = max(fighter.invuln, 0.12)
            fighter.dash_cooldown = 0.8
            fighter.dash_buffer = 0
            spawn_burst(particles, fighter.pos.x, fighter.pos.y, fighter.spec.trim, 18, 0.55)

        if fighter.attack_buffer > 0 and fighter.attack_cooldown <= 0:
            start_light(fighter, particles)
            fighter.attack_buffer = 0

        if fighter.special_buffer > 0 and fighter.special_cooldown <= 0:
            start_special(fighter, opponent, projectiles, clouds, particles)
            fighter.special_buffer = 0

    fighter.vel.y += GRAVITY * dt
    if controls["down"] and not fighter.on_ground:
        fighter.vel.y += 960 * dt
    if not fighter.bot and not controls["jump_held"] and fighter.vel.y < -280:
        fighter.vel.y += 1550 * dt

    fighter.pos.x += fighter.vel.x * dt
    fighter.pos.y += fighter.vel.y * dt
    fighter.on_ground = False

    for platform in PLATFORMS:
        crossed = previous_bottom <= platform.top + 5 and fighter.pos.y + fighter.height / 2 >= platform.top
        overlaps_x = fighter.pos.x + fighter.width / 2 > platform.left and fighter.pos.x - fighter.width / 2 < platform.right
        if fighter.vel.y >= 0 and crossed and overlaps_x:
            fighter.pos.y = platform.top - fighter.height / 2
            fighter.vel.y = 0
            fighter.on_ground = True
            fighter.jumps = 2
            fighter.coyote = 0.13


def resolve_light(attacker, defender, particles):
    if attacker.attack_timer <= 0 or defender.respawn > 0:
        return
    if not (0.04 < attacker.attack_timer < 0.16) or defender in attacker.attack_hits:
        return
    hitbox = pygame.Rect(attacker.pos.x + attacker.facing * 58 - 52, attacker.pos.y - 58, 104, 84)
    if hitbox.colliderect(defender.rect):
        attacker.attack_hits.add(defender)
        poison = 2.6 if attacker.spec.key == "vpeak" else 0
        apply_hit(attacker, defender, 6.5 * attacker.spec.power, 420, 280, poison, particles)


def make_cloud(clouds, particles, x, y, owner):
    clouds.append({"pos": pygame.Vector2(x, y), "owner": owner, "radius": 62, "life": 3.2, "pulse": random.random() * math.tau})
    spawn_burst(particles, x, y, (88, 255, 123), 24, 0.5)


def update_projectiles(projectiles, clouds, particles, player, rival, dt):
    for projectile in projectiles[:]:
        projectile["life"] -= dt
        projectile["pos"] += projectile["vel"] * dt
        projectile["vel"].y += (310 if projectile["kind"] == "poison" else 40) * dt
        target = rival if projectile["owner"] is player else player

        hit_rect = pygame.Rect(projectile["pos"].x - projectile["radius"], projectile["pos"].y - projectile["radius"], projectile["radius"] * 2, projectile["radius"] * 2)
        if target.respawn <= 0 and hit_rect.colliderect(target.rect):
            fake = projectile["owner"]
            fake.facing = 1 if projectile["vel"].x >= 0 else -1
            if projectile["kind"] == "poison":
                apply_hit(fake, target, projectile["damage"], 540, 260, 3.8, particles)
                make_cloud(clouds, particles, projectile["pos"].x, projectile["pos"].y, projectile["owner"])
            elif projectile["kind"] == "star":
                apply_hit(fake, target, projectile["damage"], 560, 340, 0, particles)
            elif projectile["kind"] == "wave":
                apply_hit(fake, target, projectile["damage"], 430, 210, 0, particles)
                target.vel.x *= 0.55
            projectiles.remove(projectile)
            continue

        if projectile["kind"] == "poison" and projectile["life"] <= 0:
            make_cloud(clouds, particles, projectile["pos"].x, projectile["pos"].y, projectile["owner"])

        if projectile["life"] <= 0 or projectile["pos"].x < -140 or projectile["pos"].x > WIDTH + 140 or projectile["pos"].y > HEIGHT + 160:
            if projectile in projectiles:
                projectiles.remove(projectile)


def update_clouds(clouds, particles, fighters, dt):
    for cloud in clouds[:]:
        cloud["life"] -= dt
        cloud["pulse"] += dt * 4
        for fighter in fighters:
            if fighter is cloud["owner"] or fighter.respawn > 0:
                continue
            distance = fighter.pos.distance_to(cloud["pos"])
            if distance < cloud["radius"] + 34 and fighter.cloud_touch <= 0:
                fighter.cloud_touch = 0.48
                fighter.poison = max(fighter.poison, 2.4)
                fighter.damage += 2
                fighter.vel.x += math.copysign(120, fighter.pos.x - cloud["pos"].x or 1)
                fighter.flash = 0.08
                spawn_burst(particles, fighter.pos.x, fighter.pos.y - 20, (88, 255, 123), 10, 0.35)
        if cloud["life"] <= 0:
            clouds.remove(cloud)


def update_particles(particles, dt):
    for p in particles[:]:
        p["life"] -= dt
        p["pos"] += p["vel"] * dt
        p["vel"].y += p["gravity"] * dt
        p["size"] *= 0.93
        if p["life"] <= 0 or p["size"] < 0.5:
            particles.remove(p)


def check_blast_zone(fighter, particles):
    if fighter.respawn > 0:
        return
    if fighter.pos.y > HEIGHT + 210 or fighter.pos.x < -260 or fighter.pos.x > WIDTH + 260:
        fighter.stocks -= 1
        spawn_burst(particles, clamp(fighter.pos.x, 60, WIDTH - 60), clamp(fighter.pos.y, 80, HEIGHT - 80), fighter.spec.trim, 46, 1.2)
        if fighter.stocks > 0:
            fighter.reset_after_stock()


def draw_background(screen, time_value):
    screen.fill((5, 10, 16))
    for y in range(0, HEIGHT, 2):
        t = y / HEIGHT
        color = mix((8, 18, 30), (4, 8, 13), t)
        pygame.draw.line(screen, color, (0, y), (WIDTH, y))

    for i in range(34):
        x = int((i * 73 + math.sin(time_value * 0.3 + i) * 15) % (WIDTH + 90) - 45)
        y = 42 + (i * 37) % 260
        color = (101, 228, 255) if i % 2 else (88, 255, 123)
        pygame.draw.rect(screen, with_alpha(color, 70), pygame.Rect(x, y, 3, 45 + (i % 5) * 16))

    for layer in range(3):
        alpha = [48, 72, 110][layer]
        base_y = 300 + layer * 70
        for i in range(18):
            w = 54 + ((i * 31 + layer * 17) % 70)
            h = 90 + ((i * 47 + layer * 30) % 170)
            x = (i * 92 + layer * 46) % (WIDTH + 160) - 80
            color = (24 + layer * 10, 45 + layer * 14, 68 + layer * 16, alpha)
            building = pygame.Surface((w, h), pygame.SRCALPHA)
            pygame.draw.rect(building, color, building.get_rect(), border_radius=3)
            for wy in range(20, h - 16, 32):
                pygame.draw.rect(building, (101, 228, 255, 34), pygame.Rect(12, wy, w - 24, 3))
            screen.blit(building, (x, base_y - h))

    pygame.draw.rect(screen, (13, 43, 34), pygame.Rect(0, FLOOR_Y - 38, WIDTH, HEIGHT - FLOOR_Y + 38))
    for i in range(14):
        y = FLOOR_Y + 16 + i * 10
        pygame.draw.line(screen, (55, 116, 98), (92 + i * 12, y), (WIDTH - 92 - i * 12, y), 1)


def draw_platforms(screen):
    for rect in PLATFORMS:
        shadow = rect.move(8, 13)
        pygame.draw.rect(screen, (0, 0, 0, 110), shadow, border_radius=8)
        pygame.draw.rect(screen, (22, 33, 48), rect, border_radius=8)
        pygame.draw.rect(screen, (75, 92, 111), pygame.Rect(rect.x + 8, rect.y + 4, rect.w - 16, 8), border_radius=4)
        edge = (98, 255, 132) if rect.w > 500 else (146, 241, 255)
        pygame.draw.line(screen, edge, (rect.x + 12, rect.y + 4), (rect.right - 12, rect.y + 4), 4)


def draw_fighter(screen, fighter, time_value):
    if fighter.respawn > 0:
        return
    if fighter.invuln > 0 and int(time_value * 18) % 2 == 0:
        return

    spec = fighter.spec
    x, y = fighter.pos
    glow = pygame.Surface((160, 220), pygame.SRCALPHA)
    pygame.draw.ellipse(glow, with_alpha(spec.trim, 38), pygame.Rect(20, 18, 120, 188))
    screen.blit(glow, (x - 80, y - 130))

    pygame.draw.ellipse(screen, (2, 6, 9), pygame.Rect(x - 46, y + 52, 92, 18))

    if fighter.poison > 0:
        pygame.draw.ellipse(screen, with_alpha((88, 255, 123), 80), pygame.Rect(x - 54, y - 92, 108, 152), 4)

    direction = fighter.facing
    lean = clamp(fighter.vel.x / 6200, -0.08, 0.08)
    body = pygame.Surface((170, 230), pygame.SRCALPHA)
    cx, cy = 85, 132

    draw_capsule(body, pygame.Rect(cx - 22, cy + 43, 18, 58), spec.primary)
    draw_capsule(body, pygame.Rect(cx + 5, cy + 43, 18, 58), spec.primary)
    draw_capsule(body, pygame.Rect(cx - 58, cy - 24, 28, 34), spec.secondary, spec.trim)
    draw_capsule(body, pygame.Rect(cx + 30, cy - 24, 28, 34), spec.secondary, spec.trim)
    draw_capsule(body, pygame.Rect(cx - 55, cy + 4, 24, 50), spec.primary, spec.trim)
    draw_capsule(body, pygame.Rect(cx + 31, cy + 4, 24, 50), spec.primary, spec.trim)

    torso = [(cx - 32, cy - 24), (cx - 18, cy - 36), (cx + 18, cy - 36), (cx + 32, cy - 24), (cx + 25, cy + 42), (cx + 12, cy + 57), (cx - 12, cy + 57), (cx - 25, cy + 42)]
    draw_panel(body, torso, spec.primary)
    pygame.draw.line(body, spec.trim, (cx - 20, cy - 18), (cx, cy + 8), 4)
    pygame.draw.line(body, spec.trim, (cx, cy + 8), (cx + 20, cy - 18), 4)

    if spec.key == "vpeak":
        pygame.draw.polygon(body, (9, 15, 15), [(cx - 45, cy - 62), (cx - 26, cy - 114), (cx + 5, cy - 122), (cx + 45, cy - 58), (cx + 2, cy - 84)])
        pygame.draw.polygon(body, spec.trim, [(cx - 45, cy - 62), (cx - 26, cy - 114), (cx + 5, cy - 122), (cx + 45, cy - 58), (cx + 2, cy - 84)], 3)
        pygame.draw.polygon(body, mix(spec.secondary, (160, 180, 180), 0.35), [(cx - 31, cy - 72), (cx - 18, cy - 104), (cx + 14, cy - 101), (cx + 34, cy - 62), (cx + 10, cy - 45), (cx - 12, cy - 47)])
        pygame.draw.polygon(body, (2, 7, 7), [(cx - 31, cy - 72), (cx - 18, cy - 104), (cx + 14, cy - 101), (cx + 34, cy - 62), (cx + 10, cy - 45), (cx - 12, cy - 47)], 3)
        pygame.draw.ellipse(body, spec.trim, pygame.Rect(cx - 22, cy - 80, 19, 10))
        pygame.draw.ellipse(body, spec.trim, pygame.Rect(cx + 8, cy - 82, 18, 10))
        pygame.draw.line(body, spec.trim, (cx + 5, cy - 46), (cx + 15, cy - 22), 4)
    elif spec.key == "volt":
        pygame.draw.rect(body, spec.primary, pygame.Rect(cx - 29, cy - 100, 58, 54), border_radius=18)
        pygame.draw.polygon(body, spec.secondary, [(cx + 8, cy - 120), (cx - 8, cy - 84), (cx + 6, cy - 86), (cx - 8, cy - 50), (cx + 22, cy - 92), (cx + 8, cy - 90)])
        pygame.draw.ellipse(body, spec.accent, pygame.Rect(cx - 16, cy - 76, 12, 8))
        pygame.draw.ellipse(body, spec.accent, pygame.Rect(cx + 7, cy - 76, 12, 8))
    else:
        pygame.draw.rect(body, spec.primary, pygame.Rect(cx - 31, cy - 100, 62, 55), border_radius=18)
        pygame.draw.rect(body, spec.secondary, pygame.Rect(cx - 24, cy - 93, 48, 42), border_radius=15)
        pygame.draw.ellipse(body, spec.accent, pygame.Rect(cx - 16, cy - 77, 12, 8))
        pygame.draw.ellipse(body, spec.accent, pygame.Rect(cx + 6, cy - 77, 12, 8))
        if spec.key == "astra":
            points = []
            for i in range(10):
                radius = 16 if i % 2 == 0 else 6
                angle = -math.pi / 2 + i * math.pi / 5
                points.append((cx + math.cos(angle) * radius, cy - 118 + math.sin(angle) * radius))
            pygame.draw.polygon(body, spec.trim, points)
        if spec.key == "forge":
            pygame.draw.line(body, spec.trim, (cx - 25, cy - 108), (cx - 8, cy - 89), 5)
            pygame.draw.line(body, spec.trim, (cx + 25, cy - 108), (cx + 8, cy - 89), 5)
        if spec.key == "tide":
            pygame.draw.arc(body, spec.trim, pygame.Rect(cx - 26, cy - 84, 52, 32), 0.2, 2.9, 3)

    if fighter.attack_timer > 0:
        pygame.draw.arc(body, spec.trim, pygame.Rect(cx + 10, cy - 58, 98, 98), -0.8, 0.65, 8)

    if direction < 0:
        body = pygame.transform.flip(body, True, False)
    body = pygame.transform.rotate(body, math.degrees(-lean))
    screen.blit(body, body.get_rect(center=(x, y - 2)))


def draw_projectiles(screen, projectiles, time_value):
    for p in projectiles:
        x, y = p["pos"]
        color = p["color"]
        draw_soft_circle(screen, int(x), int(y), int(p["radius"] + 14), color, 110)
        if p["kind"] == "star":
            points = []
            for i in range(10):
                radius = p["radius"] + 5 if i % 2 == 0 else p["radius"] * 0.45
                angle = time_value * 8 + i * math.pi / 5
                points.append((x + math.cos(angle) * radius, y + math.sin(angle) * radius))
            pygame.draw.polygon(screen, color, points)
        elif p["kind"] == "wave":
            pygame.draw.arc(screen, color, pygame.Rect(x - 24, y - 24, 48, 48), -0.9, 0.9, 8)
            pygame.draw.arc(screen, color, pygame.Rect(x - 38, y - 16, 32, 32), -0.9, 0.9, 4)
        else:
            pygame.draw.circle(screen, color, (int(x), int(y)), int(p["radius"]))
            pygame.draw.circle(screen, (18, 37, 25), (int(x), int(y)), int(p["radius"] * 0.62))


def draw_clouds(screen, clouds):
    for cloud in clouds:
        alpha = int(clamp(cloud["life"] / 3.2, 0, 1) * 120)
        r = int(cloud["radius"] + math.sin(cloud["pulse"]) * 6)
        draw_soft_circle(screen, int(cloud["pos"].x), int(cloud["pos"].y), r, (88, 255, 123), alpha)
        pygame.draw.circle(screen, with_alpha((176, 255, 109), alpha), cloud["pos"], int(r * 0.62), 2)


def draw_particles(screen, particles):
    for p in particles:
        alpha = int(clamp(p["life"] * 2.2, 0, 1) * 210)
        pygame.draw.circle(screen, with_alpha(p["color"], alpha), p["pos"], max(1, int(p["size"])))


def draw_hud(screen, font, small_font, player, rival, time_value):
    draw_player_panel(screen, font, small_font, player, "YOU", 28, 24)
    draw_player_panel(screen, font, small_font, rival, "RIVAL", WIDTH - 418, 24)
    pygame.draw.rect(screen, (7, 12, 19), pygame.Rect(WIDTH / 2 - 92, 22, 184, 48), border_radius=8)
    pygame.draw.rect(screen, (75, 113, 128), pygame.Rect(WIDTH / 2 - 92, 22, 184, 48), 2, border_radius=8)
    label = font.render(f"{int(time_value // 60)}:{int(time_value % 60):02d}", True, (246, 251, 255))
    screen.blit(label, label.get_rect(center=(WIDTH / 2, 47)))


def draw_player_panel(screen, font, small_font, fighter, tag, x, y):
    pygame.draw.rect(screen, (7, 12, 19), pygame.Rect(x, y, 390, 86), border_radius=8)
    pygame.draw.rect(screen, fighter.spec.trim, pygame.Rect(x, y, 390, 86), 3, border_radius=8)
    pygame.draw.rect(screen, fighter.spec.primary, pygame.Rect(x + 12, y + 13, 58, 58), border_radius=8)
    tag_text = small_font.render(tag, True, (168, 185, 201))
    name_text = font.render(fighter.spec.name, True, (255, 255, 255))
    pct_text = font.render(f"{int(fighter.damage)}%", True, (105, 255, 116) if fighter.poison > 0 else (255, 255, 255))
    screen.blit(tag_text, (x + 86, y + 12))
    screen.blit(name_text, (x + 86, y + 34))
    screen.blit(pct_text, pct_text.get_rect(right=x + 366, top=y + 27))
    for i in range(3):
        color = fighter.spec.trim if i < fighter.stocks else (58, 65, 74)
        pygame.draw.circle(screen, color, (x + 90 + i * 24, y + 68), 7)


def draw_select(screen, font_big, font, small_font, selected, mouse_pos, cards):
    title = font_big.render("VENOM ARENA", True, (246, 255, 248))
    screen.blit(title, title.get_rect(center=(WIDTH / 2, 78)))
    sub = font.render("Choose your fighter", True, (184, 203, 218))
    screen.blit(sub, sub.get_rect(center=(WIDTH / 2, 130)))

    spec = FIGHTERS[selected]
    pygame.draw.rect(screen, (6, 11, 18), pygame.Rect(104, 176, 326, 310), border_radius=8)
    pygame.draw.rect(screen, spec.trim, pygame.Rect(104, 176, 326, 310), 3, border_radius=8)
    screen.blit(font_big.render(spec.name, True, spec.trim), (144, 208))
    screen.blit(font.render(spec.title, True, (255, 255, 255)), (144, 258))
    screen.blit(small_font.render("Playable browser build + Python build.", True, (184, 203, 218)), (144, 306))
    screen.blit(small_font.render("Poison, dash, knockback, stocks.", True, (184, 203, 218)), (144, 333))

    for i, stat in enumerate((spec.speed / 620, spec.jump / 960, spec.power / 1.25)):
        y = 384 + i * 32
        label = ["SPD", "AIR", "POW"][i]
        screen.blit(small_font.render(label, True, (168, 185, 201)), (144, y - 7))
        pygame.draw.rect(screen, (34, 39, 48), pygame.Rect(194, y, 190, 12), border_radius=6)
        pygame.draw.rect(screen, spec.trim, pygame.Rect(194, y, int(190 * stat), 12), border_radius=6)

    start_rect = pygame.Rect(WIDTH - 310, 430, 196, 62)
    hover = start_rect.collidepoint(mouse_pos)
    pygame.draw.rect(screen, spec.trim if hover else (7, 12, 19), start_rect, border_radius=8)
    pygame.draw.rect(screen, spec.trim, start_rect, 3, border_radius=8)
    start_text = font.render("START", True, (6, 16, 22) if hover else (255, 255, 255))
    screen.blit(start_text, start_text.get_rect(center=start_rect.center))

    cards.clear()
    card_w = 180
    gap = 18
    start_x = WIDTH / 2 - (len(FIGHTERS) * card_w + (len(FIGHTERS) - 1) * gap) / 2
    for i, fighter in enumerate(FIGHTERS):
        rect = pygame.Rect(start_x + i * (card_w + gap), 542, card_w, 110)
        cards.append(rect)
        pygame.draw.rect(screen, (7, 12, 19), rect, border_radius=8)
        pygame.draw.rect(screen, fighter.trim if i == selected else (72, 104, 117), rect, 4 if i == selected else 2, border_radius=8)
        screen.blit(font.render(fighter.name, True, (255, 255, 255)), (rect.x + 22, rect.y + 28))
        screen.blit(small_font.render(fighter.title.upper(), True, (168, 185, 201)), (rect.x + 22, rect.y + 62))
    return start_rect


def main():
    pygame.init()
    pygame.display.set_caption("Venom Arena Python")
    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    clock = pygame.time.Clock()
    font_big = pygame.font.SysFont("arial", 64, bold=True)
    font = pygame.font.SysFont("arial", 26, bold=True)
    small_font = pygame.font.SysFont("arial", 16, bold=True)

    selected = 0
    rival_index = 1
    player = None
    rival = None
    projectiles = []
    clouds = []
    particles = []
    cards = []
    game_state = "select"
    round_time = 0
    winner = None
    paused = False

    def start_match():
        nonlocal player, rival, rival_index, projectiles, clouds, particles, round_time, winner, paused, game_state
        choices = [i for i in range(len(FIGHTERS)) if i != selected]
        rival_index = random.choice(choices)
        player = Fighter(FIGHTERS[selected], 390, 260)
        rival = Fighter(FIGHTERS[rival_index], 890, 260, bot=True)
        projectiles = []
        clouds = []
        particles = []
        round_time = 0
        winner = None
        paused = False
        game_state = "fight"
        spawn_burst(particles, 390, 270, FIGHTERS[selected].trim, 24, 0.9)
        spawn_burst(particles, 890, 270, FIGHTERS[rival_index].trim, 24, 0.9)

    running = True
    while running:
        dt = min(clock.tick(FPS) / 1000, 0.033)
        pressed = {}
        mouse_clicked = False
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == pygame.KEYDOWN:
                pressed[event.key] = True
            elif event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
                mouse_clicked = True

        keys = pygame.key.get_pressed()
        mouse_pos = pygame.mouse.get_pos()

        if game_state == "select":
            if pressed.get(pygame.K_RIGHT) or pressed.get(pygame.K_d):
                selected = (selected + 1) % len(FIGHTERS)
            if pressed.get(pygame.K_LEFT) or pressed.get(pygame.K_a):
                selected = (selected - 1) % len(FIGHTERS)
            if pressed.get(pygame.K_RETURN) or pressed.get(pygame.K_SPACE):
                start_match()
            if mouse_clicked:
                for index, card in enumerate(cards):
                    if card.collidepoint(mouse_pos):
                        selected = index
                if "start_rect" in locals() and start_rect.collidepoint(mouse_pos):
                    start_match()

        elif game_state == "fight":
            if pressed.get(pygame.K_p) or pressed.get(pygame.K_ESCAPE):
                paused = not paused
            if pressed.get(pygame.K_r):
                start_match()
            if not paused:
                round_time += dt
                p_input = player_input(keys, pressed)
                r_input = ai_input(rival, player, dt)
                update_fighter(player, p_input, rival, dt, projectiles, clouds, particles)
                update_fighter(rival, r_input, player, dt, projectiles, clouds, particles)
                resolve_light(player, rival, particles)
                resolve_light(rival, player, particles)
                update_projectiles(projectiles, clouds, particles, player, rival, dt)
                update_clouds(clouds, particles, [player, rival], dt)
                update_particles(particles, dt)
                check_blast_zone(player, particles)
                check_blast_zone(rival, particles)
                if player.stocks <= 0 or rival.stocks <= 0:
                    winner = player if player.stocks > 0 else rival
                    game_state = "over"

        elif game_state == "over":
            update_particles(particles, dt)
            if pressed.get(pygame.K_RETURN) or pressed.get(pygame.K_SPACE):
                start_match()
            if pressed.get(pygame.K_BACKSPACE) or pressed.get(pygame.K_ESCAPE):
                game_state = "select"

        draw_background(screen, pygame.time.get_ticks() / 1000)
        if game_state == "select":
            update_particles(particles, dt)
            draw_particles(screen, particles)
            start_rect = draw_select(screen, font_big, font, small_font, selected, mouse_pos, cards)
        else:
            draw_platforms(screen)
            draw_clouds(screen, clouds)
            draw_projectiles(screen, projectiles, pygame.time.get_ticks() / 1000)
            draw_particles(screen, particles)
            draw_fighter(screen, player, pygame.time.get_ticks() / 1000)
            draw_fighter(screen, rival, pygame.time.get_ticks() / 1000)
            draw_hud(screen, font, small_font, player, rival, round_time)
            if paused:
                overlay = pygame.Surface((WIDTH, HEIGHT), pygame.SRCALPHA)
                overlay.fill((3, 8, 12, 160))
                screen.blit(overlay, (0, 0))
                pause_text = font_big.render("PAUSED", True, (255, 255, 255))
                screen.blit(pause_text, pause_text.get_rect(center=(WIDTH / 2, HEIGHT / 2)))
            if game_state == "over":
                overlay = pygame.Surface((WIDTH, HEIGHT), pygame.SRCALPHA)
                overlay.fill((3, 8, 12, 168))
                screen.blit(overlay, (0, 0))
                text = font_big.render(f"{winner.spec.name} WINS", True, winner.spec.trim)
                screen.blit(text, text.get_rect(center=(WIDTH / 2, 270)))
                hint = font.render("Enter: rematch    Backspace: select", True, (246, 251, 255))
                screen.blit(hint, hint.get_rect(center=(WIDTH / 2, 325)))

        pygame.display.flip()

    pygame.quit()


if __name__ == "__main__":
    main()
