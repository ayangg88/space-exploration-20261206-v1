/* Starfall Survey — flight physics. One job: move the ship the way a
   survey skiff should feel: thrust, drift, a gentle planetary tug,
   asteroid bumps, docking, and picking up ore. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.createShip = function createShip(cfg, station) {
  return {
    x: station.x, y: station.y + station.r + 70,
    vx: 0, vy: 0, angle: -Math.PI / 2,
    fuel: cfg.fuelMax, hull: cfg.hullMax,
    thrusting: false, docked: false, scanTarget: null, scanProgress: 0,
    trail: [],
  };
};

Starfall.updateShip = function updateShip(ship, input, world, cfg, dt, events) {
  const bodies = world.planets.concat([world.station]);

  // Docking: slow drift inside the station ring refuels the ship — but only
  // while the pilot is not trying to fly away. Thrust or a waypoint breaks
  // the dock, so a ship that spawns at the station can always leave.
  const sdx = world.station.x - ship.x, sdy = world.station.y - ship.y;
  const stationDist = Math.sqrt(sdx * sdx + sdy * sdy);
  const kEarly = input.keys;
  const tryingToMove = kEarly.up || kEarly.down || kEarly.left || kEarly.right || !!input.waypoint;
  ship.docked = stationDist < cfg.dockRange
    && Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy) < cfg.dockSpeedMax
    && !tryingToMove;
  if (ship.docked) {
    const before = ship.fuel;
    ship.fuel = Math.min(cfg.fuelMax, ship.fuel + cfg.refuelRate * dt);
    if (before < cfg.fuelMax && ship.fuel >= cfg.fuelMax && events.onRefuelDone) events.onRefuelDone();
    ship.vx *= Math.max(0, 1 - 2.2 * dt);
    ship.vy *= Math.max(0, 1 - 2.2 * dt);
  }

  // Thrust: keyboard first, autopilot waypoint second.
  let ax = 0, ay = 0;
  const k = input.keys;
  if (k.up) ay -= 1;
  if (k.down) ay += 1;
  if (k.left) ax -= 1;
  if (k.right) ax += 1;
  let manual = (ax !== 0 || ay !== 0);
  if (manual) {
    const len = Math.sqrt(ax * ax + ay * ay);
    ax /= len; ay /= len;
    input.waypoint = null;
  } else if (input.waypoint) {
    const wx = input.waypoint.x - ship.x, wy = input.waypoint.y - ship.y;
    const dist = Math.sqrt(wx * wx + wy * wy);
    if (dist < 24) {
      input.waypoint = null;
    } else {
      const sp = Math.min(cfg.autopilotSpeed, dist * 1.4);
      const wantVx = (wx / dist) * sp, wantVy = (wy / dist) * sp;
      ax = (wantVx - ship.vx) / cfg.thrustAccel;
      ay = (wantVy - ship.vy) / cfg.thrustAccel;
      const alen = Math.sqrt(ax * ax + ay * ay);
      if (alen > 1) { ax /= alen; ay /= alen; }
      manual = true;
    }
  }
  if (k.brake) {
    ship.vx *= Math.max(0, 1 - cfg.brakePower * dt);
    ship.vy *= Math.max(0, 1 - cfg.brakePower * dt);
    input.waypoint = null;
  }

  ship.thrusting = false;
  if (manual && ship.fuel > 0 && !ship.docked) {
    ship.vx += ax * cfg.thrustAccel * dt;
    ship.vy += ay * cfg.thrustAccel * dt;
    ship.fuel = Math.max(0, ship.fuel - cfg.fuelBurn * dt);
    ship.thrusting = true;
    ship.angle = Math.atan2(ay, ax);
  }

  // A faint tug from big worlds, so orbits feel alive without trapping the ship.
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    const dx = b.x - ship.x, dy = b.y - ship.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > b.r + 10 && d < b.r + 320) {
      const pull = 26 * (1 - (d - b.r) / 320);
      ship.vx += (dx / d) * pull * dt;
      ship.vy += (dy / d) * pull * dt;
    }
  }

  // Drift and speed cap.
  const damp = Math.exp(-cfg.damping * dt);
  ship.vx *= damp; ship.vy *= damp;
  const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  if (speed > cfg.maxSpeed) {
    ship.vx = (ship.vx / speed) * cfg.maxSpeed;
    ship.vy = (ship.vy / speed) * cfg.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // World edge: soft bounce back into the Reach.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.6; }
  if (ship.x > cfg.worldW - 40) { ship.x = cfg.worldW - 40; ship.vx = -Math.abs(ship.vx) * 0.6; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.6; }
  if (ship.y > cfg.worldH - 40) { ship.y = cfg.worldH - 40; ship.vy = -Math.abs(ship.vy) * 0.6; }

  // Planets and the station are solid: bounce off, gently.
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    const dx = ship.x - b.x, dy = ship.y - b.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const min = b.r + 14;
    if (d < min && d > 0.01) {
      ship.x = b.x + (dx / d) * min;
      ship.y = b.y + (dy / d) * min;
      const dot = (ship.vx * dx + ship.vy * dy) / d;
      if (dot < 0) { ship.vx -= 1.7 * dot * (dx / d); ship.vy -= 1.7 * dot * (dy / d); }
    }
  }

  // Asteroids hurt. A bump costs hull and knocks the ship away.
  for (let i = 0; i < world.asteroids.length; i++) {
    const a = world.asteroids[i];
    a.angle += a.spin * dt;
    const dx = ship.x - a.x, dy = ship.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const min = a.r + 13;
    if (d < min && d > 0.01) {
      ship.x = a.x + (dx / d) * min;
      ship.y = a.y + (dy / d) * min;
      const dot = (ship.vx * dx + ship.vy * dy) / d;
      if (dot < 0) {
        ship.vx -= 1.9 * dot * (dx / d);
        ship.vy -= 1.9 * dot * (dy / d);
        const hit = Math.min(14, 4 + Math.abs(dot) * 0.06);
        ship.hull = Math.max(0, ship.hull - hit);
        if (events.onHullHit) events.onHullHit(hit);
      }
    }
  }

  // Ore crystals: fly through to collect.
  for (let i = 0; i < world.oreNodes.length; i++) {
    const o = world.oreNodes[i];
    if (o.taken) continue;
    const dx = ship.x - o.x, dy = ship.y - o.y;
    if (Math.sqrt(dx * dx + dy * dy) < cfg.orePickupRange) {
      o.taken = true;
      if (events.onOre) events.onOre(o);
    }
  }

  // Thruster trail for the renderer.
  if (ship.thrusting) {
    ship.trail.push({ x: ship.x - Math.cos(ship.angle) * 18, y: ship.y - Math.sin(ship.angle) * 18, life: 0.45 });
  }
  for (let i = ship.trail.length - 1; i >= 0; i--) {
    ship.trail[i].life -= dt;
    if (ship.trail[i].life <= 0) ship.trail.splice(i, 1);
  }
  if (ship.trail.length > 40) ship.trail.splice(0, ship.trail.length - 40);
};
