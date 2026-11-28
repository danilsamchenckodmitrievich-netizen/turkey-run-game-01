// Turkey Run configuration: field, physics, stages and scoring constants.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const BEST_KEY = 'turkey-run-best-score';
export const ESCAPE_DISTANCE = 1750;
export const TURKEY = {
  x: 210, width: 92, height: 78, duckHeight: 48,
  jumpVelocity: -850, gravity: 1700, maxFall: 1100,
};
export const FARMER = { width: 84, height: 118, startGap: 150, catchGap: 30, maxGap: 150 };
export const STAGES = [
  { name: '1 · FARMYARD', until: 550, sky: '#f7b267', ground: '#8a5a2b' },
  { name: '2 · BARN & KITCHEN', until: 1150, sky: '#e07a4a', ground: '#6b4226' },
  { name: '3 · THE WOODS', until: ESCAPE_DISTANCE, sky: '#7fb069', ground: '#4a6b2f' },
];
export const SCORE = { corn: 10, metre: 1, feather: 25, escapeBonus: 100, nearMiss: 15 };
export function stageFor(distance) {
  for (const stage of STAGES) if (distance < stage.until) return stage;
  return STAGES[STAGES.length - 1];
}
export function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i++) if (distance < STAGES[i].until) return i;
  return STAGES.length - 1;
}
export function speedFor(distance) {
  return 320 + Math.min(200, distance * 0.18);
}
export function spawnIntervalFor(distance) {
  return Math.max(1.0, 1.9 - distance * 0.0011);
}
