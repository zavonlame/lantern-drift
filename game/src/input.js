// input.js — keyboard thrust keys and chart clicks.
export function bindInput(canvas, hooks) {
  const keys = { up: false, down: false, left: false, right: false, brake: false };
  const map = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    Space: 'brake',
  };
  addEventListener('keydown', (e) => {
    if (map[e.code]) { keys[map[e.code]] = true; e.preventDefault(); }
    hooks.key(e.code);
  });
  addEventListener('keyup', (e) => { if (map[e.code]) keys[map[e.code]] = false; });
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    hooks.click((e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height, false);
  });
  canvas.addEventListener('dblclick', (e) => {
    const r = canvas.getBoundingClientRect();
    hooks.click((e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height, true);
  });
  return keys;
}
