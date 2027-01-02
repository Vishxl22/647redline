// POWER ESTIMATES
// Used by the "Estimated power" chart. These are not 647Redline dyno runs.
// They come from runs and claims published online, so keep the source with every number.
//
// stockCurve   The line for a stock car.
// products     The ids of the parts that show this chart.
// setups       The buttons above the chart. Each one lists the mods it includes.
// low, high    The gain in wheel horsepower at the top of the curve.
// hasEngineSound  true plays the VQ35DE recording. Leave it out for other engines.
// offRoad      true adds an "off-road use only" note.
// productId    Our part for this mod. My Garage shows its price from products.js.
// usualPrice   For mods we do not sell: about what it costs elsewhere, in Canadian dollars.
//              Check these prices now and then. They were last checked in January 2027.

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

  // [rpm, wheel horsepower]. Stock 2003 to 2006 cars made about 222 to 242.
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
      productId: 'plenum-spacer',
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
      usualPrice: {
        amount: 940,
        note: 'UpRev software, cable and licence, US$650. The tuner charges extra.',
        link: 'https://conceptzperformance.com/uprev-osiris-tuner-engine-management-tuning-software-nissan-350z-370z-infiniti-g35-g37-q40-q50-q60-upr-tuner-osiris_p_12063.php',
      },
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
    {
      id: 'cat-back',
      name: 'Cat-back exhaust',
      usualPrice: {
        amount: 1065,
        note: 'XForce 2.5 inch system for the 350Z.',
        link: 'https://www.parkautomotorsports.ca/products/xfes-n350z-cbs',
      },
      low: 3,
      high: 8,
      source:
        'Stillen advertised 8 for its 350Z exhaust, and one owner measured a little less. The low end comes from a 370Z guide.',
      links: [
        [
          'Owner dyno',
          'https://my350z.com/forum/intake-exhaust/25378-stillen-exhaust-8-h-p-18-ft-lbs-gain.html',
        ],
        ['370Z guide', 'https://drivurs.com/academy/brands/nissan/370z/3-7/performance-guide/'],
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

  setups: [
    { name: 'Intakes only', mods: ['intakes'] },
    { name: 'Intakes + tune', mods: ['intakes', 'tune'] },
    { name: 'Intakes + tune + cat-back exhaust', mods: ['intakes', 'tune', 'cat-back'] },
  ],

  // [rpm, wheel horsepower]. MotoIQ measured 277 on a stock 370Z. The lower points are estimates.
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
      productId: 'vq37-intake',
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
      usualPrice: {
        amount: 795,
        note: 'Race Box EcuTek tune, US$550.',
        link: 'https://www.amtuning.ca/products/go-race-box-infiniti-g37-q50-and-nissan-370z-vq37-ecutek-tune',
      },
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
      usualPrice: {
        amount: 2250,
        note: 'Invidia Gemini for the 370Z. Prices for other cars differ.',
        link: 'https://www.parkautomotorsports.ca/products/hs09n7zgid',
      },
      low: 3,
      high: 12,
      source: 'The same guide lists 3 to 12 on 93 octane.',
      links: [
        ['370Z guide', 'https://drivurs.com/academy/brands/nissan/370z/3-7/performance-guide/'],
      ],
    },
  ],

  // Soho Motorsports got up to 25 on a tuned G37 with its own intakes.
  shareOfExtraMods: 0.75,
  totalSource: [
    'Tuned G37 with intakes',
    'https://sohomotorsports.com/blogs/news/soho-motorsports-370z-g37-cold-air-intake-kit-69-mm',
  ],
};

// Used in My Garage only. Our intakes have no published run on this engine yet.
export const vq35hrEstimate = {
  engine: 'VQ35HR',
  products: [],
  setups: [],

  // [rpm, wheel horsepower]. A stock 2007 350Z made about 269 on a Dynojet. The other points are estimates.
  // https://my350z.com/forum/engine-and-drivetrain/482352-bone-stock-07-350z-vq35hr-meets-the-dynojet.html
  stockCurve: [
    [4000, 171],
    [4500, 197],
    [5000, 220],
    [5500, 240],
    [6000, 254],
    [6500, 263],
    [7000, 269],
    [7500, 267],
  ],

  lowestPower: 150,
  highestPower: 330,

  mods: [
    {
      id: 'intakes',
      productId: 'vq37-intake',
      name: '3 inch long tube intakes',
      low: 5,
      high: 15,
      source:
        'K&N estimates 8 for its intake on a 2007 to 2008 350Z. The range is the one a 370Z guide gives for a 3 inch kit.',
      links: [
        [
          'K&N estimate',
          'https://www.knfilters.com/cl/blog/2007-and-2008-nissan-350z-gains-estimated-8-17-horsepower-with-kn-performance-air-intake-system/',
        ],
        ['370Z guide', 'https://drivurs.com/academy/brands/nissan/370z/3-7/performance-guide/'],
      ],
    },
    {
      id: 'tune',
      name: 'Tune',
      usualPrice: {
        amount: 940,
        note: 'UpRev software, cable and licence, US$650. The tuner charges extra.',
        link: 'https://conceptzperformance.com/uprev-osiris-tuner-engine-management-tuning-software-nissan-350z-370z-infiniti-g35-g37-q40-q50-q60-upr-tuner-osiris_p_12063.php',
      },
      low: 10,
      high: 22,
      source: 'Two owners with bolt-on parts measured about 10 and 22.',
      links: [
        [
          'Owner dyno, 10',
          'https://my350z.com/forum/vq35hr/580682-350z-hr-bolt-ons-dyno-updated-8-6-14-a-4.html',
        ],
        [
          'Owner dyno, 22',
          'https://my350z.com/forum/vq35hr/426962-uprev-tune-on-exhaust-only-hr-20whp.html',
        ],
      ],
    },
  ],

  shareOfExtraMods: 0.75,
  totalSource: [
    'Bolt-on 350Z HR',
    'https://my350z.com/forum/vq35hr/580682-350z-hr-bolt-ons-dyno-updated-8-6-14-a-4.html',
  ],
};

// Add new engines to this list.
export const powerEstimates = [vq35deEstimate, vq35hrEstimate, vq37vhrEstimate];
