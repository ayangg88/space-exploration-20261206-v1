/* Starfall Survey — keyboard and mouse. One job: turn keys and clicks
   into thrust, waypoints and the scan key. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.createInput = function createInput(canvas, hooks) {
  const keys = {};
  const input = {
    keys: keys,
    waypoint: null,       // {x, y} in world coordinates, or null
    clickedAt: null,      // last click in world coordinates (for planet select)
    mouse: { x: 0, y: 0 },
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'brake',
    KeyE: 'scan',
    KeyP: 'pause',
    KeyR: 'restart',
    KeyM: 'mute',
    Enter: 'confirm',
  };

  function onKeyDown(e) {
    const name = KEYMAP[e.code];
    if (!name) return;
    if (['up', 'down', 'left', 'right', 'brake'].indexOf(name) >= 0) e.preventDefault();
    if (!keys[name]) {
      if (name === 'scan' && hooks.onScan) hooks.onScan();
      if (name === 'pause' && hooks.onPause) hooks.onPause();
      if (name === 'restart' && hooks.onRestart) hooks.onRestart();
      if (name === 'mute' && hooks.onMute) hooks.onMute();
      if (name === 'confirm' && hooks.onConfirm) hooks.onConfirm();
    }
    keys[name] = true;
  }
  function onKeyUp(e) {
    const name = KEYMAP[e.code];
    if (name) keys[name] = false;
  }

  function toWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function onClick(e) {
    const p = toWorld(e.clientX, e.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
    if (hooks.onClick) hooks.onClick(p);
  }
  function onMove(e) {
    const p = toWorld(e.clientX, e.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
  }

  // Losing the window with a key held must not leave the ship thrusting.
  function onBlur() {
    for (const name in keys) keys[name] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('mousemove', onMove);

  input.destroy = function () {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('mousemove', onMove);
  };
  return input;
};
