import { FIELD, COURSE } from './config.js';

export function terrainHeight(x, z) {
  let dCenter = Math.sqrt(x * x + (z - 2500) * (z - 2500));
  let volcano = Math.max(0, 350 * Math.exp(-dCenter * dCenter / 450000));
  if (dCenter < 350) {
    volcano -= Math.max(0, 220 * (1 - dCenter / 350));
  }
  let ridges = Math.sin(x * 0.003) * Math.cos(z * 0.003) * 80;
  let islands = Math.sin(x * 0.001) * 120 + Math.cos(z * 0.0012) * 120;
  let base = 20 + ridges + islands + volcano;
  if (z > 4500) {
    base += (z - 4500) * 0.1;
  }
  return Math.max(0, base);
}

function generateRings(seed) {
  let rings = [];
  let x = 0, y = 180, z = 400;
  for (let i = 0; i < COURSE.rings; i++) {
    let angle = Math.sin((seed + i) * 1.5) * 0.6;
    x += Math.sin(angle) * 120;
    z += 350 + (i * 25);
    y = Math.max(terrainHeight(x, z) + 60, Math.min(450, y + Math.cos(i) * 30));
    rings.push({
      x: x,
      y: y,
      z: z,
      radius: 40,
      hit: false
    });
  }
  rings[rings.length - 1].x = COURSE.runway.x;
  rings[rings.length - 1].z = COURSE.runway.z - 200;
  rings[rings.length - 1].y = 120;
  return rings;
}

function generateIslands(seed) {
  let list = [];
  for (let i = 0; i < 14; i++) {
    let angle = i * 1.2 + seed;
    let dist = 800 + (i * 450);
    list.push({
      x: Math.cos(angle) * dist,
      z: 1500 + i * 400,
      radius: 300 + (i % 3) * 150,
      height: 150 + (i % 4) * 80
    });
  }
  return list;
}

export function createGame(seed = 12345) {
  let state = {
    screen: 'title',
    time: 0,
    seed: seed,
    paused: false,
    muted: false,
    score: 0,
    ringsHit: 0,
    ringIndex: 0,
    rings: generateRings(seed),
    plane: {
      x: 0,
      y: 300,
      z: 0,
      heading: 0,
      pitch: 0,
      roll: 0,
      speed: 35,
      throttle: 0.5,
      verticalSpeed: 0
    },
    wind: { x: 1, z: 2 },
    message: 'PRESS START OR ENTER',
    messageT: 5,
    particles: [],
    clouds: [ {x: 200, y: 500, z: 1000}, {x: -400, y: 550, z: 2200}, {x: 300, y: 600, z: 3500} ],
    islands: generateIslands(seed),
    town: { x: 200, z: 3200 },
    thermals: [ {x: 100, z: 1200, radius: 80}, {x: -150, z: 2600, radius: 90} ],
    volcano: { x: 0, z: 2500, radius: 350 },
    runway: { ...COURSE.runway },
    result: { grade: 'B', stars: 2, time: 0, rings: 0, score: 0 },
    stats: { maxAltitude: 300, nearMisses: 0, boosts: 0 },
    boost: 100,
    stall: false,
    input: { pitch: 0, roll: 0, throttleDelta: 0, boost: false },
    soundCue: null,
    _hits: {}
  };
  return state;
}

export function startRun(state) {
  state.screen = 'flying';
  state.time = 0;
  state.score = 0;
  state.ringsHit = 0;
  state.ringIndex = 0;
  state.rings = generateRings(state.seed);
  state.plane = {
    x: 0,
    y: 250,
    z: 0,
    heading: 0,
    pitch: 0,
    roll: 0,
    speed: 35,
    throttle: 0.6,
    verticalSpeed: 0
  };
  state.boost = 100;
  state.stall = false;
  state.message = 'GLIDE THROUGH THE RINGS';
  state.messageT = 3;
  state.particles = [];
  state.result = { grade: 'D', stars: 0, time: 0, rings: 0, score: 0 };
  state.stats = { maxAltitude: 250, nearMisses: 0, boosts: 0 };
}

export function nextTarget(state) {
  if (state.ringIndex < state.rings.length) {
    return state.rings[state.ringIndex];
  }
  return { x: state.runway.x, y: 20, z: state.runway.z };
}

