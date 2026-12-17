import { CONFIG } from "./config.js";
import { LEVELS } from "./levels.js";

export function createGameState() {
  return {
    screen: "start",
    levelIndex: 0,
    score: 0,
    nextOrder: 1,
    windTimer: CONFIG.WIND_CYCLE_SECONDS,
    windActive: false,
    windDir: 1,
    player: {
      x: 70,
      y: CONFIG.HEIGHT / 2,
      r: CONFIG.PLAYER_RADIUS,
      angle: 0,
    },
    bells: [],
    stones: [],
    tokens: [],
    exit: { x: 890, y: 290, r: 26 },
  };
}

export function loadLevel(state, index) {
  const lvl = LEVELS[index];
  state.levelIndex = index;
  state.nextOrder = 1;
  state.windTimer = CONFIG.WIND_CYCLE_SECONDS;
  state.windActive = false;
  state.windDir = 1;
  state.player.x = 70;
  state.player.y = CONFIG.HEIGHT / 2;
  state.player.angle = 0;
  state.exit = { ...lvl.exit };

  state.bells = lvl.bells.map((b) => ({
    x: b.x,
    y: b.y,
    r: 22,
    note: b.note,
    order: b.order,
    rung: false,
  }));

  state.tokens = lvl.tokens.map((t) => ({
    x: t.x,
    y: t.y,
    r: 12,
  }));

  state.stones = [];
  for (let i = 0; i < lvl.stoneCount; i++) {
    const laneX = 180 + ((i + 0.5) * (CONFIG.WIDTH - 280)) / lvl.stoneCount;
    const dir = i % 2 === 0 ? 1 : -1;
    state.stones.push({
      x: laneX,
      y: dir > 0 ? 90 + ((i * 40) % 200) : CONFIG.HEIGHT - 90 - ((i * 40) % 200),
      w: 38,
      h: 64,
      vy: dir * lvl.stoneSpeed,
    });
  }
}
