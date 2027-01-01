// POWER ESTIMATES
// Used by the "Estimated power" chart. These are not 647Redline dyno runs.
// They come from runs and claims published online, so keep the source with every number.
//
// stockCurve   A smooth line for a stock car. The note above each one says what it was matched to.
// products     The ids of the parts that show this chart.
// setups       The buttons above the chart. Each one lists the mods it includes.
// low, high    The gain in wheel horsepower at the top of the curve.
// hasEngineSound  true adds the recording, which is a VQ35DE. Leave it out for other engines.
// offRoad      true adds an "off-road use only" note.

export const vq35deEstimate = {
  engine: 'VQ35DE',
  products: ['plenum-spacer'],
  hasEngineSound: true,

  setups: [
    { name: 'Spacer only', mods: ['spacer'] },
    { name: 'Spacer + test pipes', mods: ['spacer', 'test-pipes'] },
    { name: 'Spacer + tune', mods: ['spacer', 'tune'] },
    { name: 'Spacer + test pipes + tune', mods: ['spacer', 'test-pipes', 'tune'] },
  ],

  // [rpm, wheel horsepower], matched to stock 2003 to 2006 cars that made about 222 to 242.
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

export const vq37vhrEstimate = {
  engine: 'VQ37VHR',
  products: ['vq37-intake'],

  // There is no "intakes only" button, because these intakes need a tune.
  setups: [
    { name: 'Intakes + tune', mods: ['intakes', 'tune'] },
    { name: 'Intakes + tune + cat-back exhaust', mods: ['intakes', 'tune', 'cat-back'] },
  ],

  // [rpm, wheel horsepower]. MotoIQ measured 277 at 7500 rpm and a torque peak of 204 lb-ft
  // at 3500 rpm on a 370Z with the stock airboxes. The points between are estimated from those two.
  // https://motoiq.com/stillens-gen-3-nissan-370z-air-intake-tested/2/
  stockCurve: [
    [4000, 154],
    [4500, 173],
    [5000, 193],
    [5500, 212],
    [6000, 231],
    [6500, 248],
    [7000, 264],
    [7500, 277],
  ],

  lowestPower: 150,
  highestPower: 330,

  mods: [
    {
      id: 'intakes',
      name: '3 inch long tube intakes',
      low: 5,
      high: 15,
      source:
        'A 370Z guide lists 5 to 15 for the Z1 3 inch kit. MotoIQ measured 9 with a Stillen long tube kit. Stillen claims 17.5 for it.',
      links: [
        ['370Z guide', 'https://drivurs.com/academy/brands/nissan/370z/3-7/performance-guide/'],
        ['MotoIQ dyno', 'https://motoiq.com/stillens-gen-3-nissan-370z-air-intake-tested/2/'],
        [
          'Maker claim',
          'https://stillen.com/products/2009-2019-nissan-370z-air-intake-gen-3-dual-hi-flow-ultra-long-tube-z34-oil-filter-402852',
        ],
      ],
    },
    {
      id: 'tune',
      name: 'Tune',
      low: 5,
      high: 15,
      source: 'The same guide lists 5 to 15 on 93 octane for a car close to stock.',
      links: [
        ['370Z guide', 'https://drivurs.com/academy/brands/nissan/370z/3-7/performance-guide/'],
      ],
    },
    {
      id: 'cat-back',
      name: 'Cat-back exhaust',
      low: 3,
      high: 12,
      source: 'The same guide lists 3 to 12 on 93 octane.',
      links: [
        ['370Z guide', 'https://drivurs.com/academy/brands/nissan/370z/3-7/performance-guide/'],
      ],
    },
  ],

  // Soho Motorsports reported up to 25 on a tuned G37 with its own intakes, close to the top of this range.
  shareOfExtraMods: 0.75,
  totalSource: [
    'Tuned G37 with intakes',
    'https://sohomotorsports.com/blogs/news/soho-motorsports-370z-g37-cold-air-intake-kit-69-mm',
  ],
};

// The chart looks for its part in this list. Add new engines here.
export const powerEstimates = [vq35deEstimate, vq37vhrEstimate];
