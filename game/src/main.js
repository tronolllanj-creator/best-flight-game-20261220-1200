import { createGame, startRun, updateGame, stageShot } from './world.js';
import { drawGame } from './render.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';

export function main() {
  const canvas = document.getElementById('game');
  const statusEl = document.getElementById('status');
  if (!canvas || !statusEl) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const logicalWidth = 1280;
  const logicalHeight = 720;

  canvas.width = logicalWidth;
  canvas.height = logicalHeight;

  const urlParams = new URLSearchParams(window.location.search);
  const shotParam = urlParams.get('shot');
  const seedParam = urlParams.get('seed');
  const seed = seedParam ? parseInt(seedParam, 10) || 1337 : 1337;

  const audio = createAudio();
  const state = createGame(seed);

  if (shotParam) {
    stageShot(state, shotParam);
  } else {
    startRun(state);
  }

  const hooks = {
    toLogical(event) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = logicalWidth / rect.width;
      const scaleY = logicalHeight / rect.height;
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
      };
    },
    announce(text) {
      statusEl.textContent = text;
    }
  };

  attachInput(canvas, state, audio, hooks);

  let lastTime = performance.now();

  function frame(currentTime) {
    const rawDt = (currentTime - lastTime) / 1000;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    lastTime = currentTime;

    if (!shotParam) {
      updateGame(state, dt);
    }

    if (state.soundCue) {
      audio.play(state.soundCue);
      state.soundCue = null;
    }

    ctx.clearRect(0, 0, logicalWidth, logicalHeight);
    drawGame(ctx, state);

    if (state.screen === 'flying') {
      statusEl.textContent = `Altitude: ${Math.round(state.plane.y)}m | Speed: ${Math.round(state.plane.speed * 3.6)}km/h | Rings: ${state.ringsHit}/${state.rings.length} | Score: ${state.score}`;
    } else if (state.screen === 'title') {
      statusEl.textContent = 'Ember Glider Title Screen. Press Start or Enter to Fly.';
    } else if (state.screen === 'landed') {
      statusEl.textContent = `Landed! Grade: ${state.result.grade} Stars: ${state.result.stars} Score: ${state.score}`;
    } else if (state.screen === 'crashed') {
      statusEl.textContent = `Crashed! Score: ${state.score}. Press Enter to retry.`;
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', main);
