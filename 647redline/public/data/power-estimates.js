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
// askUs        true for a mod without a price. People get a "Message us" link instead.
// shortName    The name for the same kind of part from any brand, used in the list of mods on a car.
// note         A short text shown with the mod on the product page and in My Garage.

// The sources below name the tuning software, but the site only says "a tune".
const TUNE_NOTE =
  'Estimated power with a tune. Message us and we can try to find a local tuner for you.';

// We found no published dyno run of a single exit against a dual exit, so it adds no extra hp here.
const CAT_BACK_NOTE =
  'Estimate for an average custom cat-back. A single exit can make a bit more than a dual exit.';

// A custom stainless system is about US$800 to US$2,000, and a basic one US$500 to US$1,200.
const CAT_BACK_PRICE = {
  amount: 1600,
  link: 'https://www.wheelprice.com/resources/service-guides/exhaust-systems-guide',
};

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
      shortName: 'Plenum spacer',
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
      askUs: true,
      note: TUNE_NOTE,
      low: 8,
      high: 16,
      source:
        'A 350Z with bolt-on parts gained 16 and a G35 gained about 10. A forum thread gives 8 to 13. These cars used UpRev. We found no EcuTek run for this engine.',
      links: [
        ['350Z, 16', 'https://my350z.com/forum/tuning/580747-2006-350z-before-and-after-tune.html'],
        [
          'G35, 10',
          'https://g35driver.com/forums/intake-exhaust/270886-37whp-gain-intake-catback-exhaust-tune-03-coupe.html',
        ],
        [
          'Forum range',
          'https://my350z.com/forum/tuning/475974-power-after-uprev-and-test-pipes.html',
        ],
      ],
    },
    {
      id: 'cat-back',
      name: 'Cat-back exhaust',
      usualPrice: CAT_BACK_PRICE,
      note: CAT_BACK_NOTE,
      low: 5,
      high: 10,
      source:
        'One G35 gained 8.4 and another gained 10 with a Y-pipe. The low end is from a 370Z that gained 5 to 9.',
      links: [
        ['G35, 8.4', 'http://speed.academy/infiniti-g35-bolt-on-power-adders-nissan-vq/2/'],
        [
          'G35, 10',
          'https://g35driver.com/forums/intake-exhaust/270886-37whp-gain-intake-catback-exhaust-tune-03-coupe.html',
        ],
        ['370Z, 5 to 9', 'https://motoiq.com/project-370z-ark-design-superflow-exhaust-test/5/'],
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
      shortName: 'Intakes',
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
      askUs: true,
      note: TUNE_NOTE,
      low: 9,
      high: 22,
      source:
        'An EcuTek tune gained 12 on a 370Z Nismo with only drop-in filters. UpRev tunes at one shop gained 9, 20 and 22.',
      links: [
        ['EcuTek, 12', 'https://blog.specialtyz.com/?p=2476'],
        ['UpRev, 9 to 22', 'https://www.zcarblog.com/tag/uprev'],
      ],
    },
    {
      id: 'cat-back',
      name: 'Cat-back exhaust',
      usualPrice: CAT_BACK_PRICE,
      note: CAT_BACK_NOTE,
      low: 3,
      high: 12,
      source: 'A 370Z gained 5 to 9 with no other changes. A 370Z guide gives 3 to 12.',
      links: [
        ['370Z, 5 to 9', 'https://motoiq.com/project-370z-ark-design-superflow-exhaust-test/5/'],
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
      shortName: 'Intakes',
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
      askUs: true,
      note: TUNE_NOTE,
      low: 10,
      high: 22,
      source:
        'Six owners measured about 10, 10, 16, 18, 20 and 22, most of them with bolt-on parts. Most used UpRev. We found no EcuTek run for this engine.',
      links: [
        ['About 10', 'https://my350z.com/forum/vq35hr/465703-uprev-dyno-tune-07-350z.html'],
        [
          '10',
          'https://my350z.com/forum/vq35hr/580682-350z-hr-bolt-ons-dyno-updated-8-6-14-a-4.html',
        ],
        ['16', 'https://my350z.com/forum/tuning/525463-my-uprev-tune-with-basic-bolt-ons.html'],
        [
          '18',
          'https://my350z.com/forum/engine-and-drivetrain/518523-up-rev-tune-with-dyno-results-2007-350z.html',
        ],
        ['20', 'https://my350z.com/forum/vq35hr/533917-bolt-on-dyno-tune-results-2.html'],
        ['22', 'https://my350z.com/forum/vq35hr/426962-uprev-tune-on-exhaust-only-hr-20whp.html'],
      ],
    },
    {
      id: 'cat-back',
      name: 'Cat-back exhaust',
      usualPrice: CAT_BACK_PRICE,
      note: CAT_BACK_NOTE,
      low: 5,
      high: 10,
      source:
        'We found no before and after run for this engine. The range is from a G35 (8.4) and a 370Z (5 to 9).',
      links: [
        ['G35, 8.4', 'http://speed.academy/infiniti-g35-bolt-on-power-adders-nissan-vq/2/'],
        ['370Z, 5 to 9', 'https://motoiq.com/project-370z-ark-design-superflow-exhaust-test/5/'],
      ],
    },
  ],

  shareOfExtraMods: 0.75,
  totalSource: [
    'Bolt-on 350Z HR',
    'https://my350z.com/forum/vq35hr/580682-350z-hr-bolt-ons-dyno-updated-8-6-14-a-4.html',
  ],
};

