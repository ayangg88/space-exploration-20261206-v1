/* Starfall Survey — the discovery log. One job: remember what was found,
   in mission-clock order, newest first. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.createLog = function createLog() {
  const entries = [];
  const maxEntries = 40;
  return {
    entries: entries,
    maxEntries: maxEntries,
    add: function (clockText, text) {
      entries.unshift({ time: clockText, text: text });
      if (entries.length > maxEntries) entries.length = maxEntries;
    },
    count: function () { return entries.length; },
  };
};
