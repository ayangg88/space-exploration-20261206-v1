/* Starfall Survey — everything the eye sees. One job: draw the Reach,
   the ship, the HUD, the log and every screen, on one canvas. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.createRenderer = function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function panel(x, y, w, h) {
    rr(x, y, w, h, 8);
    ctx.fillStyle = 'rgba(6,14,28,0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,180,255,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  function text(str, x, y, font, color, align) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }
  function wrapText(str, max) {
    const words = str.split(' ');
    const lines = [];
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const next = line ? line + ' ' + words[i] : words[i];
      if (next.length > max && line) { lines.push(line); line = words[i]; }
      else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawBackground(cam, world, cfg, now) {
    const g = ctx.createLinearGradient(0, 0, 0, cfg.viewH);
    g.addColorStop(0, '#050914');
    g.addColorStop(0.55, '#070d1f');
    g.addColorStop(1, '#04060d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cfg.viewW, cfg.viewH);
    // Nebulae, drifting slower than the camera (parallax).
    for (let i = 0; i < world.nebulae.length; i++) {
      const n = world.nebulae[i];
      const nx = n.x - cam.x * 0.25, ny = n.y - cam.y * 0.25;
      const rg = ctx.createRadialGradient(nx, ny, 10, nx, ny, n.r);
      rg.addColorStop(0, 'rgba(' + n.color + ',0.20)');
      rg.addColorStop(1, 'rgba(' + n.color + ',0)');
      ctx.fillStyle = rg;
      ctx.fillRect(nx - n.r, ny - n.r, n.r * 2, n.r * 2);
    }
    // Stars in three parallax layers, gently twinkling.
    for (let i = 0; i < world.stars.length; i++) {
      const s = world.stars[i];
      const par = s.layer === 0 ? 0.35 : s.layer === 1 ? 0.6 : 1;
      const sx = s.x - cam.x * par, sy = s.y - cam.y * par;
      if (sx < -4 || sx > cfg.viewW + 4 || sy < -4 || sy > cfg.viewH + 4) continue;
      const tw = 0.55 + 0.45 * Math.sin(now * 0.0016 + s.twinkle);
      ctx.globalAlpha = tw * (s.layer === 2 ? 1 : 0.75);
      ctx.fillStyle = s.warm ? '#ffd9a0' : '#cfe4ff';
      ctx.fillRect(sx, sy, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawPlanet(p, cam, now) {
    const sx = p.x - cam.x, sy = p.y - cam.y;
    if (sx < -p.r - 140 || sx > 1280 + p.r + 140 || sy < -p.r - 140 || sy > 800 + p.r + 140) return;
    // Atmosphere glow.
    const glow = ctx.createRadialGradient(sx, sy, p.r * 0.7, sx, sy, p.r * 1.55);
    glow.addColorStop(0, p.atmo);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - p.r * 1.6, sy - p.r * 1.6, p.r * 3.2, p.r * 3.2);
    // Ring, drawn behind and in front for depth.
    if (p.ring) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.42);
      ctx.strokeStyle = 'rgba(210,225,255,0.55)';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.75, p.r * 0.5, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,190,255,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.95, p.r * 0.58, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    // Body: lit from the upper left.
    const body = ctx.createRadialGradient(sx - p.r * 0.35, sy - p.r * 0.4, p.r * 0.1, sx, sy, p.r);
    body.addColorStop(0, p.color);
    body.addColorStop(0.75, p.color);
    body.addColorStop(1, p.dark);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(sx, sy, p.r, 0, Math.PI * 2); ctx.fill();
    // Surface marks: bands on the giant, craters elsewhere.
    ctx.save();
    ctx.beginPath(); ctx.arc(sx, sy, p.r, 0, Math.PI * 2); ctx.clip();
    if (p.id === 'nymeria') {
      const bands = ['rgba(255,255,255,0.16)', 'rgba(0,0,0,0.20)', 'rgba(255,210,160,0.14)', 'rgba(0,0,0,0.24)'];
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = bands[i % bands.length];
        ctx.fillRect(sx - p.r, sy - p.r + i * (p.r * 2 / 6), p.r * 2, p.r * 2 / 6);
      }
      ctx.fillStyle = 'rgba(255,120,90,0.5)';
      ctx.beginPath(); ctx.ellipse(sx + p.r * 0.3, sy + p.r * 0.25, p.r * 0.26, p.r * 0.15, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      const spots = [[-0.3, -0.2, 0.2], [0.25, 0.1, 0.14], [0.05, -0.45, 0.11], [-0.45, 0.35, 0.13], [0.4, -0.3, 0.09]];
      for (let i = 0; i < spots.length; i++) {
        ctx.beginPath();
        ctx.arc(sx + spots[i][0] * p.r, sy + spots[i][1] * p.r, spots[i][2] * p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.arc(sx - p.r * 0.2, sy - p.r * 0.55, p.r * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    if (p.ring) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.42);
      ctx.strokeStyle = 'rgba(220,232,255,0.75)';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.75, p.r * 0.5, 0, 0, Math.PI); ctx.stroke();
      ctx.restore();
    }
    // Name tag + surveyed stamp.
    text(p.name, sx, sy - p.r - 26, '700 13px "Courier New", monospace', '#eaf3ff', 'center');
    text(p.kind.toUpperCase(), sx, sy - p.r - 10, '11px "Courier New", monospace', '#9db8d6', 'center');
    if (p.surveyed) {
      text('✓ SURVEYED — ' + p.resource.toUpperCase(), sx, sy + p.r + 22, '700 11px "Courier New", monospace', '#7dffb0', 'center');
    } else {
      text('UNSURVEYED', sx, sy + p.r + 22, '11px "Courier New", monospace', '#ffb35a', 'center');
    }
  }

  function drawStation(st, cam, now) {
    const sx = st.x - cam.x, sy = st.y - cam.y;
    const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, st.r * 2.1);
    glow.addColorStop(0, 'rgba(255,210,122,0.30)');
    glow.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - st.r * 2.2, sy - st.r * 2.2, st.r * 4.4, st.r * 4.4);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(now * 0.0004);
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, st.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2a2118';
    ctx.beginPath(); ctx.arc(0, 0, st.r - 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd27a';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * st.r, Math.sin(a) * st.r, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
    text(st.name, sx, sy - st.r - 24, '700 13px "Courier New", monospace', '#ffe9b0', 'center');
    text('HOME — DOCK TO REFUEL', sx, sy - st.r - 8, '11px "Courier New", monospace', '#9db8d6', 'center');
  }

  function drawAsteroid(a, cam) {
    const sx = a.x - cam.x, sy = a.y - cam.y;
    if (sx < -40 || sx > 1320 || sy < -40 || sy > 840) return;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a.angle);
    ctx.fillStyle = 'rgb(' + Math.round(96 * a.shade + 40) + ',' + Math.round(88 * a.shade + 36) + ',' + Math.round(80 * a.shade + 34) + ')';
    ctx.beginPath();
    for (let v = 0; v < 8; v++) {
      const ang = (v / 8) * Math.PI * 2;
      const rad = a.r * (0.78 + 0.22 * Math.abs(Math.sin(v * 2.7 + a.r)));
      if (v === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawOre(o, cam, now) {
    const sx = o.x - cam.x, sy = o.y - cam.y;
    if (sx < -30 || sx > 1310 || sy < -30 || sy > 830) return;
    const pulse = 0.7 + 0.3 * Math.sin(now * 0.004 + o.phase);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.PI / 4);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#4df3ff';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.globalAlpha = pulse * 0.5;
    ctx.fillStyle = '#bffaff';
    ctx.fillRect(-3, -3, 6, 6);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawAnomaly(a, cam, now) {
    const sx = a.x - cam.x, sy = a.y - cam.y;
    if (sx < -40 || sx > 1320 || sy < -40 || sy > 840) return;
    const pulse = 0.6 + 0.4 * Math.sin(now * 0.003 + a.phase);
    ctx.strokeStyle = 'rgba(255,120,220,' + (0.5 * pulse + 0.3) + ')';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx, sy, 16 + 6 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ff78dc';
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    text('?', sx, sy + 4, '700 12px "Courier New", monospace', '#0a0612', 'center');
    text(a.investigated ? '✓ INVESTIGATED' : 'ANOMALY', sx, sy + 34, '11px "Courier New", monospace', a.investigated ? '#7dffb0' : '#ff9de8', 'center');
  }

  function drawShip(ship, cam, now) {
    const sx = ship.x - cam.x, sy = ship.y - cam.y;
    // Thruster trail.
    for (let i = 0; i < ship.trail.length; i++) {
      const t = ship.trail[i];
      ctx.globalAlpha = (t.life / 0.45) * 0.55;
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath(); ctx.arc(t.x - cam.x, t.y - cam.y, 3.5 + t.life * 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(ship.angle);
    // Engine flame.
    if (ship.thrusting) {
      const fl = 16 + Math.random() * 10;
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-14 - fl, 0); ctx.lineTo(-14, 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath(); ctx.moveTo(-14, -3); ctx.lineTo(-14 - fl * 0.55, 0); ctx.lineTo(-14, 3); ctx.closePath(); ctx.fill();
    }
    // Hull: a survey skiff, nose to the right.
    ctx.fillStyle = '#dfe9f5';
    ctx.beginPath();
    ctx.moveTo(20, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a7ba6';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Canopy + stripe.
    ctx.fillStyle = '#37c8e8';
    ctx.beginPath(); ctx.ellipse(6, 0, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5a3c';
    ctx.fillRect(-6, -2, 8, 4);
    // Nav light.
    ctx.fillStyle = (Math.floor(now / 400) % 2 === 0) ? '#ff4040' : '#801818';
    ctx.beginPath(); ctx.arc(-10, -8, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Scan ring while scanning.
    if (ship.scanTarget) {
      const p = ship.scanProgress;
      ctx.strokeStyle = 'rgba(55,224,212,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(sx, sy, 34 + p * 26, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(55,224,212,0.45)';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(sx, sy, 30, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
    }
    text('SSV KESTREL', sx, sy + 34, '700 11px "Courier New", monospace', '#eaf3ff', 'center');
  }

  function drawWaypoint(input, cam) {
    if (!input.waypoint) return;
    const sx = input.waypoint.x - cam.x, sy = input.waypoint.y - cam.y;
    ctx.strokeStyle = 'rgba(125,255,176,0.7)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#7dffb0';
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
  }

  function bar(x, y, w, h, frac, color, label, valueText) {
    // Label sits on the panel above the fill, so it stays readable at any level.
    panel(x, y, w, h);
    text(label, x + 12, y + 15, '700 10px "Courier New", monospace', '#9db8d6', 'left');
    text(valueText, x + w - 10, y + 15, '700 12px "Courier New", monospace', '#ffffff', 'right');
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 8, y + 20, w - 16, h - 28);
    ctx.fillStyle = color;
    ctx.fillRect(x + 8, y + 20, Math.max(0, (w - 16) * Math.min(1, Math.max(0, frac))), h - 28);
  }

  function drawHUD(s) {
    const cfg = s.cfg;
    // Top bar.
    panel(12, 12, 1256, 54);
    text('STARFALL SURVEY', 26, 34, '700 17px "Courier New", monospace', '#eaf3ff');
    text('THE VERIDIAN REACH', 26, 52, '11px "Courier New", monospace', '#7fa3c8');
    bar(300, 20, 190, 38, s.ship.fuel / cfg.fuelMax, s.ship.fuel < 25 ? '#ff5a3c' : '#37c8e8', 'FUEL', Math.round(s.ship.fuel) + '%');
    bar(502, 20, 150, 38, s.ship.hull / cfg.hullMax, s.ship.hull < 30 ? '#ff5a3c' : '#7dffb0', 'HULL', Math.round(s.ship.hull) + '%');
    text('ORE', 676, 32, '700 11px "Courier New", monospace', '#9db8d6');
    text(String(s.ore), 676, 52, '700 20px "Courier New", monospace', '#4df3ff');
    text('CREDITS', 760, 32, '700 11px "Courier New", monospace', '#9db8d6');
    text(String(s.credits), 760, 52, '700 20px "Courier New", monospace', '#ffd27a');
    text('SURVEYED', 880, 32, '700 11px "Courier New", monospace', '#9db8d6');
    text(s.surveyed + ' / 8', 880, 52, '700 20px "Courier New", monospace', '#7dffb0');
    text('TIME LEFT', 1000, 32, '700 11px "Courier New", monospace', '#9db8d6');
    const tl = Math.max(0, Math.ceil(s.timeLeft));
    const mm = String(Math.floor(tl / 60)).padStart(2, '0');
    const ss = String(tl % 60).padStart(2, '0');
    text(mm + ':' + ss, 1000, 52, '700 20px "Courier New", monospace', tl < 60 ? '#ff5a3c' : '#eaf3ff');
    text('SCORE', 1120, 32, '700 11px "Courier New", monospace', '#9db8d6');
    text(String(s.score), 1120, 52, '700 20px "Courier New", monospace', '#ffffff');

    // Discovery log, right side.
    panel(968, 78, 300, 300);
    text('DISCOVERY LOG', 984, 100, '700 13px "Courier New", monospace', '#ffd27a');
    ctx.strokeStyle = 'rgba(110,180,255,0.25)';
    ctx.beginPath(); ctx.moveTo(984, 108); ctx.lineTo(1252, 108); ctx.stroke();
    if (s.log.entries.length === 0) {
      text('No discoveries yet.', 984, 132, '12px "Courier New", monospace', '#7fa3c8');
      text('Fly to a planet and press E', 984, 150, '12px "Courier New", monospace', '#7fa3c8');
      text('to scan it. Ore glints cyan.', 984, 168, '12px "Courier New", monospace', '#7fa3c8');
    } else {
      let y = 130;
      for (let i = 0; i < Math.min(6, s.log.entries.length); i++) {
        const e = s.log.entries[i];
        text(e.time, 984, y, '700 11px "Courier New", monospace', '#37c8e8');
        const lines = wrapText(e.text, 34);
        for (let j = 0; j < lines.length && j < 2; j++) {
          text(lines[j], 984, y + 15 + j * 14, '12px "Courier New", monospace', '#d7e6f5');
        }
        y += 15 + Math.min(2, lines.length) * 14 + 8;
        if (y > 360) break;
      }
    }

    // Minimap, bottom left.
    const mw = 210, mh = 150;
    panel(12, 800 - mh - 12, mw, mh);
    text('STAR MAP', 24, 800 - mh + 6, '700 11px "Courier New", monospace', '#9db8d6');
    const mx = 24, my = 800 - mh + 14, mw2 = mw - 24, mh2 = mh - 26;
    const px = function (x) { return mx + (x / cfg.worldW) * mw2; };
    const py = function (y) { return my + (y / cfg.worldH) * mh2; };
    ctx.strokeStyle = 'rgba(110,180,255,0.25)';
    ctx.strokeRect(mx, my, mw2, mh2);
    for (let i = 0; i < s.world.planets.length; i++) {
      const p = s.world.planets[i];
      ctx.fillStyle = p.surveyed ? '#7dffb0' : p.color;
      ctx.beginPath(); ctx.arc(px(p.x), py(p.y), p.surveyed ? 4 : 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(px(s.world.station.x) - 3, py(s.world.station.y) - 3, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(px(s.ship.x), py(s.ship.y) - 5);
    ctx.lineTo(px(s.ship.x) - 4, py(s.ship.y) + 4);
    ctx.lineTo(px(s.ship.x) + 4, py(s.ship.y) + 4);
    ctx.closePath(); ctx.fill();

    // Context hint, bottom centre.
    if (s.hint) {
      const w = ctx.measureText(s.hint).width + 28;
      panel((1280 - w) / 2, 800 - 46, w, 30);
      text(s.hint, 640, 800 - 26, '700 13px "Courier New", monospace', '#eaf3ff', 'center');
    }
  }

  function drawBanner(banner, now) {
    if (!banner) return;
    const age = (now - banner.at) / 1000;
    if (age > 3.2) return;
    const alpha = age < 0.3 ? age / 0.3 : age > 2.6 ? (3.2 - age) / 0.6 : 1;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const w = 640;
    panel((1280 - w) / 2, 150, w, 96);
    ctx.strokeStyle = 'rgba(125,255,176,0.8)';
    ctx.lineWidth = 2;
    rr((1280 - w) / 2, 150, w, 96, 8);
    ctx.stroke();
    text(banner.title, 640, 186, '700 24px "Courier New", monospace', '#7dffb0', 'center');
    text(banner.sub, 640, 214, '14px "Courier New", monospace', '#eaf3ff', 'center');
    text(banner.line, 640, 234, '12px "Courier New", monospace', '#9db8d6', 'center');
    ctx.globalAlpha = 1;
  }

  function drawTitle(s, now) {
    ctx.fillStyle = 'rgba(3,6,13,0.55)';
    ctx.fillRect(0, 0, 1280, 800);
    text('STARFALL', 640, 240, '700 84px "Courier New", monospace', '#eaf3ff', 'center');
    text('SURVEY', 640, 320, '700 84px "Courier New", monospace', '#37c8e8', 'center');
    text('— CHART THE VERIDIAN REACH —', 640, 360, '700 18px "Courier New", monospace', '#ffd27a', 'center');
    text('Pilot the survey skiff SSV Kestrel. Scan all 8 worlds, gather ore,', 640, 420, '16px "Courier New", monospace', '#d7e6f5', 'center');
    text('mind your fuel, and make it home before the mission clock runs out.', 640, 444, '16px "Courier New", monospace', '#d7e6f5', 'center');
    text('WASD / ARROWS thrust      CLICK set course      E scan      SPACE brake', 640, 496, '700 14px "Courier New", monospace', '#9db8d6', 'center');
    // The launch line blinks in play; a frozen screenshot always shows it.
    if (s.frozen || Math.floor(now / 500) % 2 === 0) {
      text('CLICK OR PRESS ENTER TO LAUNCH', 640, 560, '700 18px "Courier New", monospace', '#7dffb0', 'center');
    }
    text('8 worlds  ·  6 anomalies  ·  1 clock — 8:00 to chart them all', 640, 620, '13px "Courier New", monospace', '#7fa3c8', 'center');
  }

  function drawEnd(s, title, titleColor, lines) {
    ctx.fillStyle = 'rgba(3,6,13,0.72)';
    ctx.fillRect(0, 0, 1280, 800);
    panel(340, 190, 600, 380);
    text(title, 640, 260, '700 40px "Courier New", monospace', titleColor, 'center');
    let y = 310;
    for (let i = 0; i < lines.length; i++) {
      text(lines[i], 640, y, '16px "Courier New", monospace', '#d7e6f5', 'center');
      y += 30;
    }
    text('SCORE  ' + s.score, 640, y + 16, '700 26px "Courier New", monospace', '#ffd27a', 'center');
    text('Press R to fly again', 640, y + 62, '700 14px "Courier New", monospace', '#7dffb0', 'center');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(3,6,13,0.6)';
    ctx.fillRect(0, 0, 1280, 800);
    text('PAUSED', 640, 380, '700 48px "Courier New", monospace', '#eaf3ff', 'center');
    text('Press P to resume', 640, 424, '16px "Courier New", monospace', '#9db8d6', 'center');
  }

  return {
    draw: function draw(s) {
      const cfg = s.cfg;
      const now = s.now;
      // Camera follows the ship; on the title screen it drifts over the map.
      let cam;
      if (s.mode === 'title') {
        const t = now * 0.00003;
        cam = {
          x: (Math.sin(t) * 0.5 + 0.5) * (cfg.worldW - cfg.viewW),
          y: (Math.cos(t * 0.7) * 0.5 + 0.5) * (cfg.worldH - cfg.viewH),
        };
      } else if (s.frozen && s.cam) {
        cam = s.cam;
      } else {
        cam = {
          x: Math.max(0, Math.min(cfg.worldW - cfg.viewW, s.ship.x - cfg.viewW / 2)),
          y: Math.max(0, Math.min(cfg.worldH - cfg.viewH, s.ship.y - cfg.viewH / 2)),
        };
      }
      drawBackground(cam, s.world, cfg, now);
      for (let i = 0; i < s.world.planets.length; i++) drawPlanet(s.world.planets[i], cam, now);
      drawStation(s.world.station, cam, now);
      for (let i = 0; i < s.world.asteroids.length; i++) drawAsteroid(s.world.asteroids[i], cam);
      for (let i = 0; i < s.world.oreNodes.length; i++) {
        if (!s.world.oreNodes[i].taken) drawOre(s.world.oreNodes[i], cam, now);
      }
      for (let i = 0; i < s.world.anomalies.length; i++) drawAnomaly(s.world.anomalies[i], cam, now);
      drawWaypoint(s.input, cam);
      drawShip(s.ship, cam, now);
      if (s.mode !== 'title') drawHUD(s);
      drawBanner(s.banner, now);
      if (s.mode === 'title') drawTitle(s, now);
      if (s.mode === 'paused') drawPaused();
      if (s.mode === 'complete') {
        drawEnd(s, 'CHART COMPLETE', '#7dffb0', [
          'All 8 worlds of the Veridian Reach surveyed.',
          'Worlds charted: ' + s.surveyed + ' / 8    Ore hauled: ' + s.ore + '    Credits: ' + s.credits,
          'Time to spare: ' + s.timeLeftText + '    Hull: ' + Math.round(s.ship.hull) + '%',
          'The Reach is mapped. The Kestrel flies home a legend.',
        ]);
      }
      if (s.mode === 'failed') {
        drawEnd(s, s.failTitle || 'MISSION LOST', '#ff5a3c', [
          s.failLine || 'The Kestrel did not make it home.',
          'Worlds charted: ' + s.surveyed + ' / 8    Ore hauled: ' + s.ore + '    Credits: ' + s.credits,
          'The Reach keeps its secrets — this time.',
        ]);
      }
    },
  };
};
