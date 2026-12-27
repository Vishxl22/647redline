// POWER ESTIMATES
// Used by the "Estimated power" chart. These are not 647Redline dyno runs.
// They come from runs and claims published online, so keep the source with every number.
//
// stockCurve   A smooth line drawn to match stock 2003 to 2006 cars that made about 222 to 242 wheel hp.
// low, high    The gain in wheel horsepower at the top of the curve.
// offRoad      true adds an "off-road use only" note.

export const vq35deEstimate = {
  engine: 'VQ35DE',

  // [rpm, wheel horsepower]
  stockCurve: [
    [2000, 70],
    [2500, 93],
    [3000, 116],
    [3500, 139],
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
      id: 'intake',
      name: 'Intake',
      low: 0,
      high: 8,
      source:
        'One forum test found no gain over a K&N intake. K&N lists 7.7 hp for its 2003 350Z kit, and Speed Academy measured 5.2 on a G35.',
      links: [
        [
          'Forum test',
          'https://my350z.com/forum/engine-and-drivetrain/22263-350z-test-results-2.html?nojs=1',
        ],
        ['K&N sheet', 'https://sdda.semadata.org/Standard/KN Engineering Inc/69-7070_dyno.pdf'],
        ['Speed Academy', 'https://speed.academy/infiniti-g35-bolt-on-power-adders-nissan-vq/2/'],
      ],
    },
    {
      id: 'cat-back',
      name: 'Cat-back exhaust',
      low: 6,
      high: 9,
      source:
        'A 350Z gained 6.7 hp with a Magnaflow system. A G35 gained 8.4 with a Stillen system.',
      links: [
        [
          'Magnaflow run',
          'https://my350z.com/forum/intake-exhaust/22266-new-magnaflow-exhaust-numbers.html',
        ],
        ['Speed Academy', 'https://speed.academy/infiniti-g35-bolt-on-power-adders-nissan-vq/2/'],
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
  // 0.75 keeps the total close to owners who reported 261 and 273 wheel hp with bolt-ons and a tune.
  shareOfExtraMods: 0.75,
  totalSource: [
    'Tuned bolt-on cars',
    'https://my350z.com/forum/engine-and-drivetrain/611182-2003-de-bolt-ons-how-much-power.html',
  ],
};