export function updateGame(state, dt) {
  if (state.screen !== 'flying' || state.paused) return;

  state.time += dt;
  let p = state.plane;

  p.roll += (state.input.roll * 1.5 - p.roll) * Math.min(1, dt * 5);
  p.heading += p.roll * dt * 0.8;
  
  let targetPitch = state.input.pitch * 0.8 - (p.speed < 20 ? 0.3 : 0);
  p.pitch += (targetPitch - p.pitch) * Math.min(1, dt * 4);

  p.throttle = Math.max(0, Math.min(1, p.throttle + state.input.throttleDelta * dt));

  if (state.input.boost && state.boost > 0) {
    state.boost = Math.max(0, state.boost - dt * 30);
    p.speed = Math.min(65, p.speed + dt * 25);
    state.stats.boosts++;
    state.soundCue = 'boost';
  } else {
    state.boost = Math.min(100, state.boost + dt * 5);
  }

  let lift = p.speed * 0.08 - p.pitch * 2;
  let drag = 0.05 + (1 - p.throttle) * 0.1;
  p.speed = Math.max(12, Math.min(55, p.speed + (p.pitch * 9 - drag * 10) * dt));

  if (p.speed < 18 && p.pitch > 0.2) {
    state.stall = true;
    state.soundCue = 'stall';
    p.verticalSpeed = -8;
  } else {
    state.stall = false;
    p.verticalSpeed = lift - 4 - (1 - p.throttle) * 3;
  }

  p.y += p.verticalSpeed * dt * 10;
  let rad = p.heading;
  let forwardSpeed = p.speed * 12;
  p.x += Math.sin(rad) * forwardSpeed * dt;
  p.z += Math.cos(rad) * forwardSpeed * dt;

  state.stats.maxAltitude = Math.max(state.stats.maxAltitude, p.y);

  let th = terrainHeight(p.x, p.z);
  let onRunway = Math.abs(p.x - state.runway.x) < state.runway.width * 2 &&
                 Math.abs(p.z - state.runway.z) < state.runway.length / 2;

  if (p.y <= th) {
    if (onRunway && p.speed < 35 && Math.abs(p.verticalSpeed) < 5) {
      state.screen = 'results';
      state.soundCue = 'land';
      let timeScore = Math.max(0, COURSE.parTime - state.time) * 10;
      let ringScore = state.ringsHit * 200;
      state.score = Math.floor(ringScore + timeScore);
      let stars = state.ringsHit >= COURSE.rings - 1 ? 3 : state.ringsHit >= 5 ? 2 : 1;
      state.result = {
        grade: stars === 3 ? 'S' : stars === 2 ? 'A' : 'B',
        stars: stars,
        time: state.time,
        rings: state.ringsHit,
        score: state.score
      };
    } else {
      state.screen = 'crashed';
      state.soundCue = 'crash';
      state.result = { grade: 'F', stars: 0, time: state.time, rings: state.ringsHit, score: 0 };
    }
  }

  if (state.ringIndex < state.rings.length) {
    let ring = state.rings[state.ringIndex];
    let distToRing = Math.sqrt((p.x - ring.x)**2 + (p.y - ring.y)**2 + (p.z - ring.z)**2);
    if (distToRing < ring.radius + 15) {
      ring.hit = true;
      state.ringsHit++;
      state.ringIndex++;
      state.score += 500;
      state.soundCue = 'ring';
      state.message = 'RING CLEAR!';
      state.messageT = 2;
    } else if (distToRing < ring.radius + 60 && distToRing >= ring.radius + 15) {
      if (Math.random() < 0.1) {
        state.stats.nearMisses++;
        state.soundCue = 'near';
      }
    }
  }

  if (state.messageT > 0) {
    state.messageT -= dt;
  }

  if (Math.random() < 0.3) {
    state.particles.push({
      x: p.x - Math.sin(rad) * 10 + (Math.random() - 0.5) * 5,
      y: p.y,
      z: p.z - Math.cos(rad) * 10 + (Math.random() - 0.5) * 5,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      vz: (Math.random() - 0.5) * 2,
      life: 1.0
    });
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    let pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.z += pt.vz * dt;
    pt.life -= dt * 1.5;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
}

export function stageShot(state, name) {
  startRun(state);
  if (name === 'title') {
    state.screen = 'title';
  } else if (name === 'flight') {
    state.screen = 'flying';
    state.plane.z = 1150; // staged: gold ring large ahead, volcano beyond
    state.plane.x = -70;
    state.plane.y = 220;
    state.ringIndex = 2;
    state.ringsHit = 2;
    state.score = 1000;
    state.time = 24;
    state.plane.roll = 0.35;
  } else if (name === 'runway') {
    state.screen = 'flying';
    state.plane.z = state.runway.z - 400;
    state.plane.x = state.runway.x;
    state.plane.y = 120;
    state.plane.pitch = -0.1;
    state.ringIndex = state.rings.length - 1;
    state.message = 'FINAL APPROACH - GEAR DOWN';
    state.messageT = 5;
  } else if (name === 'results') {
    state.screen = 'results';
    state.result = { grade: 'S', stars: 3, time: 82.5, rings: 12, score: 6450 };
  }
}
