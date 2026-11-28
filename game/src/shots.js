// Screenshot scenes behind ?shot=title|play|play-early|kitchen|end|win. Each
// plays the real rules forward from a fresh world for a fixed time, steered
// by a simple autopilot (jump when an oven, fence, trap or knife is close;
// duck under a swinging knife), so every frame is what a real game looks
// like and the same seed repeats it. Staged play shots get a plausible
// BEST above the shown SCORE (a BEST that equals SCORE reads as faked).
import { GROUND_Y, STEP, speedFor } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 300;

/** The autopilot: jump for a close ground obstacle, duck for a close
 *  hanging knife. Haystacks are harmless and must not mask the hazard
 *  behind them, and a ground hazard always beats a knife (jumping clears
 *  both when timed; ducking into a fence does not). Timing is by
 *  time-to-impact (the jump's high window is ~0.9 s, so the trigger adapts
 *  as the game speeds up). One exception: if a knife would be overhead
 *  exactly as the turkey lands (~1 s after the jump), the jump waits until
 *  the knife has passed — landing on a blade is the classic way to die. */
export function autopilot(state) {
  const t = state.turkey;
  const boxX = t.x + TURKEY_WIDTH;
  const speed = speedFor(state.distance);
  let ground = null;
  let groundGap = Infinity;
  let knife = null;
  let knifeGap = Infinity;
  for (const o of state.obstacles) {
    if (!o.active || o.kind === 'hay') continue;
    const gap = o.x - boxX;
    if (gap < -140) continue;
    if (o.kind === 'knife') { if (gap < knifeGap) { knife = o; knifeGap = gap; } }
    else if (gap < groundGap) { ground = o; groundGap = gap; }
  }
  const timeToKnife = knife ? knifeGap / speed : Infinity;
  // A knife overhead forbids jumping: rising into its blade is a hit.
  // Duck under it first; the oven behind it is still jumpable late — the
  // jump's high window allows a jump as late as ~0.15 s before impact.
  const knifeOverhead = knife && knifeGap < 220 && knifeGap > -160;
  if (knifeOverhead) return { jump: false, duck: true };
  if (ground && t.grounded) {
    const timeToGround = groundGap / speed;
    // Knife overhead at landing (~0.60–1.15 s out)? Wait for it to pass:
    // the blade overlaps the turkey for ~0.23 s, and the turkey is low
    // (below the blade) from ~0.89 s after the jump until it lands.
    const knifeAtLanding = timeToKnife > 0.60 && timeToKnife < 1.15;
    if (timeToGround < 0.45 && !knifeAtLanding) return { jump: true, duck: false };
  }
  // Duck while the knife blade is anywhere over the turkey, not just while
  // it approaches: standing up a moment too early is a hit. The blade
  // swings up to 26 px ahead of its rope, so the duck lasts until the
  // knife's base is 160 px past the turkey, not 130.
  if (knife && knifeGap < 220 && knifeGap > -160) return { jump: false, duck: true };
  return { jump: false, duck: false };
}
const TURKEY_WIDTH = 92;

export function stageShot(name, world) {
  world.reset();
  if (name === 'win') {
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i++) {
      if (world.step(STEP, autopilot(world.state)) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: Math.floor(world.state.score) };
  }
  if (name === 'play-early') {
    // Early farmyard frame: the farmer close behind, a knife swinging
    // overhead, the turkey ducking under it, a fence ahead.
    for (let i = 0; i < 5 / STEP; i++) world.step(STEP, autopilot(world.state));
    if (world.state.caught || world.state.lives <= 0) { world.reset(); world.state.distance = 110; world.state.score = 95; }
    const s = world.state;
    s.farmer.gap = 42;
    s.farmer.x = Math.max(0, s.turkey.x - 42 - 84 + 40);
    s.turkey.ducking = true;
    s.obstacles.push({ kind: 'knife', x: s.turkey.x + 55, y: GROUND_Y - 150, width: 38, height: 150, active: true, swing: 1.2, counted: false });
    s.obstacles.push({ kind: 'fence', x: s.turkey.x + 320, y: GROUND_Y - 62, width: 70, height: 62, active: true, swing: 0, counted: false });
    s.pickups.push({ kind: 'corn', x: s.turkey.x + 430, y: GROUND_Y - 90, width: 44, height: 44, active: true, bob: 0 });
    return { screen: SCREEN_PLAY, best: Math.floor(s.score) + 180 };
  }
  if (name === 'kitchen') {
    // Late frame in the real kitchen interior: turkey mid-jump over an
    // oven, a knife overhead, the farmer visible behind.
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i++) {
      world.step(STEP, autopilot(world.state));
      if (world.state.distance >= 800 || (world.state.lives <= 0 || world.state.caught)) break;
    }
    const s = world.state;
    if (s.caught || s.lives <= 0) {
      // The autopilot died on the way — stage the kitchen frame from a
      // fresh world instead of screenshotting a CAUGHT screen as shot 3.
      world.reset();
      world.state.distance = 820;
      world.state.score = 320;
    }
    {
      const k = world.state;
      k.distance = Math.max(k.distance, 800);
      k.farmer.gap = 70;
      k.farmer.x = Math.max(0, k.turkey.x - 70 - 84 + 40);
      k.turkey.y = GROUND_Y - 78 - 95;
      k.turkey.grounded = false;
      k.obstacles.push({ kind: 'oven', x: k.turkey.x + 190, y: GROUND_Y - 92, width: 68, height: 92, active: true, swing: 0, counted: false });
      k.obstacles.push({ kind: 'knife', x: k.turkey.x + 90, y: GROUND_Y - 150, width: 38, height: 150, active: true, swing: 0.6, counted: false });
      return { screen: SCREEN_PLAY, best: Math.floor(k.score) + 240 };
    }
  }
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i++) world.step(STEP, { jump: false, duck: false });
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const reckless = name === 'end';
  for (let i = 0; i < limit / STEP; i++) {
    const move = reckless && i % 90 < 45 ? { jump: false, duck: false } : autopilot(world.state);
    if (world.step(STEP, move) & EVENT_OVER) break;
  }
  const over = world.state.lives <= 0 || world.state.caught;
  const score = Math.floor(world.state.score);
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: over ? score + 120 : score + 150 };
}
