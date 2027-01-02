// PRODUCTS
// Copy one block to add a part. Stock counts are NOT here, they live in the database.
//
// sample: true        The price is made up. The site labels it and blocks real checkout.
// category            'performance' (dark night look) or 'tech' (lighter evening look)
// sale                null, or { price: 150, starts: '2027-01-01', ends: '2027-01-31' }
// fits[].engine       '*' means any engine
// fits[].sure         false shows "Check fit first" instead of "Fits"
// photos[].file       Leave '' until you have the photo. Example: 'media/products/spacer-front.jpg'
// photos[].points     Dots people can tap: { x: 40, y: 60, title: '', text: '' } (x and y are percents)
// weightKg, boxCm     The packed box. Used for live shipping rates.
// hasWarranty         true shows the warranty line on the product page
// installPdf          Example: 'media/pdfs/spacer-install.pdf'. The button is hidden while this is ''.

export const products = [
  {
    id: 'plenum-spacer',
    name: 'VQ35DE plenum spacer',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 175,
    sale: null,
    weightKg: 0.5,
    boxCm: { length: 46, width: 40, height: 3 },
    shortText: 'Raises the upper intake plenum so the front cylinders get more room to breathe.',
    description: [
      'On the VQ35DE, the roof of the intake plenum slopes down toward the front of the engine. That leaves less space above the front cylinders than the rear ones.',
      'The spacer sits between the upper and lower halves of the plenum and lifts the roof. You keep the factory plenum and throttle body.',
    ],
    goodToKnow: [
      'Does not fit the VQ35HR in the 2007 to 2008 350Z and G35 sedan. The HR has two throttle bodies, the DE has one.',
      'A taller plenum can touch the factory strut brace. Check the clearance before you drive.',
    ],
    inTheBox: [
      'Plenum spacer',
      '18 M6 bolts: four 70 mm, three 55 mm and eleven 35 mm',
      '18 M6 washers',
      'Six round spacers for the inner bolts',
    ],
    specs: [
      ['Thickness', '5/16'],
      ['Material', 'Thermal Polymer'],
      ['Gasket or gasket maker', 'Recommended, not included'],
      ['Clears factory strut brace', 'Yes with adjustment, but check clearance before driving'],
    ],
    fits: [
      { model: '350Z', from: 2003, to: 2006, engine: 'VQ35DE', sure: true },
      { model: 'G35 sedan', from: 2003, to: 2006, engine: 'VQ35DE', sure: true },
      { model: 'G35 coupe', from: 2003, to: 2007, engine: 'VQ35DE', sure: true },
    ],
    optionGroups: [],
    photos: [
      { file: 'media/products/spacer-angle.jpg', label: 'Plenum spacer (rendering)', points: [] },
      { file: 'media/products/spacer-real-kit.jpg', label: 'Actual kit, as it ships', points: [] },
      {
        file: 'media/products/spacer-installed.jpg',
        label: 'Installed between the upper and lower plenum',
        points: [],
      },
      {
        file: 'media/products/spacer-thickness.jpg',
        label: 'Spacer edge, close up (rendering)',
        points: [{ x: 68, y: 71.5, title: '5/16"', text: 'Thickness of the spacer, edge to edge.' }],
      },
      {
        file: 'media/products/everything-in-the-box.jpg',
        label: 'Everything in the box (rendering)',
        points: [
          {
            x: 61.5,
            y: 12,
            title: 'Bolt holes',
            text: 'Lines up with the upper and lower plenum for a proper fit.',
          },
        ],
      },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [],
    installPdf: 'media/pdfs/647redline-plenum-spacer-install.pdf',
    installTime: '',
    sampleStock: 6,
  },

  {
    id: 'vq37-intake',
    name: 'VQ37VHR 3 inch long tube intakes',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 435,
    sale: null,
    weightKg: 6.1,
    boxCm: { length: 55, width: 33, height: 31 },
    hasWarranty: true,
    shortText: 'A pair of black 3 inch long tube intakes, one for each throttle body.',
    description: [
      'These replace both factory intakes. The long tubes move the filters forward, behind the front bumper, away from the heat of the engine.',
      'Expect a deeper, noticeably louder intake sound, and more again with a cat-back exhaust.',
      'Published results for similar long tube kits run from about 5 to 15 wheel horsepower. A tune adds more, as the chart below shows.',
    ],
    goodToKnow: [
      'We highly recommend a tune to get the most from these.',
      'We recommend taking the front bumper off to install them. It gives you room to work.',
      'The radiator support sometimes needs a little trimming for a perfect fit.',
      'They do not fit the Q50.',
    ],
    inTheBox: [
      'Two black 3 inch aluminum tubes',
      'Two long silicone elbows',
      'Two short silicone couplers',
      'Two air filters in the colour you pick',
      'Two breather hoses',
      '10 large clamps and 4 small clamps',
    ],
    specs: [
      ['Tube diameter', '3 inches'],
      ['Tube colour', 'Black'],
      ['Tube material', 'Powder-coated aluminum'],
      ['Filter type', 'Dry'],
      ['Airflow sensor mounts', 'Built into the tubes'],
      ['Drivetrain', 'RWD and AWD'],
      ['Tune', 'Highly recommended'],
    ],
    fits: [
      { model: '370Z', from: 2009, to: 2020, engine: 'VQ37VHR', sure: true },
      { model: 'G37 coupe', from: 2008, to: 2013, engine: 'VQ37VHR', sure: true },
      { model: 'G37 sedan', from: 2009, to: 2013, engine: 'VQ37VHR', sure: true },
      { model: 'Q40', from: 2015, to: 2015, engine: 'VQ37VHR', sure: true },
      { model: 'Q60', from: 2014, to: 2015, engine: 'VQ37VHR', sure: true },
      { model: 'G35 sedan', from: 2007, to: 2008, engine: 'VQ35HR', sure: true },
    ],
    // Each choice can have its own photo and its own stock count.
    optionGroups: [
      {
        name: 'Filter colour',
        choices: [
          { id: 'red', name: 'Red', colour: '#c8102e', photo: 'media/products/intakes-red.jpg' },
          {
            id: 'black',
            name: 'Black',
            colour: '#111111',
            photo: 'media/products/intakes-black.jpg',
          },
        ],
      },
    ],
    photos: [
      { file: 'media/products/intakes-red.jpg', label: 'Intakes with red filters', points: [] },
      { file: 'media/products/intakes-black.jpg', label: 'Intakes with black filters', points: [] },
      {
        file: 'media/products/intakes-installed.jpg',
        label: 'Installed, seen from above',
        points: [],
      },
      { file: 'media/products/intakes-filter-red.jpg', label: 'Red filter, close up', points: [] },
      {
        file: 'media/products/intakes-filter-black.jpg',
        label: 'Black filter, close up',
        points: [],
      },
      {
        file: 'media/products/intakes-sensor-mount.jpg',
        label: 'Airflow sensor mount, close up',
        points: [],
      },
      {
        file: 'media/products/intakes-hoses.jpg',
        label: 'Breather hoses and small clamps',
        points: [],
      },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [],
    installPdf: 'media/pdfs/647redline-long-tube-intakes-install.pdf',
    installTime: '',
    sampleStock: 1,
  },

  {
    id: 'q50-carplay',
    name: 'Q50 module for Apple CarPlay',
    category: 'tech',
    sample: true,
    offRoad: false,
    price: 420,
    sale: null,
    weightKg: 1,
    boxCm: { length: 30, width: 22, height: 10 },
    shortText: 'Wireless CarPlay on the screens already in your Q50.',
    description: [
      'Use Maps, Waze, music, calls and Siri from your iPhone without changing the look of the dash.',
      'CarPlay shows on the upper screen. The lower screen keeps the factory controls, and you can switch back to the factory system at any time.',
      'There are two versions. The right one depends on the month your car was built, not only on its model year.',
    ],
    goodToKnow: [
      'We check a photo of your dash before we ship, because layouts differ between trims.',
      'The 2020 and newer Q50 has CarPlay from the factory, so it does not need this.',
      'The dash trim has to come off to install it. We recommend a shop if you have not done that before.',
      'The install guide shows how to get the best audio quality.',
    ],
    inTheBox: [
      'CarPlay module',
      'Screen adapter board and ribbon cable',
      'Power cables',
      'AUX cable',
      'USB cable',
      'WiFi antenna',
      'Microphone',
    ],
    specs: [
      ['Connection', 'Wireless or USB'],
      ['Android Auto', 'Yes'],
      ['Sound', 'Through the factory AUX input'],
      ['Factory backup camera', 'Still works'],
      ['Steering wheel buttons', 'Still work'],
      ['Wire cutting', 'None'],
    ],
    fits: [{ model: 'Q50', from: 2014, to: 2019, engine: '*', sure: false }],
    needsFitCheck: true,
    // Built before this month: early version. Built after it: later version.
    // Built in this month: ask the customer to contact us.
    buildDateCheck: {
      question: 'When was your Q50 built?',
      years: [2013, 2014, 2015, 2016, 2017, 2018, 2019],
      cutoffYear: 2015,
      cutoffMonth: 4,
      beforeChoice: 'early',
      afterChoice: 'later',
      labelPhoto: '',
    },
    optionGroups: [
      {
        name: 'Version',
        choices: [
          { id: 'early', name: 'Early, built before April 2015', photo: '' },
          { id: 'later', name: 'Later, built after April 2015', photo: '' },
        ],
      },
    ],
    photos: [
      { file: '', label: 'CarPlay running on the upper screen', points: [] },
      { file: '', label: 'Everything in the box', points: [] },
      { file: '', label: 'Module, close up', points: [] },
    ],
    beforeAfter: { before: '', after: '', label: 'dash screen' },
    dyno: null,
    sounds: [],
    installPdf: 'media/pdfs/647redline-q50-carplay-install.pdf',
    installTime: 'about 2 to 4 hours at home',
    sampleStock: 4,
  },

  // OFF-ROAD PARTS
  // Hidden until offRoadParts.show is true in js/settings.js.
  // Fitment is a starting point. Check it against your real parts.
  {
    id: 'vq37-test-pipes',
    name: 'VQ37VHR test pipes',
    category: 'performance',
    sample: true,
    offRoad: true,
    price: 250,
    sale: null,
    weightKg: 6,
    boxCm: { length: 70, width: 30, height: 20 },
    shortText: 'Off-road pipes for the VQ37VHR, with or without resonators.',
    description: [
      'These pipes replace the catalytic converters. Resonated pipes include a chamber that cuts drone and rasp. Non-resonated pipes are louder.',
    ],
    goodToKnow: ['Removes emissions equipment. Not legal on public roads.'],
    inTheBox: ['Pair of test pipes', 'Gaskets and hardware (to confirm)'],
    specs: [
      ['Pipe size', ''],
      ['Material', ''],
    ],
    fits: [
      { model: 'G37 coupe', from: 2008, to: 2013, engine: 'VQ37VHR', sure: false },
      { model: 'G37 sedan', from: 2009, to: 2013, engine: 'VQ37VHR', sure: false },
      { model: '370Z', from: 2009, to: 2020, engine: 'VQ37VHR', sure: false },
      { model: 'Q50', from: 2014, to: 2015, engine: 'VQ37VHR', sure: false },
    ],
    optionGroups: [
      {
        name: 'Type',
        choices: [
          { id: 'resonated', name: 'Resonated', photo: '' },
          { id: 'non-resonated', name: 'Non-resonated', photo: '' },
        ],
      },
    ],
    photos: [
      { file: '', label: 'Pair of test pipes', points: [] },
      { file: '', label: 'Close-up of the welds', points: [] },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [
      { title: 'Stock', file: '' },
      { title: 'Resonated', file: '' },
      { title: 'Non-resonated', file: '' },
    ],
    installPdf: '',
    installTime: '',
    sampleStock: 4,
  },

  {
    id: 'vr30-downpipes',
    name: 'VR30DDTT downpipes',
    category: 'performance',
    sample: true,
    offRoad: true,
    price: 600,
    sale: null,
    weightKg: 8,
    boxCm: { length: 70, width: 40, height: 25 },
    shortText: 'Off-road downpipes for the twin-turbo Q50 and Q60.',
    description: [
      'These downpipes replace the factory pipes after the turbos, including the catalytic converters.',
    ],
    goodToKnow: [
      'Removes emissions equipment. Not legal on public roads.',
      'Ask your tuner what the car needs before you install them.',
    ],
    inTheBox: ['Pair of downpipes', 'Gaskets and hardware (to confirm)'],
    specs: [
      ['Pipe size', ''],
      ['Material', ''],
    ],
    fits: [
      { model: 'Q50', from: 2016, to: 2024, engine: 'VR30DDTT', sure: false },
      { model: 'Q60', from: 2017, to: 2022, engine: 'VR30DDTT', sure: false },
    ],
    optionGroups: [],
    photos: [
      { file: '', label: 'Pair of downpipes', points: [] },
      { file: '', label: 'Close-up of the flanges', points: [] },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [
      { title: 'Stock', file: '' },
      { title: 'With downpipes', file: '' },
    ],
    installPdf: '',
    installTime: '',
    sampleStock: 2,
  },
];
