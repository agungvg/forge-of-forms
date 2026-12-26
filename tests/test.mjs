// Run: node tests/test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert';
const require = createRequire(import.meta.url);
const L = require('../logic.js');
let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; console.log('ok -', msg); };

// Shift structure
const shift = L.makeShift(20261226);
ok(shift.length === 8, 'shift has 8 orders');
ok(new Set(shift.map(o => o.customer.name)).size === 8, 'customers are unique');
ok(shift[7].finale === true && shift.slice(0, 7).every(o => !o.finale), 'order 8 is the finale');
ok(shift.every(o => o.reward >= 60 && o.seconds >= 36 && o.seconds <= 50), 'rewards/timers in range');
ok(JSON.stringify(L.makeShift(20261226)) === JSON.stringify(shift), 'same seed = same shift (deterministic)');
ok(JSON.stringify(L.makeShift(1)) !== JSON.stringify(shift), 'different seed = different shift');

// Clues never leak the answer label, and every trait has a clue
for (const o of shift) {
  const clues = L.cluesFor(o);
  assert.equal(clues.length, 3);
  const labels = [L.byId(L.FORMS, o.want.form).label, L.byId(L.MATERIALS, o.want.material).label, L.byId(L.AURAS, o.want.aura).label];
  labels.forEach(lab => assert.ok(!clues.join(' ').toLowerCase().includes(lab.toLowerCase()), 'clue leaks label ' + lab));
}
n++; console.log('ok - clues describe, never name, the wanted traits');
ok(new Set([...L.FORMS, ...L.MATERIALS, ...L.AURAS].map(x => x.clue)).size === 12, 'all 12 clues unique (decodable)');
ok(L.FORMS.length * L.MATERIALS.length * L.AURAS.length === 64, '64 relic combinations');

// Scoring
const order = shift[0];
const perfect = L.scoreForge(order, { ...order.want }, 30, 2);
ok(perfect.perfect && perfect.hits === 3, 'exact choice = perfect');
ok(perfect.coins === order.reward + 40 + 30 + 20, 'perfect coins = reward+40+time+combo');
const wrongForm = L.FORMS.find(f => f.id !== order.want.form).id;
const two = L.scoreForge(order, { ...order.want, form: wrongForm }, 30, 2);
ok(two.hits === 2 && two.coins === Math.round(order.reward * 2 / 3), '2/3 pays 2/3 reward, no bonuses');
const zero = L.scoreForge(order, { form: wrongForm,
  material: L.MATERIALS.find(m => m.id !== order.want.material).id,
  aura: L.AURAS.find(a => a.id !== order.want.aura).id }, 30, 5);
ok(zero.hits === 0 && zero.coins === 0, '0/3 pays 0');
ok(L.scoreForge(order, { ...order.want }, -5, 99).coins === order.reward + 40 + 50, 'time bonus floored, combo capped at 5');

// A perfect-play shift is winnable and reaches top rank; playtime fits 3-15 min
let coins = 0, combo = 0;
for (const o of shift) { const s = L.scoreForge(o, { ...o.want }, 20, combo); coins += s.coins; combo++; }
ok(coins >= 1500, 'perfect shift coins >= 1500 (got ' + coins + ')');
ok(L.rankFor(coins, 8).stars === 3, 'perfect shift = 3 stars');
const totalSeconds = shift.reduce((a, o) => a + o.seconds, 0);
ok(totalSeconds >= 180 && totalSeconds <= 900, 'max shift length ' + totalSeconds + 's fits 3-15 min window');
ok(L.rankFor(0, 0).stars === 0 && L.rankFor(800, 2).stars === 2, 'rank thresholds sane');

// Free Forge determinism + validation
const r1 = L.relicFromPrompt('A Tiny Lighthouse for a Homesick Comet');
const r2 = L.relicFromPrompt('a tiny lighthouse for a homesick comet');
ok(JSON.stringify(r1) === JSON.stringify(r2), 'same prompt (any case) = same relic');
ok(L.relicFromPrompt('   ') === null && L.relicFromPrompt('') === null, 'empty prompt rejected');
ok(['Common', 'Fine', 'Rare', 'Legendary'].includes(r1.rarity), 'rarity assigned');
const rarities = new Set(Array.from({ length: 400 }, (_, i) => L.relicFromPrompt('prompt ' + i).rarity));
ok(rarities.size === 4, 'all rarities reachable');

console.log('\nALL ' + n + ' TESTS PASSED');