// The 2.0T in the GTI, A3 and Jetta GLI (IS20 turbo). The Golf R and S3 have a bigger turbo.
export const mqb20tEstimate = {
  engine: '2.0T',
  products: ['mqb-charge-pipes', 'mqb-intake'],

  setups: [
    { name: 'Pipes only', mods: ['charge-pipes'] },
    { name: 'Intake only', mods: ['intakes'] },
    { name: 'Pipes + intake', mods: ['charge-pipes', 'intakes'] },
    { name: 'Pipes + intake + tune', mods: ['charge-pipes', 'intakes', 'tune'] },
  ],

  // [rpm, wheel horsepower]. Two shops measured about 207 at the top. The other points are estimates.
  // https://boostdynamictuning.com/2015-2021-volkswagen-mk7-mk7-5-gti-2-0t-ea888-3-ecu-tune/
  // https://www.shopdap.com/blog/post/mk7-gti-performance-software-tuning-charlotte.html
  stockCurve: [
    [2500, 112],
    [3000, 136],
    [3500, 159],
    [4000, 181],
    [4500, 200],
    [5000, 206],
    [5500, 207],
    [6000, 205],
    [6500, 196],
  ],

  lowestPower: 90,
  highestPower: 300,

  mods: [
    {
      id: 'charge-pipes',
      productId: 'mqb-charge-pipes',
      name: '2.5 inch charge pipes',
      shortName: 'Charge pipes',
      note: 'Mostly for strength and sound. Independent tests of similar pipes measured up to about 1 hp. One maker claims 15.',
      low: 0,
      high: 1,
      source:
        'Same car, back to back: ARM 2.5 inch pipes measured 0.9 more than stock, and aFe pipes showed no clear difference. aFe claims up to 15.',
      links: [
        ['ARM test', 'https://mygolfmk7.com/2026/04/arm-motorsports-charge-pipes/'],
        ['aFe test', 'https://mygolfmk7.com/2024/05/charge-pipe-swap-street-data/'],
        [
          'Maker claim',
          'https://afepower.com/afe-power-46-20414-b-bladerunner-aluminum-hot-and-cold-charge-pipe-kit-black',
        ],
      ],
    },
    {
      id: 'tune',
      name: 'Tune',
      askUs: true,
      note: TUNE_NOTE,
      low: 62,
      high: 75,
      source:
        'A Stage 1 tune took one car from about 207 to 268. Another shop took a GTI with an intake from 207 to 282.',
      links: [
        ['62 more', 'https://boostdynamictuning.com/2015-2021-volkswagen-mk7-mk7-5-gti-2-0t-ea888-3-ecu-tune/'],
        ['75 more', 'https://www.shopdap.com/blog/post/mk7-gti-performance-software-tuning-charlotte.html'],
      ],
    },
    {
      id: 'intakes',
      productId: 'mqb-intake',
      name: 'Intake',
      note: 'Measured on similar intakes from other brands, not on ours yet.',
      low: 6,
      high: 12,
      source:
        'Mishimoto measured up to 11.6 on a stock tune and 6.5 on a Stage 1 tune. Independent tests averaged 7.8.',
      links: [['Intake tests', 'https://mygolfmk7.com/2022/07/intake-power-gains/']],
    },
  ],

  shareOfExtraMods: 0.75,
  totalSource: ['Tuned GTI with an intake', 'https://www.shopdap.com/blog/post/mk7-gti-performance-software-tuning-charlotte.html'],
};

// Add new engines to this list.
export const powerEstimates = [vq35deEstimate, vq35hrEstimate, vq37vhrEstimate, mqb20tEstimate];
