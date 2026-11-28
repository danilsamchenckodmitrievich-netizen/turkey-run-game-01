// Keyboard + mouse input. Jump: Space / ArrowUp / W / click (upper half).
// Duck / slide: ArrowDown / S / click (lower half). Confirm / restart: Enter
// ONLY, or a click on a button (START / RUN AGAIN). Pause: P. Mute: M.
// Jump keys and canvas clicks NEVER press CONFIRM: a stale CONFIRM used to
// auto-restart the CAUGHT screen and to queue a jump on the first frame.
// Pointer-up always releases held jump/duck, so a click can never latch duck.
export const ACTION_JUMP = 'jump';
export const ACTION_DUCK = 'duck';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

// Button rects in 1280x720 canvas space (shared with render.js): clicks
// inside one are a button click, never a jump/duck press.
export const BUTTON_RECTS = [
  { x: 480, y: 470, w: 320, h: 58 }, // title START
  { x: 480, y: 452, w: 320, h: 58 }, // over RUN AGAIN
];

export function createInput(canvas) {
  const held = { jump: false, duck: false };
  const pressed = new Set();
  const clicks = [];
  function press(action) { pressed.add(action); held[action] = true; }
  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }
  function inButton(p) {
    return BUTTON_RECTS.some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  }
  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') { press(ACTION_JUMP); event.preventDefault(); }
    else if (key === 'ArrowDown' || key === 's' || key === 'S') { press(ACTION_DUCK); event.preventDefault(); }
    else if (key === 'Enter') press(ACTION_CONFIRM);
    else if (key === 'p' || key === 'P' || key === 'Escape') press(ACTION_PAUSE);
    else if (key === 'm' || key === 'M') press(ACTION_MUTE);
  }
  function onKeyUp(event) {
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') held.jump = false;
    if (key === 'ArrowDown' || key === 's' || key === 'S') held.duck = false;
  }
  function onPointerDown(event) {
    event.preventDefault();
    const p = canvasPos(event);
    clicks.push(p);
    if (inButton(p)) return; // button click: main handles it as CONFIRM; no jump/duck
    if (p.y > 720 * 0.62) press(ACTION_DUCK); else press(ACTION_JUMP);
  }
  function releasePointer() { held.jump = false; held.duck = false; }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('pointerleave', releasePointer);
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('blur', releasePointer);
  return {
    held,
    consume(action) {
      if (!pressed.has(action)) return false;
      pressed.delete(action);
      return true;
    },
    consumeClick() { return clicks.shift() || null; },
    peekClick() { return clicks[0] || null; },
    clear() { pressed.clear(); held.jump = false; held.duck = false; clicks.length = 0; },
  };
}
