import { CONFIG } from "./config.js";

export function renderGame(ctx, state) {
  const { WIDTH, HEIGHT, COLORS } = CONFIG;

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Terrace tile grid
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x < WIDTH; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < HEIGHT; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  // Wind gust overlay
  if (state.windActive) {
    ctx.fillStyle = COLORS.wind;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  // Acoustic Gate (Exit)
  const gateOpen = state.bells.every((b) => b.rung);
  ctx.save();
  ctx.beginPath();
  ctx.arc(state.exit.x, state.exit.y, state.exit.r, 0, Math.PI * 2);
  ctx.fillStyle = gateOpen ? "rgba(62, 207, 142, 0.28)" : "rgba(90, 99, 96, 0.2)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = gateOpen ? COLORS.jade : "#4f665d";
  ctx.stroke();
  ctx.fillStyle = gateOpen ? COLORS.jadeLit : "#8aa399";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(gateOpen ? "GATE" : "LOCKED", state.exit.x, state.exit.y + 4);
  ctx.restore();

  // Lightweight tokens
  for (const t of state.tokens) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.token;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.restore();
  }

  // Cracking stone counterweights
  for (const s of state.stones) {
    ctx.save();
    ctx.fillStyle = COLORS.stone;
    ctx.strokeStyle = COLORS.stoneCrack;
    ctx.lineWidth = 2;
    ctx.fillRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
    ctx.strokeRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
    ctx.restore();
  }

  // Jade bells
  for (const b of state.bells) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.rung ? COLORS.jade : "#1d3b31";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = b.order === state.nextOrder ? COLORS.gold : COLORS.jade;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(b.order), b.x, b.y + 5);
    ctx.restore();
  }

  // Player
  ctx.save();
  ctx.translate(state.player.x, state.player.y);
  ctx.rotate(state.player.angle);
  ctx.beginPath();
  ctx.arc(0, 0, state.player.r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.player;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#fff";
  ctx.stroke();
  ctx.restore();
}
