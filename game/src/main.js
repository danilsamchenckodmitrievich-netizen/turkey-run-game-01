// Turkey Run boot and game loop: title → play → paused → over, with fixed
// 1/60 s steps, keyboard + mouse controls, synthesised sound and a best score.
// ?seed=N fixes the run. ?shot=title|play|end stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for screenshots.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CORN, EVENT_ESCAPED, EVENT_FEATHER, EVENT_HIT, EVENT_OVER, EVENT_SPOTTED } from './world.js';
import { ACTION_CONFIRM, ACTION_DUCK, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, BUTTON_RECTS, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const RESTART_LOCKOUT_MS = 800;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage off: best lasts this visit */ }
}
function announce(text) { if (status) status.textContent = text; }

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let muted = false;
  let overAt = 0; // restart lockout: ignore input right after the run ends
  let wasDucking = false;

  function clickIn(rect) {
    const c = input.peekClick();
    return !!c && c.x >= rect.x && c.x <= rect.x + rect.w && c.y >= rect.y && c.y <= rect.y + rect.h;
  }
  function consumeClickIn(rect) {
    if (!clickIn(rect)) return false;
    input.consumeClick();
    return true;
  }
  function drainClicks() { while (input.consumeClick()) { /* stale clicks never leak into the next screen */ } }

  function startRun() {
    input.clear(); // no queued jump/duck/confirm survives into the new run
    accumulator = 0;
    last = performance.now();
    world.reset();
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.gobble();
    audio.startMusic();
    announce('The turkey is running! Jump the ovens, duck the knives.');
  }
  function endRun(escaped) {
    input.clear(); // the press that killed the turkey must not restart the run
    overAt = performance.now();
    screen = SCREEN_OVER;
    audio.stopMusic();
    if (escaped) audio.escaped(); else audio.caught();
    const finalScore = Math.floor(world.state.score);
    if (finalScore > best) { best = finalScore; saveBest(best); }
    announce(escaped ? `Escaped! Score ${finalScore}.` : `Caught! Score ${finalScore}. Press Space to run again.`);
  }
  function handleEvents(events) {
    if (events & EVENT_HIT) audio.hit();
    if (events & EVENT_CORN) audio.corn();
    if (events & EVENT_FEATHER) audio.feather();
    if (events & EVENT_SPOTTED) audio.spotted();
    if (events & EVENT_ESCAPED) endRun(true);
    else if (events & EVENT_OVER) endRun(false);
  }
  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    if (input.consume(ACTION_MUTE)) { muted = audio.toggleMute(); announce(muted ? 'Sound off.' : 'Sound on.'); }
    if (screen === SCREEN_TITLE) {
      world.step(dt, { jump: false, duck: false });
      // Space / ↑ starts the run too, but startRun() clears the input, so
      // the press is consumed as "start" and never queues a jump.
      if (input.consume(ACTION_CONFIRM) || input.consume(ACTION_JUMP) || consumeClickIn(BUTTON_RECTS[0])) startRun();
      else drainClicks();
    } else if (screen === SCREEN_PLAY) {
      if (input.consume(ACTION_PAUSE)) { screen = SCREEN_PAUSED; audio.stopMusic(); input.clear(); announce('Paused.'); }
      else {
        const jumpPressed = input.consume(ACTION_JUMP);
        if (jumpPressed) audio.jump();
        const ducking = input.held.duck;
        // Duck sound is edge-triggered: once when ducking starts, not
        // ~60 oscillators a second while the key is held.
        if (ducking && !wasDucking && world.state.turkey.grounded) audio.duck();
        wasDucking = ducking;
        accumulator += dt;
        let jumpQueued = jumpPressed;
        while (accumulator >= STEP) {
          const events = world.step(STEP, { jump: jumpQueued, duck: ducking });
          jumpQueued = false;
          accumulator -= STEP;
          handleEvents(events);
          if (screen !== SCREEN_PLAY) break;
        }
      }
    } else if (screen === SCREEN_PAUSED) {
      if (input.consume(ACTION_PAUSE) || input.consume(ACTION_CONFIRM) || input.consume(ACTION_JUMP) || input.consumeClick()) {
        screen = SCREEN_PLAY; audio.startMusic(); last = performance.now();
        input.clear(); // resuming must not jump or duck on the first frame
        announce('Back to running! Jump the ovens, duck the knives.');
      }
    } else if (screen === SCREEN_OVER) {
      // ~800 ms lockout after the run ends: the dying jump / click that
      // killed the turkey cannot instantly restart the run — and a press
      // made DURING the lockout is discarded, not left to fire later.
      if (performance.now() - overAt >= RESTART_LOCKOUT_MS) {
        if (input.consume(ACTION_CONFIRM) || input.consume(ACTION_JUMP) || consumeClickIn(BUTTON_RECTS[1])) startRun();
        else drainClicks();
      } else { input.consume(ACTION_CONFIRM); input.consume(ACTION_JUMP); drainClicks(); }
    }
    renderer.draw(world.state, screen, best, muted);
    requestAnimationFrame(frame);
  }
  announce('Turkey Run. Press Space or click to start the escape.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
