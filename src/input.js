const heldKeys = new Set();
const pressedKeys = new Set();

const preventBrowserAction = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "Space"]);

window.addEventListener("keydown", (event) => {
  if (preventBrowserAction.has(event.code)) event.preventDefault();
  if (!heldKeys.has(event.code)) pressedKeys.add(event.code);
  heldKeys.add(event.code);
});

window.addEventListener("keyup", (event) => {
  heldKeys.delete(event.code);
});

window.addEventListener("blur", () => {
  heldKeys.clear();
  pressedKeys.clear();
});

export function isDown(...codes) {
  return codes.some((code) => heldKeys.has(code));
}

export function wasPressed(...codes) {
  return codes.some((code) => pressedKeys.has(code));
}

export function finishInputFrame() {
  pressedKeys.clear();
}
