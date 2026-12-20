import { FIELD, PALETTE, FONT } from './config.js';

export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, FIELD.w, FIELD.h);
  state._hits = state._hits || {};

  const p = state.plane;
  const sinH = Math.sin(p.heading);
  const cosH = Math.cos(p.heading);

  function project(x, y, z) {
    const dx = x - p.x;
    const dz = z - p.z;
    const fwd = dx * sinH + dz * cosH;
    if (fwd < 30) return null;
    const right = dx * cosH - dz * sinH;
    const scale = 850 / fwd;
    const sx = 640 + right * scale;
    const sy = 330 - (y - p.y) * scale + p.pitch * 120;
    return { sx, sy, scale, fwd };
  }

  function drawSky() {
    const grad = ctx.createLinearGradient(0, 0, 0, 330);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(0.6, PALETTE.skyHorizon);
    grad.addColorStop(1, PALETTE.skyDawn);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 330);

    ctx.save();
    ctx.fillStyle = PALETTE.ember;
    ctx.shadowBlur = 40;
    ctx.shadowColor = PALETTE.lavaGlow;
    ctx.beginPath();
    ctx.arc(1050, 160 + p.pitch * 60, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    for (let i = 0; i < 5; i++) {
      const cx = (i * 300 + state.time * 5) % 1500 - 150;
      const cy = 80 + (i % 3) * 35;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 90, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = PALETTE.mountain;
    ctx.beginPath();
    ctx.moveTo(0, 330);
    for (let x = 0; x <= 1280; x += 40) {
      const my = 300 - Math.sin(x * 0.005 + p.heading) * 40 - Math.cos(x * 0.01) * 20;
      ctx.lineTo(x, my);
    }
    ctx.lineTo(1280, 330);
    ctx.closePath();
    ctx.fill();
  }

  function drawSeaAndLand() {
    const seaGrad = ctx.createLinearGradient(0, 330, 0, 720);
    seaGrad.addColorStop(0, PALETTE.seaDeep);
    seaGrad.addColorStop(0.5, PALETTE.seaShallow);
    seaGrad.addColorStop(1, PALETTE.seaFoam);
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 330, 1280, 390);

    ctx.fillStyle = PALETTE.lavaGlow;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.ellipse(850, 525, 250, 80, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    if (state.islands) {
      for (const isl of state.islands) {
        const proj = project(isl.x, 0, isl.z);
        if (!proj) continue;
        const r = (isl.radius || 400) * proj.scale;
        if (r < 5) continue;

        ctx.fillStyle = PALETTE.sand;
        ctx.beginPath();
        ctx.ellipse(proj.sx, proj.sy + 40, r * 1.2, r * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = PALETTE.landBase;
        ctx.beginPath();
        ctx.ellipse(proj.sx, proj.sy, r, r * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = PALETTE.landHighlight;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(proj.sx, proj.sy - 5, r * 0.8, r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = PALETTE.rock;
        for (let t = 0; t < 6; t++) {
          const angle = t * 1.1;
          const tx = proj.sx + Math.cos(angle) * r * 0.6;
          const ty = proj.sy + Math.sin(angle) * r * 0.2;
          ctx.fillRect(tx, ty, 3 * proj.scale * 0.1, 6 * proj.scale * 0.1);
        }
      }
    }
  }

  function drawVolcano() {
    if (!state.volcano) return;
    const v = state.volcano;
    const proj = project(v.x, 0, v.z);
    if (!proj) return;

    const baseR = (v.radius || 300) * proj.scale;
    const height = 320 * proj.scale;
    const topY = proj.sy - height;

    ctx.fillStyle = PALETTE.volcanoRock;
    ctx.beginPath();
    ctx.moveTo(proj.sx - baseR, proj.sy);
    ctx.quadraticCurveTo(proj.sx - baseR * 0.3, topY + height * 0.5, proj.sx - baseR * 0.2, topY);
    ctx.lineTo(proj.sx + baseR * 0.2, topY);
    ctx.quadraticCurveTo(proj.sx + baseR * 0.3, topY + height * 0.5, proj.sx + baseR, proj.sy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.lavaGlow;
    ctx.beginPath();
    ctx.ellipse(proj.sx, topY, baseR * 0.22, baseR * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.lavaCore;
    ctx.beginPath();
    ctx.ellipse(proj.sx, topY, baseR * 0.1, baseR * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = PALETTE.lavaGlow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(proj.sx, topY);
    ctx.quadraticCurveTo(proj.sx + 20, topY + height * 0.4, proj.sx + baseR * 0.5, proj.sy);
    ctx.stroke();

    ctx.fillStyle = 'rgba(200,200,200,0.3)';
    for (let i = 0; i < 4; i++) {
      const puffY = topY - i * 25 - Math.sin(state.time * 2 + i) * 10;
      const puffX = proj.sx + i * 15 + Math.cos(state.time + i) * 10;
      ctx.beginPath();
      ctx.arc(puffX, puffY, 20 + i * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTown() {
    if (!state.town) return;
    const t = state.town;
    const proj = project(t.x, 0, t.z);
    if (!proj) return;
    const sz = 80 * proj.scale;
    if (sz < 2) return;

    ctx.fillStyle = PALETTE.townWall;
    ctx.fillRect(proj.sx - sz * 0.5, proj.sy - sz * 0.2, sz, sz * 0.2);

    ctx.fillStyle = PALETTE.townRoof;
    ctx.beginPath();
    ctx.moveTo(proj.sx - sz * 0.55, proj.sy - sz * 0.2);
    ctx.lineTo(proj.sx, proj.sy - sz * 0.5);
    ctx.lineTo(proj.sx + sz * 0.55, proj.sy - sz * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.windowLit;
    ctx.fillRect(proj.sx - sz * 0.2, proj.sy - sz * 0.1, sz * 0.15, sz * 0.1);
    ctx.fillRect(proj.sx + sz * 0.05, proj.sy - sz * 0.1, sz * 0.15, sz * 0.1);
  }

  function drawThermals() {
    if (!state.thermals) return;
    for (const th of state.thermals) {
      const proj = project(th.x, 0, th.z);
      if (!proj) continue;
      const r = (th.radius || 80) * proj.scale;
      if (r < 5) continue;

      ctx.strokeStyle = PALETTE.thermal;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.4;
      for (let y = 0; y < 420; y += 60) {
        const tp = project(th.x, y, th.z);
        if (!tp) continue;
        ctx.beginPath();
        ctx.ellipse(tp.sx, tp.sy, r * (1 - y / 500), r * 0.3 * (1 - y / 500), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = PALETTE.ember;
      for (let i = 0; i < 5; i++) {
        const angle = state.time * 3 + i;
        const ey = (state.time * 50 + i * 80) % 400;
        const ep = project(th.x + Math.cos(angle) * 30, ey, th.z + Math.sin(angle) * 30);
        if (ep) {
          ctx.beginPath();
          ctx.arc(ep.sx, ep.sy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1.0;
    }
  }

  function drawRings() {
    if (!state.rings) return;
    const start = Math.max(0, state.ringIndex);
    const end = Math.min(state.rings.length, state.ringIndex + 4);

    for (let i = start; i < end; i++) {
      const ring = state.rings[i];
      const proj = project(ring.x, ring.y, ring.z);
      if (!proj) continue;

      const rad = Math.max(6, Math.min(260, ring.radius * proj.scale));
      const isNext = (i === state.ringIndex);
      const isPassed = ring.hit || i < state.ringIndex;

      ctx.save();
      ctx.lineWidth = isNext ? 8 : 4;
      if (isPassed) {
        ctx.strokeStyle = PALETTE.ringPassed;
      } else if (isNext) {
        ctx.strokeStyle = PALETTE.ringNext;
        ctx.shadowBlur = 20;
        ctx.shadowColor = PALETTE.ringNext;
      } else {
        ctx.strokeStyle = PALETTE.ringUpcoming;
      }

      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, rad, 0, Math.PI * 2);
      ctx.stroke();

      if (isNext) {
        ctx.strokeStyle = 'rgba(255,215,0,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, rad + Math.sin(state.time * 8) * 8 + 10, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = PALETTE.ringNext;
        ctx.beginPath();
        ctx.moveTo(proj.sx, proj.sy - rad - 25);
        ctx.lineTo(proj.sx - 10, proj.sy - rad - 10);
        ctx.lineTo(proj.sx + 10, proj.sy - rad - 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawRunway() {
    if (!state.runway) return;
    const rw = state.runway;
    const hw = rw.width / 2;
    const hl = rw.length / 2;
    const c = Math.cos(rw.heading);
    const s = Math.sin(rw.heading);

    const corners = [
      { x: rw.x - c * hw - s * hl, z: rw.z + s * hw - c * hl },
      { x: rw.x + c * hw - s * hl, z: rw.z - s * hw - c * hl },
      { x: rw.x + c * hw + s * hl, z: rw.z - s * hw + c * hl },
      { x: rw.x - c * hw + s * hl, z: rw.z + s * hw + c * hl }
    ].map(pt => project(pt.x, 2, pt.z));

    if (corners.some(c => !c)) return;

    ctx.fillStyle = PALETTE.runway;
    ctx.beginPath();
    ctx.moveTo(corners[0].sx, corners[0].sy);
    for (let i = 1; i < 4; i++) ctx.lineTo(corners[i].sx, corners[i].sy);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.runwayLine;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(corners[0].sx, corners[0].sy);
    ctx.lineTo(corners[3].sx, corners[3].sy);
    ctx.stroke();
  }

  function drawParticlesAndSpeedLines() {
    if (state.particles) {
      ctx.fillStyle = PALETTE.ember;
      for (const pt of state.particles) {
        const proj = project(pt.x, pt.y, pt.z);
        if (proj) {
          ctx.beginPath();
          ctx.arc(proj.sx, proj.sy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (p.speed > 35) {
      ctx.strokeStyle = PALETTE.hudText;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 8; i++) {
        const y = (i * 90 + state.time * 300) % 720;
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(80, y);
        ctx.moveTo(1260, y);
        ctx.lineTo(1200, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;
    }
  }

  function drawAircraft() {
    ctx.save();
    const cx = 640;
    const cy = 520 + p.pitch * 50;

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, 680, 100, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(p.roll);

    ctx.fillStyle = PALETTE.planeBody;
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(-12, 40);
    ctx.lineTo(12, 40);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.cockpit;
    ctx.beginPath();
    ctx.ellipse(0, -10, 8, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.planeWing;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(-210, 20);
    ctx.lineTo(-200, 30);
    ctx.lineTo(0, 10);
    ctx.lineTo(200, 30);
    ctx.lineTo(210, 20);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.planeTrim;
    ctx.beginPath();
    ctx.moveTo(-210, 20);
    ctx.lineTo(-225, 25);
    ctx.lineTo(-200, 30);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(210, 20);
    ctx.lineTo(225, 25);
    ctx.lineTo(200, 30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.planeBody;
    ctx.beginPath();
    ctx.moveTo(0, 35);
    ctx.lineTo(-40, 65);
    ctx.lineTo(40, 65);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 35);
    ctx.lineTo(0, 15);
    ctx.lineTo(-25, 60);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function drawHUD() {
    if (state.screen === 'title') return;

    ctx.fillStyle = PALETTE.hudPanel;
    ctx.strokeStyle = PALETTE.hudDim;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(500, 10, 280, 50, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    const hdgDeg = Math.round(((p.heading * 180 / Math.PI) % 360 + 360) % 360).toString().padStart(3, '0');
    ctx.fillText(`HDG ${hdgDeg} DEG`, 640, 42);

    function drawGauge(x, y, label, valStr) {
      ctx.fillStyle = PALETTE.hudPanel;
      ctx.strokeStyle = PALETTE.hudText;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PALETTE.hudDim;
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y - 22);

      ctx.fillStyle = PALETTE.hudText;
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(valStr, x, y + 6);
    }

    drawGauge(70, 120, 'ALT', `${Math.round(p.y)}m`);
    drawGauge(70, 230, 'SPEED', `${Math.round(p.speed * 3.6)}`);
    drawGauge(70, 340, 'V/S', `${Math.round(p.verticalSpeed)}`);

    ctx.fillStyle = PALETTE.hudPanel;
    ctx.strokeStyle = PALETTE.hudDim;
    ctx.beginPath();
    ctx.roundRect(1020, 20, 240, 180, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    const ringsHitCount = state.ringsHit || 0;
    ctx.fillText(`RINGS: ${ringsHitCount}/14`, 1040, 55);
    ctx.fillText(`TIME: ${Math.floor(state.time || 0)}s`, 1040, 85);
    ctx.fillText(`SCORE: ${state.score || 0}`, 1040, 115);

    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillRect(1040, 135, 180, 12);
    ctx.fillStyle = PALETTE.ringNext;
    ctx.fillRect(1040, 135, 180 * Math.min(1, Math.max(0, p.throttle / 100)), 12);

    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillRect(1040, 160, 180, 12);
    ctx.fillStyle = PALETTE.ember;
    ctx.fillRect(1040, 160, 180 * Math.min(1, Math.max(0, (state.boost || 0) / 100)), 12);

    ctx.strokeStyle = PALETTE.hudText;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(640, 330, 20, 0, Math.PI * 2);
    ctx.moveTo(630, 330); ctx.lineTo(650, 330);
    ctx.moveTo(640, 320); ctx.lineTo(640, 340);
    ctx.stroke();

    if (state.stall) {
      ctx.fillStyle = PALETTE.hudAlert;
      ctx.font = 'bold 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STALL WARNING', 640, 450);
    }

    if (state.messageT > 0 && state.message) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.beginPath();
      ctx.roundRect(340, 600, 600, 50, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.hudText;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.message, 640, 632);
    }
  }

  function drawTitle() {
    if (state.screen !== 'title') return;

    ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMBER GLIDER', 640, 220);

    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '24px sans-serif';
    ctx.fillText('Soar the thermal currents, pass through rings, and land safely.', 640, 280);

    ctx.font = '18px sans-serif';
    ctx.fillText('W/S: Pitch | A/D: Roll | Q/E: Rudder | Shift: Boost | Space: Throttle', 640, 350);

    const bx = 540, by = 460, bw = 200, bh = 60;
    state._hits.start = { x: bx, y: by, w: bw, h: bh };

    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();

    ctx.fillStyle = PALETTE.landBase;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('START GAME', 640, by + 38);
  }

  function drawResults() {
    if (state.screen !== 'results' && state.screen !== 'crashed') return;

    ctx.fillStyle = 'rgba(10, 15, 30, 0.9)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = state.screen === 'results' ? PALETTE.ringNext : PALETTE.hudAlert;
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.screen === 'results' ? 'LANDED SAFELY' : 'CRASHED', 640, 180);

    if (state.result) {
      ctx.fillStyle = '#fff7e6';
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText(`GRADE: ${state.result.grade || 'C'}`, 640, 260);

      ctx.font = '24px sans-serif';
      ctx.fillStyle = PALETTE.hudText;
      ctx.fillText(`Time: ${Math.floor(state.result.time || 0)}s`, 640, 330);
      ctx.fillText(`Rings: ${state.result.rings || 0}/14`, 640, 370);
      ctx.fillText(`Score: ${state.result.score || 0}`, 640, 410);

      ctx.fillStyle = PALETTE.ringNext;
      let starsText = '';
      for (let i = 0; i < 3; i++) {
        starsText += i < (state.result.stars || 0) ? '★ ' : '☆ ';
      }
      ctx.font = '36px sans-serif';
      ctx.fillText(starsText, 640, 480);
    }

    const bx = 540, by = 550, bw = 200, bh = 60;
    state._hits.again = { x: bx, y: by, w: bw, h: bh };

    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();

    ctx.fillStyle = PALETTE.landBase;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('FLY AGAIN', 640, by + 38);
  }

  drawSky();
  drawSeaAndLand();
  drawVolcano();
  drawTown();
  drawThermals();
  drawRings();
  drawRunway();
  drawParticlesAndSpeedLines();
  drawAircraft();
  drawHUD();
  drawTitle();
  drawResults();
}
