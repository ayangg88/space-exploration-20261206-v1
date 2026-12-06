/* Starfall Survey — the world: starfield, nebulae, planets, asteroids,
   ore nodes and anomaly sites. One job: build the Reach from the seed. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.buildWorld = function buildWorld(cfg) {
  const rng = Starfall.makeRandom(cfg.seed);
  const world = {
    planets: cfg.planets.map(function (p) {
      return {
        id: p.id, name: p.name, x: p.x, y: p.y, r: p.r,
        color: p.color, dark: p.dark, atmo: p.atmo, ring: p.ring,
        kind: p.kind, resource: p.resource, credits: p.credits, blurb: p.blurb,
        surveyed: false, angle: rng.range(0, Math.PI * 2),
      };
    }),
    station: {
      id: cfg.station.id, name: cfg.station.name, x: cfg.station.x, y: cfg.station.y,
      r: cfg.station.r, color: cfg.station.color, kind: cfg.station.kind, angle: 0,
    },
    asteroids: [],
    oreNodes: [],
    anomalies: [],
    stars: [],
    nebulae: [],
  };

  // Three parallax star layers across the whole map.
  for (let layer = 0; layer < 3; layer++) {
    const count = layer === 0 ? 190 : layer === 1 ? 130 : 70;
    for (let i = 0; i < count; i++) {
      world.stars.push({
        x: rng.range(0, cfg.worldW), y: rng.range(0, cfg.worldH),
        layer: layer, size: rng.range(0.6, layer === 2 ? 2.4 : 1.4),
        twinkle: rng.range(0, Math.PI * 2),
        warm: rng.next() < 0.22,
      });
    }
  }

  // Soft nebula clouds: fixed anchors so the map always reads the same.
  world.nebulae = [
    { x: 500, y: 300, r: 520, color: '88,60,180' },
    { x: 2100, y: 700, r: 560, color: '20,110,130' },
    { x: 1300, y: 1600, r: 480, color: '170,70,40' },
    { x: 2400, y: 1500, r: 380, color: '60,80,180' },
  ];

  function clearOfBodies(x, y, margin) {
    const bodies = world.planets.concat([world.station]);
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const dx = x - b.x, dy = y - b.y;
      if (Math.sqrt(dx * dx + dy * dy) < b.r + margin) return false;
    }
    return true;
  }

  // An asteroid belt swept diagonally across the middle of the Reach.
  let placed = 0, guard = 0;
  while (placed < cfg.asteroidCount && guard < 600) {
    guard++;
    const t = rng.next();
    const x = 350 + t * 1900 + rng.range(-70, 70);
    const y = 750 + t * 320 + rng.range(-110, 110);
    if (!clearOfBodies(x, y, 60)) continue;
    world.asteroids.push({
      x: x, y: y, r: rng.range(9, 26), spin: rng.range(-0.6, 0.6),
      angle: rng.range(0, Math.PI * 2), shade: rng.range(0.5, 1),
    });
    placed++;
  }

  // Ore crystals: small, bright, worth the detour.
  placed = 0; guard = 0;
  while (placed < cfg.oreNodeCount && guard < 800) {
    guard++;
    const x = rng.range(120, cfg.worldW - 120);
    const y = rng.range(120, cfg.worldH - 120);
    if (!clearOfBodies(x, y, 90)) continue;
    let nearRock = false;
    for (let i = 0; i < world.asteroids.length; i++) {
      const a = world.asteroids[i];
      const dx = x - a.x, dy = y - a.y;
      if (Math.sqrt(dx * dx + dy * dy) < a.r + 30) { nearRock = true; break; }
    }
    if (nearRock) continue;
    world.oreNodes.push({ x: x, y: y, taken: false, phase: rng.range(0, Math.PI * 2) });
    placed++;
  }

  // Anomaly sites: six strange things, spread far apart.
  const spots = [
    [950, 700], [1750, 850], [1150, 1150], [550, 1150], [2050, 1150], [950, 1650],
  ];
  for (let i = 0; i < cfg.anomalyCount; i++) {
    const def = cfg.anomalies[i];
    const spot = spots[i];
    world.anomalies.push({
      id: def.id, name: def.name, blurb: def.blurb,
      x: spot[0] + rng.range(-60, 60), y: spot[1] + rng.range(-60, 60),
      investigated: false, phase: rng.range(0, Math.PI * 2),
    });
  }
  // Keep the belt off the anomaly sites, so a rock never hides a signal.
  world.asteroids = world.asteroids.filter(function (a) {
    for (let i = 0; i < world.anomalies.length; i++) {
      const an = world.anomalies[i];
      const dx = a.x - an.x, dy = a.y - an.y;
      if (Math.sqrt(dx * dx + dy * dy) < a.r + 80) return false;
    }
    return true;
  });
  return world;
};
