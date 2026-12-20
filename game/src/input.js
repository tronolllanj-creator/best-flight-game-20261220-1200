export function attachInput(canvas, state, audio, hooks) {
  const keyState = {};

  function getCanvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);
    return { x, y };
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyF', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight'].includes(code)) {
      e.preventDefault();
    }

    keyState[code] = true;

    if (code === 'Enter') {
      audio.play('click');
      if (state.screen === 'title' || state.screen === 'landed' || state.screen === 'crashed') {
        hooks.announce('Starting run...');
        // Reset or start run handled via hooks or main
        state.screen = 'flying';
      }
    } else if (code === 'KeyP') {
      audio.play('click');
      state.paused = !state.paused;
      hooks.announce(state.paused ? 'Game paused' : 'Game resumed');
    } else if (code === 'KeyM') {
      audio.toggle();
      hooks.announce(audio.muted ? 'Audio muted' : 'Audio unmuted');
    }
  });

  window.addEventListener('keyup', (e) => {
    keyState[e.code] = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    if (state.screen !== 'flying' || state.paused) return;
    const pt = getCanvasPoint(e);
    const nx = (pt.x / canvas.width) * 2 - 1;
    const ny = (pt.y / canvas.height) * 2 - 1;
    state.input.pointerX = nx;
    state.input.pointerY = ny;
  });

  canvas.addEventListener('click', (e) => {
    const pt = getCanvasPoint(e);
    if (state._hits && state._hits.length > 0) {
      for (const hit of state._hits) {
        if (pt.x >= hit.x && pt.x <= hit.x + hit.w && pt.y >= hit.y && pt.y <= hit.y + hit.h) {
          audio.play('click');
          if (hit.action === 'start' || hit.action === 'restart') {
            state.screen = 'flying';
            hooks.announce('Flight started');
          } else if (hit.action === 'pause') {
            state.paused = !state.paused;
          } else if (hit.action === 'mute') {
            audio.toggle();
          }
          return;
        }
      }
    }

    if (state.screen === 'title' || state.screen === 'landed' || state.screen === 'crashed') {
      audio.play('click');
      state.screen = 'flying';
      hooks.announce('Flight started');
    }
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Polling function to update state.input from keyState
  return {
    poll() {
      if (state.screen !== 'flying' || state.paused) {
        state.input.pitch = 0;
        state.input.roll = 0;
        state.input.throttleDelta = 0;
        state.input.boost = false;
        return;
      }

      let pitch = 0;
      if (keyState['ArrowUp'] || keyState['KeyW']) pitch -= 1;
      if (keyState['ArrowDown'] || keyState['KeyS']) pitch += 1;

      let roll = 0;
      if (keyState['ArrowLeft'] || keyState['KeyA']) roll -= 1;
      if (keyState['ArrowRight'] || keyState['KeyD']) roll += 1;

      // Pointer steering influence if active
      if (state.input.pointerX !== undefined) {
        roll += state.input.pointerX * 0.8;
        pitch += state.input.pointerY * 0.5;
      }

      let throttleDelta = 0;
      if (keyState['KeyR'] || keyState['ShiftLeft'] || keyState['ShiftRight']) throttleDelta += 1;
      if (keyState['KeyF'] || keyState['ControlLeft'] || keyState['ControlRight']) throttleDelta -= 1;

      const boost = !!keyState['Space'];

      state.input.pitch = Math.max(-1, Math.min(1, pitch));
      state.input.roll = Math.max(-1, Math.min(1, roll));
      state.input.throttleDelta = throttleDelta;
      state.input.boost = boost;
    }
  };
}
