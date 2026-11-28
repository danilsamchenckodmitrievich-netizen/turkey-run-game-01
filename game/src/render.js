// Turkey Run renderer: all art is drawn on canvas — an original autumn
// farmyard, barn, kitchen and woods, a plump turkey, Farmer Bram, a glowing
// oven and a swinging carving knife. No images are loaded.
import { ESCAPE_DISTANCE, FARMER, GROUND_Y, TURKEY, VIEW, stageFor, stageIndexFor } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = VIEW.width * dpr;
    canvas.height = VIEW.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Letterbox: keep the 16:9 scene undistorted at any window size.
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
    canvas.style.left = `${Math.floor((window.innerWidth - VIEW.width * scale) / 2)}px`;
    canvas.style.top = `${Math.floor((window.innerHeight - VIEW.height * scale) / 2)}px`;
  }
  fit();
  window.addEventListener('resize', fit);

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function text(str, x, y, size, color, align, weight) {
    ctx.fillStyle = color;
    ctx.font = `${weight || 800} ${size}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }
  // Caption over a busy background: dark outline so clouds/sun can't swallow it.
  function caption(str, x, y, size, color, align, weight) {
    ctx.font = `${weight || 800} ${size}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(43,26,14,0.9)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }
  function drawCloud(x, y, s) {
    ctx.fillStyle = 'rgba(255,250,235,0.92)';
    ctx.beginPath();
    ctx.ellipse(x, y, 46 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 30 * s, y + 6 * s, 30 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 32 * s, y + 6 * s, 32 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawTurkey(x, y, opts) {
    const duck = opts.duck;
    const flap = opts.flap > 0 ? -0.5 : Math.sin(opts.time * 10) * 0.12;
    const h = duck ? 48 : 78;
    ctx.save();
    ctx.translate(x, y + (78 - h));
    if (opts.invulnerable > 0 && Math.floor(opts.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    // Tail feathers
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(18, 34);
      ctx.rotate(i * 0.42 + flap * 0.4);
      ctx.fillStyle = ['#b5651d', '#d2691e', '#8b4513', '#cd853f', '#a0522d'][i + 2];
      ctx.beginPath(); ctx.ellipse(-16, -22, 10, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Body
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.ellipse(52, 48, 42, h * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9c6644';
    ctx.beginPath(); ctx.ellipse(56, 52, 30, h * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    // Wing
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath(); ctx.ellipse(48, 46, 24, 14, flap, 0, Math.PI * 2); ctx.fill();
    // Head + wattle + beak
    ctx.fillStyle = '#6b4226';
    ctx.beginPath(); ctx.arc(88, 16, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9381e';
    ctx.beginPath(); ctx.ellipse(88, 30, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4a259';
    ctx.beginPath(); ctx.moveTo(100, 12); ctx.lineTo(118, 18); ctx.lineTo(100, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(92, 11, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(93, 11, 2.2, 0, Math.PI * 2); ctx.fill();
    // Legs
    ctx.strokeStyle = '#e07b39'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const run = Math.sin(opts.time * 14) * 10;
    ctx.beginPath(); ctx.moveTo(44, 74); ctx.lineTo(44 + run, 88); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(62, 74); ctx.lineTo(62 - run, 88); ctx.stroke();
    ctx.restore();
  }
  function drawFarmer(x, y, time, gap) {
    ctx.save();
    ctx.translate(Math.max(0, x), y);
    const stride = Math.sin(time * 10) * 8;
    // Legs
    ctx.strokeStyle = '#3b2f2f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(30, 78); ctx.lineTo(30 + stride, 112); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(52, 78); ctx.lineTo(52 - stride, 112); ctx.stroke();
    // Overalls + shirt
    ctx.fillStyle = '#c0392b'; ctx.fillRect(14, 34, 54, 48);
    ctx.fillStyle = '#2c5d8a'; ctx.fillRect(18, 52, 46, 30);
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(41, 20, 16, 0, Math.PI * 2); ctx.fill();
    // Straw hat
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.ellipse(41, 8, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(27, -6, 28, 14);
    // Beard + angry eyes
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath(); ctx.ellipse(41, 30, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(35, 18, 2.4, 0, Math.PI * 2); ctx.arc(47, 18, 2.4, 0, Math.PI * 2); ctx.fill();
    // Reaching arm
    ctx.strokeStyle = '#f1c27d'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(62, 44); ctx.lineTo(86, 30 + Math.sin(time * 6) * 5); ctx.stroke();
    if (gap < 60) { text('!', 96, 6, 34, '#d9381e', 'center', 900); }
    ctx.restore();
  }
  function drawOven(o) {
    ctx.save();
    ctx.translate(o.x, o.y);
    // A real oven: body on short legs, control panel with knobs on top,
    // a glowing door window with a handle bar above it.
    ctx.fillStyle = '#2e2e3a';
    ctx.fillRect(6, 88, 8, 6); ctx.fillRect(54, 88, 8, 6);
    ctx.fillStyle = '#3d3d4d'; roundRect(0, 0, 68, 92, 10); ctx.fill();
    ctx.fillStyle = '#55556a'; roundRect(0, 0, 68, 20, 10); ctx.fill();
    ctx.fillStyle = '#3d3d4d'; ctx.fillRect(0, 12, 68, 10);
    ctx.fillStyle = '#ffd23f';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(16 + i * 18, 10, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(8, 26, 52, 5); // handle bar
    ctx.fillStyle = '#ff7b24';
    roundRect(8, 36, 52, 44, 6); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(24 + Math.sin(o.swing * 0.4) * 6, 58, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(46, 58, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2;
    roundRect(8, 36, 52, 44, 6); ctx.stroke();
    ctx.restore();
  }
  function drawKnife(o) {
    const swing = Math.sin(o.swing) * 26;
    ctx.save();
    ctx.translate(o.x + swing, o.y);
    // Hangs from a wooden ceiling beam + iron hook: the rope now has
    // something above it. Wide blade, dark handle, swing arc hint.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(17, 62, 52, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = '#6b4226'; ctx.fillRect(-14, -150, 62, 12); // ceiling beam
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(17, -132, 8, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(17, -124); ctx.lineTo(17, 40); ctx.stroke();
    // Handle (dark wood, rivets) above the blade
    ctx.fillStyle = '#4a2c14';
    roundRect(2, 40, 30, 22, 5); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(10, 51, 2.5, 0, Math.PI * 2); ctx.arc(24, 51, 2.5, 0, Math.PI * 2); ctx.fill();
    // Big blade: wide, pointed, with a fuller line (hitbox y +62..+90)
    ctx.fillStyle = '#e8eef5';
    ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(34, 62); ctx.lineTo(30, 86); ctx.lineTo(17, 96); ctx.lineTo(4, 86); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#b8c2cc'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(17, 64); ctx.lineTo(17, 90); ctx.stroke();
    ctx.restore();
  }
  function drawBackground(state) {
    const stage = stageFor(state.distance);
    const stageIndex = stageIndexFor(state.distance);
    if (stageIndex === 1) {
      // Real kitchen interior: tiled wall, a window onto the yard, a wooden
      // table and floorboards — ovens belong here, not on outdoor dirt.
      ctx.fillStyle = '#e8d5b0'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = '#f3e6c8';
      for (let row = 0; row < 7; row++) for (let col = 0; col < 16; col++) {
        if ((row + col) % 2 === 0) ctx.fillRect(col * 80 + (row % 2) * 40 - 40, row * 64, 80, 64);
      }
      ctx.strokeStyle = 'rgba(120,90,50,0.35)'; ctx.lineWidth = 2;
      for (let row = 0; row <= 7; row++) { ctx.beginPath(); ctx.moveTo(0, row * 64); ctx.lineTo(VIEW.width, row * 64); ctx.stroke(); }
      for (let col = 0; col <= 16; col++) { ctx.beginPath(); ctx.moveTo(col * 80, 0); ctx.lineTo(col * 80, 448); ctx.stroke(); }
      // Window onto the farmyard
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(520, 60, 240, 190);
      ctx.fillStyle = '#aee2ff'; ctx.fillRect(532, 72, 216, 166);
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(700, 110, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7fb069'; ctx.fillRect(532, 190, 216, 48);
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(634, 72, 12, 166); ctx.fillRect(532, 148, 216, 12);
      // Hanging pots and a shelf
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(80, 120, 300, 14);
      ctx.fillStyle = '#3d3d4d';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(130 + i * 90, 168, 26, 0, Math.PI); ctx.fill(); ctx.fillRect(104 + i * 90, 134, 52, 8); }
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(940, 120, 260, 14);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(990, 108, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.arc(1070, 108, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8c15a'; ctx.beginPath(); ctx.arc(1150, 108, 16, 0, Math.PI * 2); ctx.fill();
      // Wooden table (mid-ground) and floorboards
      ctx.fillStyle = '#6b4226'; ctx.fillRect(180, 470, 420, 22); ctx.fillRect(200, 492, 18, 108); ctx.fillRect(560, 492, 18, 108);
      ctx.fillStyle = '#a9713f'; ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      for (let i = 0; i < 9; i++) ctx.fillRect(0, GROUND_Y + i * 14, VIEW.width, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, GROUND_Y, VIEW.width, 8);
      for (const l of state.leaves) {
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot);
        ctx.fillStyle = '#d2691e'; ctx.fillRect(-6, -3, 12, 6); ctx.restore();
      }
      return;
    }
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, stage.sky);
    grad.addColorStop(0.62, '#fde9c8');
    grad.addColorStop(1, '#e8b06a');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Sun
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(1120, 90, 44, 0, Math.PI * 2); ctx.fill();
    for (const c of state.clouds) drawCloud(c.x, c.y, c.s);
    // Distant hills / barn / trees
    ctx.fillStyle = stage.name.includes('WOODS') ? '#5b7d43' : '#a9713f';
    ctx.beginPath(); ctx.ellipse(240, 610, 420, 90, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(980, 610, 460, 110, 0, Math.PI, 0); ctx.fill();
    // Barn wraps smoothly: modulo over (screen + barn width) so it slides
    // off one side and re-enters the other instead of teleporting.
    const barnX = ((900 - state.distance * 24) % 1700 + 1700) % 1700 - 220;
    ctx.fillStyle = '#a93226';
    ctx.fillRect(barnX, 470, 150, 130);
    ctx.fillStyle = '#7b241c';
    ctx.beginPath(); ctx.moveTo(barnX - 10, 470); ctx.lineTo(barnX + 75, 410); ctx.lineTo(barnX + 160, 470); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde9c8'; ctx.fillRect(barnX + 58, 530, 34, 70);
    // Trees
    ctx.fillStyle = '#4a6b2f';
    for (let i = 0; i < 4; i++) {
      const tx = ((i * 340 - state.distance * 40) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath(); ctx.arc(tx, 500, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4226'; ctx.fillRect(tx - 7, 520, 14, 80);
      ctx.fillStyle = '#4a6b2f';
    }
    // Ground
    ctx.fillStyle = stage.ground; ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, GROUND_Y, VIEW.width, 8);
    ctx.fillStyle = '#c98f4e';
    for (let i = 0; i < 24; i++) {
      const gx = ((i * 97 - state.distance * 48) % 1350 + 1350) % 1350 - 40;
      ctx.fillRect(gx, GROUND_Y + 34 + (i % 3) * 26, 26, 5);
    }
    for (const l of state.leaves) {
      ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot);
      ctx.fillStyle = '#d2691e'; ctx.fillRect(-6, -3, 12, 6); ctx.restore();
    }
  }
  function drawHud(state, best, muted) {
    // Opaque bar: the sun must not show through behind BEST.
    ctx.fillStyle = '#2b1a0e';
    roundRect(16, 12, 1248, 64, 14); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.stroke();
    text(`SCORE  ${Math.floor(state.score)}`, 36, 44, 26, '#ffd23f', 'left');
    text(`DISTANCE  ${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`, 330, 44, 24, '#fff', 'left');
    text(stageFor(state.distance).name, 700, 44, 22, '#ffb703', 'left');
    let hearts = '';
    for (let i = 0; i < 3; i++) hearts += i < state.lives ? '♥ ' : '♡ ';
    text(hearts, 940, 44, 28, '#ff5d5d', 'left');
    if (state.turkey.shield > 0) text('🛡', 1020, 44, 24, '#7fb069', 'left');
    if (muted) text('🔇 MUTED', 1050, 44, 16, '#ccc', 'left');
    text(`BEST ${Math.floor(Math.max(best, state.score))}`, 1248, 44, 20, '#ffd23f', 'right');
    // Progress bar to freedom
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(16, 84, 1248, 12, 6); ctx.fill();
    ctx.fillStyle = '#7fb069';
    roundRect(16, 84, 1248 * Math.min(1, state.distance / ESCAPE_DISTANCE), 12, 6); ctx.fill();
    caption('🦃 → FREEDOM IN THE WOODS', 640, 112, 15, '#fff', 'center', 700);
    if (state.spottedFlash > 0) {
      ctx.fillStyle = `rgba(217,56,30,${state.spottedFlash * 0.28})`;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      caption('SPOTTED! RUN!', 640, 170, 34, '#d9381e', 'center', 900);
    }
    if (state.time < state.hiddenUntil) caption('HIDDEN IN THE HAY!', 640, 170, 26, '#7fb069', 'center', 900);
    if (state.message && state.time < (state.messageUntil || 0)) caption(state.message, 640, 210, 22, '#fff', 'center', 800);
  }
  function drawWorld(state) {
    drawBackground(state);
    for (const p of state.pickups) {
      ctx.save(); ctx.translate(p.x, p.y + Math.sin(p.bob) * 5);
      if (p.kind === 'corn') {
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath(); ctx.ellipse(22, 22, 16, 22, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2e7d32';
        ctx.beginPath(); ctx.ellipse(10, 38, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
        text('+10', 22, 22, 13, '#7a4a21', 'center', 900);
      } else {
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(22, 22, 18, 10, -0.5, 0, Math.PI * 2); ctx.fill();
        text('+25', 22, 22, 12, '#7a4a21', 'center', 900);
      }
      ctx.restore();
    }
    for (const o of state.obstacles) {
      if (o.kind === 'oven') drawOven(o);
      else if (o.kind === 'knife') drawKnife(o);
      else if (o.kind === 'trap') {
        ctx.fillStyle = '#5a4632';
        ctx.fillRect(o.x, o.y + 28, o.width, 10);
        ctx.fillStyle = '#9aa5b1';
        for (let i = 0; i < 5; i++) {
          ctx.beginPath(); ctx.moveTo(o.x + 8 + i * 18, o.y + 28); ctx.lineTo(o.x + 14 + i * 18, o.y + 6); ctx.lineTo(o.x + 20 + i * 18, o.y + 28); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(o.x + 46, o.y + 24, 7, 0, Math.PI * 2); ctx.fill();
      } else if (o.kind === 'fence') {
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(o.x, o.y + 10, o.width, 10); ctx.fillRect(o.x, o.y + 36, o.width, 10);
        for (let i = 0; i < 3; i++) ctx.fillRect(o.x + 6 + i * 26, o.y, 10, o.height);
      } else {
        ctx.fillStyle = '#e8c15a';
        ctx.beginPath(); ctx.ellipse(o.x + 55, o.y + 50, 58, 36, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d4a017';
        ctx.beginPath(); ctx.ellipse(o.x + 55, o.y + 30, 40, 24, 0, 0, Math.PI * 2); ctx.fill();
        text('HIDE!', o.x + 55, o.y + 52, 16, '#7a4a21', 'center', 900);
      }
    }
    drawFarmer(state.farmer.x, state.farmer.y, state.time, state.farmer.gap);
    const t = state.turkey;
    drawTurkey(t.x, t.y, { duck: t.ducking, flap: t.flap, time: state.time, invulnerable: t.invulnerable });
    if (state.time < state.hiddenUntil) {
      ctx.fillStyle = 'rgba(232,193,90,0.25)';
      ctx.beginPath(); ctx.ellipse(t.x + 55, t.y + 40, 62, 40, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(43,26,14,0.88)';
    roundRect(x, y, w, h, 20); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
  }
  function drawTitle(state, best) {
    drawBackground({ ...state, distance: 0 });
    // Turkey (x 95, ends 213) and farmer (x 1085) stand clear of the panel (240–1040).
    drawTurkey(95, GROUND_Y - 78, { duck: false, flap: 0, time: 1.2, invulnerable: 0 });
    drawFarmer(1085, GROUND_Y - 118, 1.2, 200);
    ctx.fillStyle = 'rgba(43,26,14,0.45)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(240, 90, 800, 500);
    text('🦃 TURKEY RUN', 640, 150, 64, '#ffd23f', 'center', 900);
    text('Gobble or Roast!', 640, 205, 32, '#ff9f1c', 'center', 900);
    text('Thanksgiving is coming. Farmer Bram wants you for dinner.', 640, 255, 22, '#fff');
    text('Outrun him through the farmyard, the barn and the kitchen —', 640, 288, 22, '#fff');
    text('jump the ovens, duck the carving knives, grab the corn,', 640, 318, 22, '#fff');
    text('and reach the woods 1750 m away to ESCAPE!', 640, 348, 22, '#fff');
    text('SPACE / ↑ / CLICK — jump      ↓ — duck / hide', 640, 405, 22, '#ffd23f', 'center', 700);
    text('P — pause      M — mute sound', 640, 438, 20, '#fff', 'center', 700);
    ctx.fillStyle = '#2a9d3a'; roundRect(480, 470, 320, 58, 14); ctx.fill();
    text('▶  START THE ESCAPE', 640, 500, 26, '#fff');
    if (best > 0) text(`Best score: ${best}`, 640, 555, 20, '#ffd23f');
    text('An original game — art, music and sounds drawn & synthesised here.', 640, 575, 14, '#ccc');
  }
  function drawOver(state, best, escaped) {
    drawBackground(state);
    ctx.fillStyle = 'rgba(20,10,5,0.55)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(290, 130, 700, 460);
    if (escaped) {
      text('🎉 ESCAPED!', 640, 190, 58, '#7fb069', 'center', 900);
      text('You made it to the woods — no Thanksgiving dinner today!', 640, 238, 22, '#fff');
      drawTurkey(590, 270, { duck: false, flap: 0, time: 1, invulnerable: 0 });
    } else {
      text('🍗 CAUGHT!', 640, 190, 58, '#ff5d5d', 'center', 900);
      text(state.message || 'Farmer Bram got you. The oven was already hot…', 640, 245, 22, '#fff');
      text('🦃 + 🔪 = dinner. Run again, faster!', 640, 280, 20, '#ffd23f');
    }
    text(`SCORE  ${Math.floor(state.score)}`, 640, 390, 30, '#ffd23f');
    text(`DISTANCE  ${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m    •    BEST ${Math.floor(Math.max(best, state.score))}`, 640, 418, 20, '#fff');
    ctx.fillStyle = '#2a9d3a'; roundRect(480, 452, 320, 58, 14); ctx.fill();
    text('↻  RUN AGAIN', 640, 482, 26, '#fff');
    text('Press SPACE / ENTER or click to restart', 640, 542, 18, '#ccc');
  }
  return {
    draw(state, screen, best, muted) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      ctx.save();
      // Screen shake: a small random offset while shake > 0 after a hit.
      if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake * 18, (Math.random() - 0.5) * state.shake * 14);
      if (screen === SCREEN_TITLE) drawTitle(state, best);
      else if (screen === SCREEN_OVER) drawOver(state, best, state.escaped);
      else {
        drawWorld(state);
        drawHud(state, best, muted);
        if (screen === SCREEN_PAUSED) {
          ctx.fillStyle = 'rgba(20,10,5,0.6)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
          panel(440, 260, 400, 180);
          text('PAUSED', 640, 320, 44, '#ffd23f', 'center', 900);
          text('Press P or click to carry on running', 640, 380, 18, '#fff');
          if (muted) text('🔇 MUTED', 640, 412, 18, '#ccc');
        }
      }
      ctx.restore();
    },
  };
}
export { TURKEY };
