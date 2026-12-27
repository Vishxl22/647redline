// POWER ESTIMATES
// Used by the "Estimated power" chart. These are not 647Redline dyno runs.
// They come from runs and claims published online, so keep the source with every number.
//
// stockCurve   A smooth line drawn to match stock 2003 to 2006 cars that made about 222 to 242 wheel hp.
// products     The ids of the parts that show this chart.
// setups       The buttons above the chart. Each one lists the mods it includes.
// low, high    The gain in wheel horsepower at the top of the curve.
// offRoad      true adds an "off-road use only" note.

export const vq35deEstimate = {
  engine: 'VQ35DE',
  products: ['plenum-spacer'],

  setups: [
    { name: 'Spacer only', mods: ['spacer'] },
    { name: 'Spacer + test pipes', mods: ['spacer', 'test-pipes'] },
    { name: 'Spacer + tune', mods: ['spacer', 'tune'] },
    { name: 'Spacer + test pipes + tune', mods: ['spacer', 'test-pipes', 'tune'] },
  ],

  // [rpm, wheel horsepower]
  stockCurve: [
    [4000, 163],
    [4500, 187],
    [4800, 201],
    [5200, 215],
    [5600, 224],
    [6000, 229],
    [6200, 230],
    [6400, 229],
    [6600, 226],
  ],

  // The chart starts above zero so the difference is easy to see. The page says so too.
  lowestPower: 150,
  highestPower: 270,

  mods: [
    {
      id: 'spacer',
      name: '5/16" plenum spacer',
      low: 4,
      high: 11,
      source:
        'One owner measured about 4 hp on a car with an intake and exhaust. Motordyne claims 9 to 11 for its own 5/16" spacer.',
      links: [
        [
          'Owner dyno',
          'https://my350z.com/forum/intake-exhaust/183864-motordyne-5-16-plenum-spacer-dyno-before-and-after.html',
        ],
        ['Maker claim', 'https://low-offset.com/nissan/350z-plenum-spacer-guide/'],
      ],
    },
    {
      id: 'test-pipes',
      name: 'Test pipes',
      low: 3,
      high: 10,
      offRoad: true,
      source: 'A G35 owner measured 3.4 hp at the peak. AAM claims 8 to 10 on a stock 2004 350Z.',
      links: [
        [
          'Owner dyno',
          'https://my350z.com/forum/g35-g37/44427-test-pipe-install-with-dyno-and-sound.html',
        ],
        ['Maker claims', 'https://www.drifted.com/350z-test-pipes/'],
      ],
    },
    {
      id: 'tune',
      name: 'Tune',
      low: 8,
      high: 13,
      source: 'A range given by a 350Z owner on a forum for this engine with bolt-on parts.',
      links: [
        [
          'Forum thread',
          'https://my350z.com/forum/tuning/475974-power-after-uprev-and-test-pipes.html',
        ],
      ],
    },
  ],

  // Gains do not add up fully. The biggest one counts in full and the others count for this share.
  // Owners reported 261 and 273 wheel hp with these mods plus an intake and exhaust.
  shareOfExtraMods: 0.75,
  totalSource: [
    'Tuned bolt-on cars',
    'https://my350z.com/forum/engine-and-drivetrain/611182-2003-de-bolt-ons-how-much-power.html',
  ],
};
