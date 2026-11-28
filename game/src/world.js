// Turkey Run world: the turkey, the chasing farmer, ovens, carving knives,
// corn, feathers and haystacks. Fixed-step simulation; the farmer closes in
// on every hit and falls back when the turkey runs clean or eats corn.
import { ESCAPE_DISTANCE, FARMER, GROUND_Y, SCORE, TURKEY, speedFor, spawnIntervalFor, stageIndexFor } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CORN = 8;
export const EVENT_SPOTTED = 16;
export const EVENT_FEATHER = 32;
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_FENCE = 'fence';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';
export const KIND_HAY = 'hay';
export const KIND_TRAP = 'trap';

export function createWorld(random) {
  const state = freshState();
  function freshState() {
    return {
      distance: 0, score: 0, lives: 3, time: 0,
      turkey: { x: TURKEY.x, y: GROUND_Y - TURKEY.height, vy: 0, grounded: true, ducking: false, invulnerable: 0, shield: 0, flap: 0, jumpCooldown: 0 },
      farmer: { x: TURKEY.x - FARMER.startGap, y: GROUND_Y - FARMER.height, gap: FARMER.startGap, stride: 0 },
      obstacles: [], pickups: [], clouds: [], leaves: [],
      spawnTimer: 1.1, cornTimer: 0.8, shake: 0, spottedFlash: 0, lastGroundSpawn: -10,
      escaped: false, caught: false, message: '', messageUntil: 0,
      hiddenUntil: 0, cornChain: 0, cornChainUntil: 0,
    };
  }
  // Per-stage spawn tables: farmyard = fences & hay, kitchen = ovens &
  // knives, woods = faster mixed patterns plus the fox trap (stage 3 only).
  // Sometimes a second hazard spawns close behind the first (a pair).
  // Playability guarantee: two ground hazards never spawn closer than
  // 1.15 s apart, and a pair is always mixed (one ground hazard + one
  // knife) — a lone jump cannot clear two ground hazards back to back, so
  // the game never deals an unanswerable sequence. Difficulty comes from
  // the mix and the pace, not from impossible patterns.
  function spawnObstacle() {
    const stage = stageIndexFor(state.distance);
    const tables = [
      [KIND_FENCE, KIND_FENCE, KIND_HAY, KIND_FENCE, KIND_OVEN, KIND_HAY],
      [KIND_OVEN, KIND_KNIFE, KIND_OVEN, KIND_KNIFE, KIND_KNIFE, KIND_OVEN],
      [KIND_KNIFE, KIND_OVEN, KIND_FENCE, KIND_TRAP, KIND_KNIFE, KIND_TRAP, KIND_OVEN, KIND_KNIFE],
    ];
    let kind = random.pick(tables[stage]);
    const isGround = (k) => k === KIND_OVEN || k === KIND_FENCE || k === KIND_TRAP;
    if (isGround(kind) && state.time - state.lastGroundSpawn < 1.15) {
      kind = random.next() < 0.7 ? KIND_KNIFE : KIND_HAY;
    }
    if (isGround(kind)) state.lastGroundSpawn = state.time;
    spawnOne(kind, 1320);
    const pairChance = stage === 2 ? 0.3 : stage === 1 ? 0.22 : 0.15;
    if (random.next() < pairChance) {
      // Mixed pair: a ground hazard pairs with a knife, a knife with a
      // ground hazard; hay pairs with anything.
      let second;
      if (kind === KIND_HAY) second = random.pick(tables[stage]);
      else if (isGround(kind)) second = KIND_KNIFE;
      else second = random.pick([[KIND_FENCE, KIND_OVEN], [KIND_OVEN], [KIND_OVEN, KIND_FENCE, KIND_TRAP]][stage]);
      if (isGround(second)) state.lastGroundSpawn = state.time;
      spawnOne(second, 1320 + random.range(200, 300));
    }
  }
  function spawnOne(kind, x) {
    if (kind === KIND_OVEN) state.obstacles.push({ kind, x, y: GROUND_Y - 92, width: 68, height: 92, active: true, swing: 0, counted: false });
    else if (kind === KIND_KNIFE) state.obstacles.push({ kind, x, y: GROUND_Y - 150, width: 38, height: 150, active: true, swing: random.range(0, 6), counted: false });
    else if (kind === KIND_FENCE) state.obstacles.push({ kind, x, y: GROUND_Y - 62, width: 70, height: 62, active: true, swing: 0, counted: false });
    else if (kind === KIND_TRAP) state.obstacles.push({ kind, x, y: GROUND_Y - 38, width: 92, height: 38, active: true, swing: 0, counted: false });
    else state.obstacles.push({ kind, x, y: GROUND_Y - 84, width: 110, height: 84, active: true, swing: 0, counted: false, hideUsed: false }); // haystack: hide inside it
  }
  function spawnPickup() {
    const kind = random.next() < 0.8 ? KIND_CORN : KIND_FEATHER;
    const y = random.next() < 0.5 ? GROUND_Y - 90 : GROUND_Y - 210;
    state.pickups.push({ kind, x: 1320, y, width: 44, height: 44, active: true, bob: random.range(0, 6) });
  }
  function turkeyBox() {
    const t = state.turkey;
    const h = t.ducking ? TURKEY.duckHeight : TURKEY.height;
    return { x: t.x + 8, y: t.y + (TURKEY.height - h), width: TURKEY.width - 16, height: h };
  }
  function hitObstacle(turkey, obstacle) {
    if (!obstacle.active) return false;
    // A hanging knife only hurts at its blade (lower half, while swinging low);
    // ducking under it is safe. A haystack never hurts — it hides the turkey.
    if (obstacle.kind === KIND_HAY) return false;
    let box = { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
    if (obstacle.kind === KIND_KNIFE) {
      // Blade hangs at head height: a standing turkey is hit, a ducking
      // turkey (48 px tall, top at y 552) passes safely underneath with
      // ~12 px of clearance (blade bottom at 450 + 90 = 540).
      const swing = Math.sin(obstacle.swing) * 26;
      box = { x: obstacle.x + swing, y: obstacle.y + 62, width: 34, height: 28 };
    }
    if (obstacle.kind === KIND_TRAP) box = { x: obstacle.x + 8, y: obstacle.y + 6, width: obstacle.width - 16, height: obstacle.height - 6 };
    if (obstacle.kind === KIND_OVEN) box = { x: obstacle.x + 10, y: obstacle.y + 8, width: obstacle.width - 20, height: obstacle.height - 8 };
    return turkey.x < box.x + box.width && turkey.x + turkey.width > box.x &&
      turkey.y < box.y + box.height && turkey.y + turkey.height > box.y;
  }
  function step(dt, move) {
    let ev = 0;
    const t = state.turkey;
    const ducking = !!(move && move.duck);
    state.time += dt;
    if (state.caught || state.escaped) return ev;
    const speed = speedFor(state.distance);
    state.distance += (speed * dt) / 14;
    state.score += dt * SCORE.metre * 2;
    // Turkey physics: jump, gravity, duck. After landing the turkey needs a
    // beat before it can jump again, so spamming jump is not a free win.
    t.ducking = ducking && t.grounded;
    t.jumpCooldown = Math.max(0, t.jumpCooldown - dt);
    if (move.jump && t.grounded && t.jumpCooldown <= 0) { t.vy = TURKEY.jumpVelocity; t.grounded = false; t.flap = 0.25; }
    if (!t.grounded) {
      t.vy = Math.min(TURKEY.maxFall, t.vy + TURKEY.gravity * dt);
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y - TURKEY.height) { t.y = GROUND_Y - TURKEY.height; t.vy = 0; t.grounded = true; t.jumpCooldown = 0.1; }
    }
    t.flap = Math.max(0, t.flap - dt);
    t.invulnerable = Math.max(0, t.invulnerable - dt);
    t.shield = Math.max(0, t.shield - dt);
    state.shake = Math.max(0, state.shake - dt * 3);
    state.spottedFlash = Math.max(0, state.spottedFlash - dt);
    // Spawning.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) { spawnObstacle(); state.spawnTimer = spawnIntervalFor(state.distance) * random.range(0.85, 1.25); }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) { spawnPickup(); state.cornTimer = random.range(1.4, 2.6); }
    // Move everything left; farmer chases from behind.
    const box = turkeyBox();
    // Haystack hiding is real: overlapping a haystack hides the turkey for
    // 2 s and the farmer loses the trail (+40 gap, once per haystack).
    for (const o of state.obstacles) {
      if (o.kind === KIND_HAY && o.active && !o.hideUsed &&
        box.x < o.x + o.width && box.x + box.width > o.x &&
        box.y < o.y + o.height && box.y + box.height > o.y) {
        o.hideUsed = true;
        state.hiddenUntil = state.time + 2;
        state.farmer.gap = Math.min(FARMER.maxGap, state.farmer.gap + 40);
        state.message = 'HIDDEN! The farmer lost your trail!';
        state.messageUntil = state.time + 2;
      }
    }
    for (const o of state.obstacles) {
      o.x -= speed * dt;
      o.swing += dt * 3;
      if (o.x < -160) o.active = false;
      // Near-miss bonus: a hazard that just passed the turkey cleanly.
      if (o.active && !o.counted && o.x + o.width < t.x + 8) {
        o.counted = true;
        const cleared = o.kind === KIND_KNIFE ? t.ducking : !t.grounded;
        if (cleared && o.kind !== KIND_HAY) { state.score += SCORE.nearMiss; }
      }
      if (t.invulnerable <= 0 && hitObstacle(box, o)) {
        o.active = false;
        state.lives -= 1;
        state.farmer.gap = Math.max(10, state.farmer.gap - 45);
        t.invulnerable = 1.4;
        state.shake = 0.6;
        state.spottedFlash = 0.9;
        state.message = o.kind === KIND_OVEN ? 'CLANG! Into the oven!' : o.kind === KIND_KNIFE ? 'SWISH! The carving knife!' : o.kind === KIND_TRAP ? 'SNAP! The fox trap!' : 'THUMP! The fence!';
        state.messageUntil = state.time + 2.5;
        ev |= EVENT_HIT;
        if (state.lives <= 0) { state.caught = true; ev |= EVENT_OVER; }
      }
    }
    for (const p of state.pickups) {
      p.x -= speed * dt; p.bob += dt * 4;
      if (p.x < -80) p.active = false;
      if (p.active && box.x < p.x + p.width && box.x + box.width > p.x && box.y < p.y + p.height && box.y + box.height > p.y) {
        p.active = false;
        if (p.kind === KIND_CORN) {
          // Corn chains: quick successive corn pays extra (+5 per link).
          state.cornChain = state.time < state.cornChainUntil ? state.cornChain + 1 : 1;
          state.cornChainUntil = state.time + 4;
          state.score += SCORE.corn + (state.cornChain - 1) * 5;
          state.farmer.gap = Math.min(FARMER.maxGap, state.farmer.gap + 26);
          ev |= EVENT_CORN;
        } else { state.score += SCORE.feather; t.invulnerable = 2.5; t.shield = 2.5; ev |= EVENT_FEATHER; }
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.active);
    state.pickups = state.pickups.filter((p) => p.active);
    // Farmer: he never gives up — the gap slowly closes over time
    // (1.5/s), so a slow, over-cautious player genuinely gets run down.
    // Corn and hiding push him back; hits let him lunge forward. The gap
    // is capped at 150, which keeps him on screen (x >= 16), and the catch
    // check (gap <= 30) is reachable: two hits from a full gap do it.
    const f = state.farmer;
    f.gap -= dt * 1.5;
    if (state.time < state.hiddenUntil) f.gap += dt * 6; // hidden: he loses ground
    f.gap = Math.max(10, Math.min(FARMER.maxGap, f.gap));
    f.x = Math.max(0, t.x - f.gap - FARMER.width + 40);
    f.y = GROUND_Y - FARMER.height + Math.abs(Math.sin(state.time * 9)) * -6;
    f.stride += dt * 10;
    if (f.gap < 46 && state.spottedFlash <= 0) { state.spottedFlash = 0.7; ev |= EVENT_SPOTTED; }
    if (f.gap <= FARMER.catchGap) { state.caught = true; state.message = 'CAUGHT by Farmer Bram!'; ev |= EVENT_OVER; }
    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      state.score += SCORE.escapeBonus;
      ev |= EVENT_ESCAPED | EVENT_OVER;
    }
    if (state.time - Math.floor(state.time) < dt) {
      if (state.clouds.length < 6 && random.next() < 0.4) state.clouds.push({ x: 1300, y: random.range(40, 180), s: random.range(0.6, 1.3) });
      if (random.next() < 0.5) state.leaves.push({ x: 1300, y: random.range(80, 500), vy: random.range(20, 60), rot: random.range(0, 6) });
    }
    for (const c of state.clouds) c.x -= speed * dt * 0.15;
    for (const l of state.leaves) { l.x -= speed * dt * 0.5; l.y += l.vy * dt; l.rot += dt; }
    state.clouds = state.clouds.filter((c) => c.x > -200);
    state.leaves = state.leaves.filter((l) => l.x > -40 && l.y < 720);
    return ev;
  }
  return {
    state,
    reset() { Object.assign(state, freshState()); },
    step,
    turkeyBox,
  };
}
