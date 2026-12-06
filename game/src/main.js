/* Starfall Survey — the game itself: states, the clock, scanning,
   collecting, winning and losing, and the frame loop. One job: run it. */
'use strict';
(function () {
  const cfg = Starfall.config;
  const canvas = document.getElementById('game');
  const renderer = Starfall.createRenderer(canvas);
  const audio = Starfall.createAudio();

  function clockText(elapsed) {
    const t = Math.max(0, Math.floor(elapsed));
    const mm = String(Math.floor(t / 60)).padStart(2, '0');
    const ss = String(t % 60).padStart(2, '0');
    return 'T+' + mm + ':' + ss;
  }
  function remainingText(left) {
    const t = Math.max(0, Math.ceil(left));
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }

  let game;
  function newGame() {
    const world = Starfall.buildWorld(cfg);
    game = {
      cfg: cfg, world: world, mode: 'title',
      ship: Starfall.createShip(cfg, world.station),
      log: Starfall.createLog(),
      input: null, now: performance.now(),
      elapsed: 0, timeLeft: cfg.missionSeconds,
      ore: 0, credits: 0, score: 0, surveyed: 0,
      banner: null, hint: '', frozen: false, cam: null,
      failTitle: '', failLine: '', outOfFuelFor: 0, dockedNoted: false,
      clockText: clockText,
    };
    game.input = Starfall.createInput(canvas, {
      onScan: function () { tryScan(); },
      onPause: function () {
        if (game.mode === 'playing') game.mode = 'paused';
        else if (game.mode === 'paused') game.mode = 'playing';
      },
      onRestart: function () { if (game.mode !== 'title') restart(); },
      onMute: function () { audio.toggleMute(); },
      onConfirm: function () { if (game.mode === 'title') startGame(); },
      onClick: function (p) { handleClick(p); },
    });
    return game;
  }

  function cameraFor() {
    if (game.mode === 'title') return null;
    if (game.frozen && game.cam) return game.cam;
    return {
      x: Math.max(0, Math.min(cfg.worldW - cfg.viewW, game.ship.x - cfg.viewW / 2)),
      y: Math.max(0, Math.min(cfg.worldH - cfg.viewH, game.ship.y - cfg.viewH / 2)),
    };
  }

  function handleClick(p) {
    if (game.mode === 'title') { startGame(); return; }
    if (game.mode !== 'playing' || game.frozen) return;
    const cam = cameraFor();
    const wx = p.x + cam.x, wy = p.y + cam.y;
    // Clicking a planet sets course for its approach lane; anywhere else is a waypoint.
    let best = null, bestD = 1e9;
    const bodies = game.world.planets.concat([game.world.station]);
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const d = Math.sqrt((wx - b.x) * (wx - b.x) + (wy - b.y) * (wy - b.y));
      if (d < b.r + 40 && d < bestD) { best = b; bestD = d; }
    }
    if (best) {
      const dx = game.ship.x - best.x, dy = game.ship.y - best.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const stand = best.r + 130;
      game.input.waypoint = { x: best.x + (dx / d) * stand, y: best.y + (dy / d) * stand };
      game.hint = 'Course set for ' + best.name;
    } else {
      game.input.waypoint = { x: wx, y: wy };
      game.hint = 'Course set — autopilot engaged';
    }
  }

  function nearestScannable() {
    const ship = game.ship;
    let best = null, bestD = 1e9;
    for (let i = 0; i < game.world.planets.length; i++) {
      const p = game.world.planets[i];
      if (p.surveyed) continue;
      const d = Math.sqrt((ship.x - p.x) * (ship.x - p.x) + (ship.y - p.y) * (ship.y - p.y));
      if (d < cfg.scanRange + p.r && d < bestD) { best = { kind: 'planet', ref: p, dist: d }; bestD = d; }
    }
    for (let i = 0; i < game.world.anomalies.length; i++) {
      const a = game.world.anomalies[i];
      if (a.investigated) continue;
      const d = Math.sqrt((ship.x - a.x) * (ship.x - a.x) + (ship.y - a.y) * (ship.y - a.y));
      if (d < 170 && d < bestD) { best = { kind: 'anomaly', ref: a, dist: d }; bestD = d; }
    }
    return best;
  }

  function tryScan() {
    if (game.mode !== 'playing' || game.ship.scanTarget || game.frozen) return;
    const target = nearestScannable();
    if (!target) {
      game.hint = 'Nothing to scan here — fly closer to a world or a signal';
      return;
    }
    game.ship.scanTarget = target;
    game.ship.scanProgress = 0;
    audio.scanStart();
    game.hint = target.kind === 'planet'
      ? 'Scanning ' + target.ref.name + '… hold steady'
      : 'Investigating ' + target.ref.name + '…';
  }

  function finishScan() {
    const target = game.ship.scanTarget;
    game.ship.scanTarget = null;
    game.ship.scanProgress = 0;
    if (!target) return;
    if (target.kind === 'planet') {
      const p = target.ref;
      p.surveyed = true;
      game.surveyed++;
      game.credits += p.credits;
      game.score += 150;
      game.log.add(clockText(game.elapsed), 'Surveyed ' + p.name + ' — ' + p.resource + ' logged. +' + p.credits + ' cr.');
      game.banner = {
        at: game.now, title: 'DISCOVERY — ' + p.name,
        sub: p.resource + '  ·  ' + p.kind,
        line: '“' + p.blurb + '”  +' + p.credits + ' cr',
      };
      audio.discovery();
      if (game.surveyed >= 8) return winGame();
    } else {
      const a = target.ref;
      a.investigated = true;
      game.credits += cfg.anomalyReward;
      game.score += 100;
      game.log.add(clockText(game.elapsed), 'Investigated ' + a.name + '. +' + cfg.anomalyReward + ' cr.');
      game.banner = {
        at: game.now, title: 'ANOMALY — ' + a.name,
        sub: 'Signal investigated  ·  +' + cfg.anomalyReward + ' cr',
        line: '“' + a.blurb + '”',
      };
      audio.discovery();
    }
  }

  function startGame() {
    game.mode = 'playing';
    game.elapsed = 0;
    game.timeLeft = cfg.missionSeconds;
    game.log.add(clockText(0), 'Launched from HEARTHGATE STATION. The Reach awaits.');
    game.hint = 'Fly to a planet — press E in range to scan';
  }

  function restart() {
    const keepMuted = audio.isMuted();
    if (game.input) game.input.destroy();
    newGame();
    if (keepMuted) audio.toggleMute();
    game.mode = 'playing';
    game.elapsed = 0;
    game.log.add(clockText(0), 'Launched from HEARTHGATE STATION. The Reach awaits.');
  }

  function winGame() {
    game.mode = 'complete';
    game.hint = '';
    const bonus = Math.round(game.timeLeft) * cfg.winTimeBonus + Math.round(game.ship.hull) * cfg.winHullBonus;
    game.score += bonus;
    game.log.add(clockText(game.elapsed), 'All 8 worlds surveyed. The Reach is mapped! Time bonus +' + bonus + '.');
    audio.win();
  }

  function failGame(title, line) {
    game.mode = 'failed';
    game.hint = '';
    game.failTitle = title;
    game.failLine = line;
    game.log.add(clockText(game.elapsed), title + '. ' + line);
    audio.alarm();
  }

  function update(dt) {
    if (game.mode !== 'playing' || game.frozen) return;
    game.elapsed += dt;
    game.timeLeft = cfg.missionSeconds - game.elapsed;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      if (game.surveyed >= 8) return winGame();
      return failGame('TIME UP — RECALL ORDER', 'The mission window closed with ' + (8 - game.surveyed) + ' world(s) uncharted.');
    }

    Starfall.updateShip(game.ship, game.input, game.world, cfg, dt, {
      onOre: function (o) {
        game.ore++;
        game.credits += cfg.oreReward;
        game.score += 25;
        audio.pickup();
      },
      onHullHit: function (hit) {
        game.log.add(clockText(game.elapsed), 'Hull strike on an asteroid! -' + Math.round(hit) + ' hull.');
        audio.alarm();
      },
      onRefuelDone: function () {
        game.log.add(clockText(game.elapsed), 'Tanks full at HEARTHGATE. Back to the Reach.');
        audio.dock();
      },
    });

    // Scanning progresses while the ship holds near its target.
    const ship = game.ship;
    if (ship.scanTarget) {
      const t = ship.scanTarget;
      const d = Math.sqrt((ship.x - t.ref.x) * (ship.x - t.ref.x) + (ship.y - t.ref.y) * (ship.y - t.ref.y));
      const range = t.kind === 'planet' ? cfg.scanRange + t.ref.r : 170;
      if (d > range + 60) {
        ship.scanTarget = null; ship.scanProgress = 0;
        game.hint = 'Scan broken — drifted out of range';
      } else {
        ship.scanProgress += dt / cfg.scanSeconds;
        if (ship.scanProgress >= 1) finishScan();
      }
    }

    // Out of fuel, adrift, and not docked: the Reach keeps the ship.
    const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
    if (ship.fuel <= 0 && !ship.docked && speed < 30) {
      game.outOfFuelFor += dt;
      if (game.outOfFuelFor > 2.5) {
        return failGame('ADRIFT — OUT OF FUEL', 'The Kestrel drifts dark, ' + (8 - game.surveyed) + ' world(s) uncharted.');
      }
    } else {
      game.outOfFuelFor = 0;
    }
    if (ship.hull <= 0) {
      return failGame('HULL BREACH', 'The Kestrel broke apart in the belt.');
    }

    // Docking note the first time the tanks start filling.
    if (ship.docked && !game.dockedNoted) {
      game.dockedNoted = true;
      game.log.add(clockText(game.elapsed), 'Docked at HEARTHGATE — refuelling.');
    }
    if (!ship.docked) game.dockedNoted = false;

    // The context hint, refreshed every frame.
    if (!ship.scanTarget) {
      if (ship.docked) game.hint = 'Docked — refuelling…';
      else if (ship.fuel < 25) game.hint = 'FUEL LOW — return to HEARTHGATE STATION';
      else {
        const near = nearestScannable();
        if (near && near.kind === 'planet') game.hint = 'Press E to scan ' + near.ref.name + '  (' + near.ref.resource + ')';
        else if (near) game.hint = 'Press E to investigate ' + near.ref.name;
        else if (!game.input.waypoint) game.hint = 'Fly to a planet — press E in range to scan';
      }
    }
  }

  function frame(t) {
    const dt = Math.min(0.05, (t - game.now) / 1000 || 0.016);
    if (!game.frozen) game.now = t;
    update(dt);
    renderer.draw({
      cfg: cfg, world: game.world, ship: game.ship, input: game.input,
      mode: game.mode, now: game.now, frozen: game.frozen, cam: game.cam,
      timeLeft: game.timeLeft, timeLeftText: remainingText(game.timeLeft),
      ore: game.ore, credits: game.credits, score: game.score,
      surveyed: game.surveyed, log: game.log, banner: game.banner, hint: game.hint,
      failTitle: game.failTitle, failLine: game.failLine,
    });
    requestAnimationFrame(frame);
  }

  // Boot.
  newGame();
  // A read-only handle for play-testing in a headless browser: the console
  // (or an automation script) can inspect the live game without touching it.
  window.Starfall.debugGame = function () { return game; };
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) Starfall.applyShot(game, shot);
  renderer.draw({
    cfg: cfg, world: game.world, ship: game.ship, input: game.input,
    mode: game.mode, now: game.now, frozen: game.frozen, cam: game.cam,
    timeLeft: game.timeLeft, timeLeftText: remainingText(game.timeLeft),
    ore: game.ore, credits: game.credits, score: game.score,
    surveyed: game.surveyed, log: game.log, banner: game.banner, hint: game.hint,
    failTitle: game.failTitle, failLine: game.failLine,
  });
  requestAnimationFrame(frame);
})();
