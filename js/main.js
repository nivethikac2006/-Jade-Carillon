import { CONFIG } from "./config.js";
import { LEVELS } from "./levels.js";
import { createGameState, loadLevel } from "./state.js";
import { createInput } from "./input.js";
import { circleRectCollide, circleCollide } from "./physics.js";
import { renderGame } from "./renderer.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudChords = document.getElementById("hud-chords");
const hudWind = document.getElementById("hud-wind");
const hudScore = document.getElementById("hud-score");
const levelHint = document.getElementById("level-hint");

const overlays = {
  start: document.getElementById("overlay-start"),
  win: document.getElementById("overlay-win"),
  lose: document.getElementById("overlay-lose"),
  victory: document.getElementById("overlay-victory"),
};

const state = createGameState();

function showOverlay(name) {
  Object.values(overlays).forEach((el) => el.classList.remove("active"));
  if (name && overlays[name]) overlays[name].classList.add("active");
}

function startLevel(index) {
  sfx.init();
  loadLevel(state, index);
  state.screen = "playing";
  showOverlay(null);
  levelHint.textContent = LEVELS[index].hint;
}

function handleAction() {
  if (state.screen !== "playing") return;

  for (const b of state.bells) {
    if (!b.rung && circleCollide(state.player.x, state.player.y, state.player.r + 22, b.x, b.y, b.r)) {
      if (b.order === state.nextOrder) {
        b.rung = true;
        state.nextOrder += 1;
        state.score += 150;
        sfx.bell(b.note);
      } else {
        sfx.wrong();
      }
      return;
    }
  }
}

function handleRestart() {
  if (state.screen === "playing" || state.screen === "lose") {
    startLevel(state.levelIndex);
  }
}

const input = createInput(canvas, handleAction, handleRestart);

document.getElementById("btn-start").addEventListener("click", () => startLevel(0));
document.getElementById("btn-restart").addEventListener("click", () => startLevel(state.levelIndex));
document.getElementById("btn-retry").addEventListener("click", () => startLevel(state.levelIndex));
document.getElementById("btn-next").addEventListener("click", () => {
  if (state.levelIndex + 1 < LEVELS.length) {
    startLevel(state.levelIndex + 1);
  }
});
document.getElementById("btn-play-again").addEventListener("click", () => {
  state.score = 0;
  startLevel(0);
});
document.getElementById("btn-help").addEventListener("click", () => {
  state.screen = "start";
  showOverlay("start");
});

function update(dt) {
  if (state.screen !== "playing") return;

  const lvl = LEVELS[state.levelIndex];

  // Player movement
  let dx = 0;
  let dy = 0;
  if (input.keys.has("w") || input.keys.has("arrowup")) dy -= 1;
  if (input.keys.has("s") || input.keys.has("arrowdown")) dy += 1;
  if (input.keys.has("a") || input.keys.has("arrowleft")) dx -= 1;
  if (input.keys.has("d") || input.keys.has("arrowright")) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    state.player.x = Math.max(state.player.r, Math.min(CONFIG.WIDTH - state.player.r, state.player.x + dx * CONFIG.PLAYER_SPEED * dt));
    state.player.y = Math.max(state.player.r, Math.min(CONFIG.HEIGHT - state.player.r, state.player.y + dy * CONFIG.PLAYER_SPEED * dt));
    state.player.angle = Math.atan2(dy, dx);
  }

  // Wind gusts
  if (lvl.hasWind) {
    state.windTimer -= dt;
    if (state.windTimer <= 0) {
      state.windTimer = CONFIG.WIND_CYCLE_SECONDS;
      state.windDir *= -1;
    }
    const elapsed = CONFIG.WIND_CYCLE_SECONDS - state.windTimer;
    state.windActive = elapsed < CONFIG.WIND_GUST_DURATION;

    if (state.windActive) {
      for (const t of state.tokens) {
        t.y += state.windDir * 42 * dt;
        // Player can push tokens back
        if (circleCollide(state.player.x, state.player.y, state.player.r + 4, t.x, t.y, t.r)) {
          t.y -= state.windDir * 110 * dt;
        }
        if (t.y < 16 || t.y > CONFIG.HEIGHT - 16) {
          triggerLose("A wind gust pushed a token off the terrace ledge!");
          return;
        }
      }
    }
  }

  // Moving cracking stone counterweights
  for (const s of state.stones) {
    s.y += s.vy * dt;
    if (s.y - s.h / 2 < 20 || s.y + s.h / 2 > CONFIG.HEIGHT - 20) {
      s.vy *= -1;
    }
    if (circleRectCollide(state.player.x, state.player.y, state.player.r, s.x, s.y, s.w, s.h)) {
      triggerLose("You were hit by a cracking stone counterweight!");
      return;
    }
  }

  // Check exit
  const gateOpen = state.bells.every((b) => b.rung);
  if (gateOpen && circleCollide(state.player.x, state.player.y, state.player.r, state.exit.x, state.exit.y, state.exit.r)) {
    state.score += 300;
    sfx.win();
    if (state.levelIndex + 1 >= LEVELS.length) {
      state.screen = "victory";
      document.getElementById("final-score").textContent = state.score;
      showOverlay("victory");
    } else {
      state.screen = "win";
      document.getElementById("win-title").textContent = `${lvl.name} Unlocked!`;
      showOverlay("win");
    }
  }

  // HUD
  hudLevel.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
  hudChords.textContent = `${state.bells.filter((b) => b.rung).length} / ${state.bells.length}`;
  hudWind.textContent = lvl.hasWind ? (state.windActive ? "GUST!" : `${state.windTimer.toFixed(1)}s`) : "Calm";
  hudScore.textContent = state.score;
}

function triggerLose(reason) {
  sfx.hit();
  state.screen = "lose";
  document.getElementById("lose-reason").textContent = reason;
  showOverlay("lose");
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  renderGame(ctx, state);
  requestAnimationFrame(loop);
}

loadLevel(state, 0);
requestAnimationFrame(loop);
