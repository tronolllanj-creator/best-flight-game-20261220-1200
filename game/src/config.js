export const FIELD = {
  width: 1280,
  height: 720
};

export const PALETTE = {
  skyTop: '#1b1b3a',
  skyHorizon: '#ff7e5f',
  skyDawn: '#feb47b',
  seaDeep: '#081426',
  seaShallow: '#1a4a6b',
  seaFoam: '#e2f0d9',
  sand: '#f4d06f',
  landBase: '#2d4a27',
  landHighlight: '#4c783c',
  rock: '#3a3a40',
  mountain: '#242b37',
  volcanoRock: '#181216',
  lavaGlow: '#ff3300',
  lavaCore: '#ffee55',
  lavaBeam: 'rgba(255, 120, 50, 0.3)',
  townRoof: '#8b3a2b',
  townWall: '#d2c29d',
  windowLit: '#ffeb7b',
  thermal: 'rgba(200, 255, 220, 0.15)',
  ember: '#ffaa33',
  ringNext: '#ffcc00',
  ringNextGlow: 'rgba(255, 204, 0, 0.6)',
  ringPassed: '#44ff88',
  ringUpcoming: '#88ccff',
  runway: '#2b2d31',
  runwayLine: '#ffffff',
  runwayLight: '#ff3333',
  planeBody: '#e6edf3',
  planeWing: '#d0d7de',
  planeTrim: '#ff5500',
  cockpit: '#1f242c',
  hudText: '#00ffcc',
  hudDim: '#006655',
  hudPanel: 'rgba(10, 25, 30, 0.85)',
  hudAlert: '#ff3344'
};

export const COURSE = {
  ringCount: 14,
  parTime: 120,
  runway: {
    x: 0,
    z: 4200,
    heading: 0,
    length: 600,
    width: 80
  }
};

export const FONT = '"Courier New", Courier, monospace';
export const LANDING_FLARE_ASSIST = 0.5; // Strength of the automatic landing flare adjustment (0 to 1)
PALETTE.boostBar = PALETTE.hudAlert;
PALETTE.cloud = PALETTE.skyFoam;
PALETTE.crater = PALETTE.rock;
PALETTE.emberTip = PALETTE.lavaCore;
PALETTE.hudBg = PALETTE.hudPanel;
PALETTE.hudBorder = PALETTE.hudText;
PALETTE.land = PALETTE.landBase;
PALETTE.lava = PALETTE.lavaGlow;
PALETTE.particle = PALETTE.ember;
PALETTE.plane = PALETTE.planeBody;
PALETTE.ringHit = PALETTE.ringPassed;
PALETTE.sea = PALETTE.seaShallow;
PALETTE.shoreline = PALETTE.seaFoam;
PALETTE.skyBottom = PALETTE.skyHorizon;
PALETTE.skyMid = PALETTE.skyDawn;
PALETTE.sun = PALETTE.skyDawn;
PALETTE.throttleBar = PALETTE.hudText;
PALETTE.titleAccent = PALETTE.volcanoRock;
PALETTE.vignette = PALETTE.seaDeep;
COURSE.rings = COURSE.ringCount; // world module reads the short name
