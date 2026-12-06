/* Starfall Survey — deterministic seeded random numbers (mulberry32).
   One job: the same seed always builds the same Reach, so a screenshot
   can be taken twice and the game stays fair for every pilot. A seed of 0
   still works: the increment below moves it off zero on the first call. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.makeRandom = function makeRandom(seed) {
  let a = seed >>> 0;
  function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next: next,
    range: function (lo, hi) { return lo + next() * (hi - lo); },
    int: function (lo, hi) { return Math.floor(lo + next() * (hi - lo + 1)); },
    pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
  };
};
