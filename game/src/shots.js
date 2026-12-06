/* Starfall Survey — screenshot states. One job: put the game into a real,
   deterministic state for a screenshot (?shot=title|flight|discovery|
   complete), so the pictures the maker takes show true gameplay. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.applyShot = function applyShot(game, shot) {
  const cfg = game.cfg;
  const world = game.world;
  const ship = game.ship;
  function survey(id) {
    const p = world.planets.find(function (q) { return q.id === id; });
    if (p) p.surveyed = true;
  }
  function logAt(elapsed, text) {
    game.log.add(game.clockText(elapsed), text);
  }
  if (shot === 'flight') {
    // Mid-flight: three worlds charted, ore in the hold, log running.
    game.mode = 'playing';
    survey('emberfall'); survey('thale'); survey('virelle');
    game.surveyed = 3;
    game.ore = 9; game.credits = 465; game.score = 640;
    game.elapsed = 174; game.timeLeft = cfg.missionSeconds - 174;
    // Park the ship between ringed Nymeria and red Pyrrhos, so the cover
    // shows two worlds, the ship and its thruster trail in one frame.
    ship.x = 1560; ship.y = 1150; ship.vx = 120; ship.vy = 40;
    ship.angle = Math.atan2(40, 120);
    ship.fuel = 62; ship.hull = 91;
    ship.thrusting = true;
    ship.trail = [
      { x: 1530, y: 1142, life: 0.4 }, { x: 1500, y: 1134, life: 0.3 },
      { x: 1472, y: 1127, life: 0.18 }, { x: 1446, y: 1120, life: 0.08 },
    ];
    game.input.waypoint = { x: 1420, y: 1280 };
    logAt(168, 'Surveyed VIRELLE — Xenospores secured. +120 cr.');
    logAt(120, 'Ore crystal collected near the belt. +15 cr.');
    logAt(96, 'Surveyed THALE — Abyssal Water logged. +120 cr.');
    logAt(61, 'Anomaly investigated: DERELICT PROBE K-7. +80 cr.');
    logAt(34, 'Surveyed EMBERFALL — Igneous Ore logged. +120 cr.');
    logAt(4, 'Launched from HEARTHGATE STATION. The Reach awaits.');
    game.hint = 'Course set for NYMERIA — autopilot engaged';
    game.frozen = true;
    game.cam = { x: 860, y: 750 };
  } else if (shot === 'discovery') {
    // The moment a scan lands on THALE.
    game.mode = 'playing';
    survey('emberfall'); survey('thale');
    game.surveyed = 2;
    game.ore = 4; game.credits = 315; game.score = 390;
    game.elapsed = 96; game.timeLeft = cfg.missionSeconds - 96;
    const thale = world.planets.find(function (q) { return q.id === 'thale'; });
    ship.x = thale.x - 150; ship.y = thale.y + 120;
    ship.vx = 0; ship.vy = 0; ship.angle = Math.atan2(-120, 150);
    ship.fuel = 74; ship.hull = 96;
    ship.scanTarget = thale; ship.scanProgress = 1;
    game.banner = {
      // Age the banner 1s so a frozen screenshot shows it at full strength
      // (it fades in over its first 0.3s of life).
      at: game.now - 1000, title: 'DISCOVERY — THALE',
      sub: 'Abyssal Water  ·  Ocean world',
      line: '“One ocean, no land. Something glows in the deep trenches.”  +120 cr',
    };
    logAt(96, 'Surveyed THALE — Abyssal Water logged. +120 cr.');
    logAt(61, 'Ore crystal collected near the belt. +15 cr.');
    logAt(34, 'Surveyed EMBERFALL — Igneous Ore logged. +120 cr.');
    logAt(4, 'Launched from HEARTHGATE STATION. The Reach awaits.');
    game.hint = 'Scan complete — pick the next world on the star map';
    game.frozen = true;
    game.cam = { x: 510, y: 0 };
  } else if (shot === 'complete') {
    // The whole Reach charted, clock to spare.
    game.mode = 'complete';
    world.planets.forEach(function (p) { p.surveyed = true; });
    game.surveyed = 8;
    game.ore = 17; game.credits = 1290; game.score = 2140;
    game.elapsed = 402; game.timeLeft = cfg.missionSeconds - 402;
    ship.x = 560; ship.y = 830; ship.vx = 0; ship.vy = 0;
    ship.angle = -Math.PI / 2; ship.fuel = 41; ship.hull = 88;
    logAt(398, 'Surveyed VARKESH — Ash Diamonds logged. +140 cr.');
    logAt(351, 'Surveyed OSTRYN — Prism Shards logged. +140 cr.');
    logAt(296, 'Surveyed NYMERIA — Storm Gas logged. +140 cr.');
    logAt(240, 'Surveyed PYRRHOS — Sunstone logged. +120 cr.');
    logAt(190, 'Surveyed DUSKMERE — Glacial Cores logged. +120 cr.');
    logAt(132, 'Surveyed VIRELLE — Xenospores secured. +120 cr.');
    game.frozen = true;
    game.cam = { x: 0, y: 500 };
  } else {
    // Title screen over the drifting star map.
    game.mode = 'title';
    game.frozen = true;
    game.cam = { x: 660, y: 500 };
  }
};
