// Keyboard + mouse controls, one place. The game reads a snapshot each frame:
// laneUp / laneDown edge events, jump / dash presses, and click-to-dash.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerDash = false;
  let pointerLane = 0; // -1 up, +1 down, set by clicking the top/bottom half

  function keyOf(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  function onKeyDown(event) {
    const key = keyOf(event);
    if (['ArrowUp', 'ArrowDown', ' ', 'w', 's', 'a', 'd'].includes(key) || event.key === ' ') {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(key);
    held.add(key);
  }

  function onKeyUp(event) {
    held.delete(keyOf(event));
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const y = (event.clientY - rect.top) / rect.height;
    pointerLane = y < 0.42 ? -1 : y > 0.62 ? 1 : 0;
    pointerDash = true;
    event.preventDefault();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** Edge-triggered presses since the last frame; call once per frame. */
    poll() {
      const out = {
        up: pressed.has('ArrowUp') || pressed.has('w'),
        down: pressed.has('ArrowDown') || pressed.has('s'),
        jump: pressed.has(' '),
        dash: pressed.has('Shift') || pressed.has('d') || pointerDash,
        confirm: pressed.has('Enter') || pressed.has(' '),
        pause: pressed.has('p') || pressed.has('Escape'),
        mute: pressed.has('m'),
        clickLane: pointerLane,
        clickDash: pointerDash,
      };
      // Space is jump during play and confirm on menus; the caller decides.
      pressed.clear();
      pointerDash = false;
      pointerLane = 0;
      return out;
    },
    isHeld(key) { return held.has(key); },
  };
}
