/* Starfall Survey — tuning, world layout and the Veridian Reach planet table.
   One job: every number and name the game plays with lives here. */
'use strict';
window.Starfall = window.Starfall || {};
Starfall.config = {
  seed: 20261206,
  viewW: 1280,
  viewH: 800,
  worldW: 2600,
  worldH: 1800,
  missionSeconds: 480,          // 8:00 on the mission clock
  fuelMax: 100,
  hullMax: 100,
  thrustAccel: 270,             // world units per second squared
  maxSpeed: 340,
  damping: 0.55,                // exponential velocity damping per second
  brakePower: 2.6,
  fuelBurn: 3.1,                // fuel per second at full thrust
  autopilotSpeed: 250,
  scanRange: 300,
  scanSeconds: 1.6,
  dockRange: 120,
  dockSpeedMax: 60,             // must be drifting this slowly to dock
  refuelRate: 16,               // fuel per second while docked
  orePickupRange: 30,
  asteroidCount: 42,
  oreNodeCount: 24,
  anomalyCount: 6,
  scanReward: 120,              // credits per surveyed planet
  oreReward: 15,                // credits per ore crystal
  anomalyReward: 80,
  winTimeBonus: 2,              // score per second left on the clock
  winHullBonus: 2,              // score per hull point left

  // The eight worlds worth reaching. Fixed positions, so every pilot flies the same Reach.
  planets: [
    { id: 'emberfall', name: 'EMBERFALL', x: 700, y: 420, r: 58, color: '#ff7a2f', dark: '#7a2400', atmo: 'rgba(255,122,47,0.35)', ring: false, kind: 'lava world', resource: 'Igneous Ore', credits: 120, blurb: 'Rivers of molten basalt. The ore here is almost pure.' },
    { id: 'thale', name: 'THALE', x: 1150, y: 300, r: 64, color: '#2f9dff', dark: '#0a2f66', atmo: 'rgba(47,157,255,0.35)', ring: false, kind: 'ocean world', resource: 'Abyssal Water', credits: 120, blurb: 'One ocean, no land. Something glows in the deep trenches.' },
    { id: 'virelle', name: 'VIRELLE', x: 1900, y: 420, r: 56, color: '#4dd06a', dark: '#0d4d22', atmo: 'rgba(77,208,106,0.32)', ring: false, kind: 'jungle world', resource: 'Xenospores', credits: 120, blurb: 'A canopy that breathes. Spore clouds drift for kilometres.' },
    { id: 'duskmere', name: 'DUSKMERE', x: 2250, y: 950, r: 52, color: '#bfe8ff', dark: '#3d6a8a', atmo: 'rgba(191,232,255,0.32)', ring: false, kind: 'ice world', resource: 'Glacial Cores', credits: 120, blurb: 'Ice a kilometre thick, and a warm signal underneath it.' },
    { id: 'pyrrhos', name: 'PYRRHOS', x: 2050, y: 1450, r: 62, color: '#e05252', dark: '#5e1408', atmo: 'rgba(224,82,82,0.30)', ring: false, kind: 'desert world', resource: 'Sunstone', credits: 120, blurb: 'Red dunes under twin suns. Sunstone glints in every hollow.' },
    { id: 'nymeria', name: 'NYMERIA', x: 1350, y: 1350, r: 88, color: '#a678e8', dark: '#3d1f66', atmo: 'rgba(166,120,232,0.35)', ring: true, kind: 'gas giant', resource: 'Storm Gas', credits: 140, blurb: 'A storm bigger than moons, ringed in ice and light.' },
    { id: 'ostryn', name: 'OSTRYN', x: 650, y: 1450, r: 48, color: '#37e0d4', dark: '#0a4d4a', atmo: 'rgba(55,224,212,0.32)', ring: true, kind: 'crystal world', resource: 'Prism Shards', credits: 140, blurb: 'The whole surface is one faceted crystal, humming faintly.' },
    { id: 'varkesh', name: 'VARKESH', x: 220, y: 360, r: 54, color: '#c98a5a', dark: '#4a2410', atmo: 'rgba(201,138,90,0.30)', ring: false, kind: 'ash world', resource: 'Ash Diamonds', credits: 140, blurb: 'Volcanic ash, and diamonds pressed out of the dark.' },
  ],

  station: { id: 'hearthgate', name: 'HEARTHGATE STATION', x: 380, y: 900, r: 36, color: '#ffd27a', kind: 'home station' },

  anomalies: [
    { id: 'probe-k7', name: 'DERELICT PROBE K-7', blurb: 'A probe from the first survey, 40 years silent. Its memory core is intact.' },
    { id: 'choir', name: 'SIGNAL: THE CHOIR', blurb: 'A repeating signal in no known language. It sounds almost like singing.' },
    { id: 'relay', name: 'ABANDONED RELAY', blurb: 'A comm relay, dead for decades. Its log names a world nobody charted.' },
    { id: 'capsule', name: 'FROZEN CAPSULE', blurb: 'An escape capsule, frozen mid-drift. A name is scratched inside the hatch.' },
    { id: 'monolith', name: 'ANCIENT MONOLITH', blurb: 'Black stone, older than the Reach itself. It is warm to the scan.' },
    { id: 'freighter', name: 'GHOST FREIGHTER', blurb: 'A freighter with its lights on and nobody home. Cargo bay still sealed.' },
  ],
};
