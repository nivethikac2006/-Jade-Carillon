export function createInput(canvas, onAction, onRestart) {
  const keys = new Set();

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (k === " " || k === "e") {
      e.preventDefault();
      onAction();
    } else if (k === "r") {
      onRestart();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener("mousedown", () => {
    onAction();
  });

  return { keys };
}
