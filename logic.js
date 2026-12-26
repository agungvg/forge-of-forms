// FORGE OF FORMS — pure game logic (browser + Node tests share this file).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ForgeLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FORMS = [
    { id: 'orb',   label: 'Moon Orb',    icon: '●', clue: 'round as a full moon over the harbour' },
    { id: 'spire', label: 'Sky Spire',   icon: '▲', clue: 'tall and pointed, like a lighthouse tooth' },
    { id: 'bloom', label: 'Star Bloom',  icon: '✿', clue: 'petals opening toward first light' },
    { id: 'prism', label: 'Prism Cube',  icon: '◆', clue: 'flat faces, sharp corners, honest geometry' }
  ];
  var MATERIALS = [
    { id: 'gold',     label: 'Sun Gold',      icon: '◎', clue: 'warm metal that remembers noon',        color: '#e8a91c', dark: '#9a6408', light: '#ffd968' },
    { id: 'jade',     label: 'River Jade',    icon: '◍', clue: 'green stone polished by a slow river',  color: '#1f9d74', dark: '#0d5c42', light: '#7fe3c0' },
    { id: 'obsidian', label: 'Night Obsidian',icon: '⬢', clue: 'black glass born inside a volcano',     color: '#3a3f5c', dark: '#171a2e', light: '#9aa3d6' },
    { id: 'pearl',    label: 'Dawn Pearl',    icon: '○', clue: 'pale shine from a shell that kept secrets', color: '#e8dcc8', dark: '#a08b66', light: '#fffaf0' }
  ];
  var AURAS = [
    { id: 'ember', label: 'Ember Aura', icon: '♨', clue: 'sparks that rise like campfire fireflies', color: '#ff7a2f' },
    { id: 'tide',  label: 'Tide Aura',  icon: '≈', clue: 'a slow blue breathing, in and out',        color: '#2fb7d8' },
    { id: 'storm', label: 'Storm Aura', icon: 'ϟ', clue: 'it crackles a second before the rain',     color: '#ffd23f' },
    { id: 'star',  label: 'Star Aura',  icon: '✦', clue: 'tiny lights orbiting, patient as planets', color: '#c9b8ff' }
  ];
  var CUSTOMERS = [
    { name: 'Captain Sari', role: 'harbour pilot' }, { name: 'Old Bimo', role: 'clock repairer' },
    { name: 'Nara the Cartographer', role: 'map maker' }, { name: 'Pip', role: 'kite runner' },
    { name: 'Madame Lintang', role: 'opera singer' }, { name: 'Raka', role: 'night gardener' },
    { name: 'The Twins', role: 'lighthouse keepers' }, { name: 'Professor Ayu', role: 'comet watcher' },
    { name: 'Dewi', role: 'ferry conductor' }, { name: 'Pak Tano', role: 'toy maker' }
  ];
  var RELIC_NAMES = ['Relic of the First Prompt','Moonkeeper','Little Lighthouse','The Patient Star',
    'Harbour Heart','Comet in a Jar','Grandmother\u2019s Compass','The Singing Stone','Pocket Sunrise','Key to Chapter One'];

  // Deterministic PRNG so a seed always deals the same shift (shareable / testable).
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

  // One shift = 8 orders. Later orders pay more; order 8 is the Chapter Zero commission.
  function makeShift(seed) {
    var rng = mulberry32(seed);
    var usedCustomers = {}, orders = [];
    for (var i = 0; i < 8; i++) {
      var c;
      do { c = pick(rng, CUSTOMERS); } while (usedCustomers[c.name]);
      usedCustomers[c.name] = true;
      orders.push({
        index: i,
        customer: c,
        want: { form: pick(rng, FORMS).id, material: pick(rng, MATERIALS).id, aura: pick(rng, AURAS).id },
        reward: 60 + i * 20 + Math.floor(rng() * 21),
        seconds: 50 - i * 2,
        finale: i === 7
      });
    }
    return orders;
  }

  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function cluesFor(order) {
    return [byId(FORMS, order.want.form).clue, byId(MATERIALS, order.want.material).clue, byId(AURAS, order.want.aura).clue];
  }

  // Match: each trait 1/3. Perfect = all three.
  function scoreForge(order, choice, secondsLeft, combo) {
    var hits = 0, detail = {};
    ['form', 'material', 'aura'].forEach(function (k) {
      detail[k] = choice[k] === order.want[k];
      if (detail[k]) hits++;
    });
    var match = hits / 3;
    var base = Math.round(order.reward * match);
    var perfectBonus = hits === 3 ? 40 : 0;
    var timeBonus = hits === 3 ? Math.max(0, Math.round(secondsLeft)) : 0;
    var comboBonus = hits === 3 ? Math.min(combo, 5) * 10 : 0;
    return { hits: hits, detail: detail, match: match, coins: base + perfectBonus + timeBonus + comboBonus,
             base: base, perfectBonus: perfectBonus, timeBonus: timeBonus, comboBonus: comboBonus, perfect: hits === 3 };
  }

  function rankFor(coins, perfects) {
    if (coins >= 1500 && perfects >= 6) return { title: 'Grand Forger of Chapter Zero', stars: 3 };
    if (coins >= 1100) return { title: 'Master of Forms', stars: 3 };
    if (coins >= 700) return { title: 'Journeyman Forger', stars: 2 };
    if (coins >= 350) return { title: 'Apprentice of the Moon Atelier', stars: 1 };
    return { title: 'Spark Carrier', stars: 0 };
  }

  // Free Forge: any prompt -> deterministic relic (demo generator; see tools/tripo_generate.py).
  function relicFromPrompt(prompt) {
    var clean = String(prompt || '').trim().toLowerCase();
    if (!clean) return null;
    var h = hashString(clean), rng = mulberry32(h);
    var form = pick(rng, FORMS), material = pick(rng, MATERIALS), aura = pick(rng, AURAS);
    var roll = rng();
    var rarity = roll > 0.92 ? 'Legendary' : roll > 0.72 ? 'Rare' : roll > 0.4 ? 'Fine' : 'Common';
    return { prompt: clean, form: form.id, material: material.id, aura: aura.id,
             name: RELIC_NAMES[h % RELIC_NAMES.length], rarity: rarity, seed: h };
  }

  return { FORMS: FORMS, MATERIALS: MATERIALS, AURAS: AURAS, CUSTOMERS: CUSTOMERS,
           makeShift: makeShift, cluesFor: cluesFor, scoreForge: scoreForge,
           rankFor: rankFor, relicFromPrompt: relicFromPrompt, hashString: hashString, byId: byId };
});
