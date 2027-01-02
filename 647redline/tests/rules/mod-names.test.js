// The names of the mods on a garage car.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { styleKinds } from '../../public/data/mod-kinds.js';
import { powerEstimates } from '../../public/data/power-estimates.js';
import { getKindName, getModDetails, modNamesText } from '../../public/js/garage/mod-names.js';

test('a long list of mods is cut short, and doubles are listed once', () => {
  const mods = [
    { kind: 'lights' },
    { kind: 'lights' },
    { kind: 'tune' },
    { kind: 'other', name: 'Roof rack' },
  ];

  assert.equal(modNamesText(mods, 5), 'Lights, Tune, Roof rack');
  assert.equal(modNamesText(mods, 2), 'Lights, Tune and 1 more');
  assert.equal(modNamesText([], 5), 'none yet');
});

test('details leave out an empty brand or name', () => {
  assert.equal(getModDetails({ brand: 'A brand', name: 'Big one' }), 'A brand Big one');
  assert.equal(getModDetails({ brand: '', name: 'Big one' }), 'Big one');
  assert.equal(getModDetails({ brand: '', name: '' }), '');
});

test('every kind has its own id and a name', () => {
  const powerIds = new Set(powerEstimates.flatMap(({ mods }) => mods.map((mod) => mod.id)));
  const ids = [...styleKinds.map((kind) => kind.id), ...powerIds];

  assert.equal(new Set([...ids, 'other']).size, ids.length + 1);
  assert.ok(ids.every((id) => getKindName(id)));
});
