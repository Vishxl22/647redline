// The names of the mods on a car. The garage cards and the car page both use this file.

import { styleKinds } from '../../data/mod-kinds.js';
import { powerEstimates } from '../../data/power-estimates.js';

// 'Tune', 'Wheels'... or '' for "Something else".
export function getKindName(kindId) {
  const powerKinds = powerEstimates.flatMap((estimate) => estimate.mods);
  const kind = [...styleKinds, ...powerKinds].find((item) => item.id === kindId);

  return kind?.shortName ?? kind?.name ?? '';
}

// What the owner typed: 'Nardi Steering wheel'. Both boxes can be empty.
export function getModDetails(mod) {
  return [mod.brand, mod.name].filter(Boolean).join(' ');
}

// 'Tune, Wheels, CarPlay and 2 more'
export function modNamesText(mods, most) {
  const all = mods.map((mod) => getKindName(mod.kind) || mod.name);
  const names = [...new Set(all)]; // two sets of lights are listed once
  const extra = names.length - most;

  if (names.length === 0) {
    return 'none yet';
  }
  return extra > 0 ? `${names.slice(0, most).join(', ')} and ${extra} more` : names.join(', ');
}
