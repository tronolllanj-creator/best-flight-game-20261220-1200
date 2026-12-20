# best-flight-game-20261220-1200

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/tronolllanj-creator/best-flight-game-20261220-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/tronolllanj-creator/best-flight-game-20261220-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

# EMBER GLIDER

**EMBER GLIDER** is an original arcade flight simulation game built in vanilla JavaScript (ES modules) and HTML5 Canvas. Pilot a nimble sailplane glider through a winding course over a dawn volcanic island coast, catch rising thermals, navigate glowing target rings, and execute a precision landing on the island runway.

## Gameplay Overview

- **The Course**: A deterministic procedural world featuring ocean waters, sandy beaches, green headlands, a glowing volcanic crater with a lava lake, terraced hillside villages with lit windows, and towering cloud banks. Rings are positioned in a sequence leading from the open sea over the coast, through the volcanic pass, and finally aligned with the airstrip.
- **Flight Physics**: Manage your airspeed, pitch, and roll while adjusting your airbrake-and-ballast throttle. Keep your nose up to glide, but beware of stalls if your speed drops too low at high pitch angles. Use rising thermal columns (marked by spiralling amber motes) to gain altitude without burning energy.
- **Scoring & Landing**: Fly through target rings in order to build up your score and time bonus. Upon passing the final ring, align with the runway, maintain a gentle descent rate and moderate speed, and touch down smoothly to earn top grading stars and letter ranks.

## Controls

- **Pitch & Roll**: Arrow keys or WASD
- **Airbrake-and-Ballast Throttle**: Shift / Ctrl or R / F keys
- **Steering**: Gentle mouse movement or pointer drag
- **Boost**: Spacebar
- **Pause**: P key
- **Mute Audio**: M key
- **Start / Restart**: Enter key or clicking screen buttons

## HUD & Instrumentation

Always visible on screen:
- Large digital readouts for Altitude, Speed, and Heading
- Lit round gauges: Altimeter, Airspeed, Compass strip, and Vertical Speed indicator
- Airbrake-and-ballast throttle bar and Boost gauge
- Ring counter, elapsed timer, and score
- Directional arrow pointing towards the active target ring or runway

## Running Locally

Because this project uses ES modules without external network dependencies, you can run it locally using any static HTTP server:

```bash
# Using Python
python3 -m http.server 8080

# Using Node.js (npx)
npx serve .
```

Open `http://localhost:8080` in Desktop Chrome.

## Source Layout

- `game/index.html`: Main HTML entry point with inline CSS and canvas setup.
- `game/src/config.js`: Course parameters, colour palette, logical dimensions, and fonts.
- `game/src/world.js`: Procedural world generation, terrain heightmap, physics integration, and game state logic.
- `game/src/render.js`: Canvas drawing routines for sky, terrain, water, volcano, aircraft, and HUD overlays.
- `game/src/audio.js`: Zero-dependency WebAudio synthesizer for sound effects.
- `game/src/input.js`: Keyboard and mouse event handlers.
- `game/src/main.js`: Main loop, scaling, state management, and screenshot staging.
- `main.ts`: Build and dossier bundling script.

## License

MIT License

<small>Created with make.fun</small>
