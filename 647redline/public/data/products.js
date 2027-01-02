// PRODUCTS
// Copy one block to add a part. Stock counts are NOT here, they live in the database.
//
// name                Starts with 647. The site adds the cars and the engine by itself, from fits.
// madeBy              The brand, when another company makes the part. Leave it out for our own parts.
// sample: true        The price is made up. The site labels it and blocks real checkout.
// category            'performance' (dark night look) or 'tech' (lighter evening look)
// sale                null, or { price: 150, starts: '2027-01-01', ends: '2027-01-31' }
// fits[].engine       '*' means any engine
// fits[].sure         false shows "Check fit first" instead of "Fits"
// goesWith            Optional ids of parts people often buy with this one. Shows a link to each.
// features            Optional list of what the part can do. Leave it out if there is none.
// photos[].file       Leave '' until you have the photo. Example: 'media/products/spacer-front.jpg'
// photos[].points     Dots people can tap: { x: 40, y: 60, title: '', text: '' } (x and y are percents)
// weightKg, boxCm     The packed box. Used for live shipping rates.
// sounds[].file       An .mp3, or an .mp4 to show a small video with it
// warranty            How long it is covered, for example '1 year'. Leave it out for no warranty.
// installPdf          Example: 'media/pdfs/spacer-install.pdf'. The button is hidden while this is ''.

export const products = [
  {
    id: 'plenum-spacer',
    name: '647 Plenum Spacer',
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
    name: '647 3 Inch Long Tube Intakes',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 435,
    sale: null,
    weightKg: 6.1,
    boxCm: { length: 55, width: 33, height: 31 },
    warranty: '1 year',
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
    id: 'short-intake',
    name: '647 Short Ram Intakes',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 250,
    sale: null,
    weightKg: 6.9, // about, not weighed yet
    boxCm: { length: 48, width: 31, height: 23 }, // not measured yet
    warranty: '1 year',
    shortText: 'A pair of polished 2.75 inch short ram intakes, one for each throttle body.',
    description: [
      'These replace both factory airboxes. The short tubes keep the filters inside the engine bay.',
      'Expect sharper throttle response and that deep VQ sound when you put your foot down.',
      'Expect about 5 to 9 wheel horsepower. That is an estimate from published results for similar intakes, not our own dyno run.',
    ],
    goodToKnow: [
      'You do not need a tune, but they work better with one.',
      'They also fit the 2009 to 2013 G37 convertible.',
      'Q50 hybrid? Please contact us before you order. We have not confirmed the fit yet.',
      'They do not fit the turbo Q50 and Q60 (2016 and newer).',
    ],
    inTheBox: [
      'Two polished aluminum tubes',
      'Two cone air filters',
      'A heat shield',
      'Two couplers',
      'Two breather hoses',
      'Stainless steel clamps',
      'Rubber mounts, bolts, nuts and washers',
    ],
    specs: [
      ['Tube diameter', '2.75 inches'],
      ['Tube colour', 'Polished silver'],
      ['Tube material', 'Aluminum'],
      ['Airflow sensor mounts', 'Built into the tubes'],
      ['Cutting', 'None'],
      ['Tune', 'Not needed, but recommended'],
    ],
    fits: [
      { model: '350Z', from: 2007, to: 2008, engine: 'VQ35HR', sure: true },
      { model: 'G35 sedan', from: 2007, to: 2008, engine: 'VQ35HR', sure: true },
      { model: '370Z', from: 2009, to: 2020, engine: 'VQ37VHR', sure: true },
      { model: 'G37 coupe', from: 2008, to: 2013, engine: 'VQ37VHR', sure: true },
      { model: 'G37 sedan', from: 2009, to: 2013, engine: 'VQ37VHR', sure: true },
      { model: 'Q40', from: 2015, to: 2015, engine: 'VQ37VHR', sure: true },
      { model: 'Q50', from: 2014, to: 2015, engine: 'VQ37VHR', sure: true },
      { model: 'Q50', from: 2014, to: 2015, engine: 'Hybrid or not sure', sure: false },
      { model: 'Q60', from: 2014, to: 2015, engine: 'VQ37VHR', sure: true },
    ],
    optionGroups: [],
    photos: [
      {
        file: 'media/products/short-intake-kit.jpg',
        label: 'Everything in the box',
        points: [],
      },
      {
        file: 'media/products/short-intake-installed.jpg',
        label: 'Installed in the engine bay',
        points: [],
      },
      {
        file: 'media/products/short-intake-sensor-mount.jpg',
        label: 'Airflow sensor mount, close up',
        points: [],
      },
      {
        file: 'media/products/short-intake-filter.jpg',
        label: 'Air filter, close up',
        points: [],
      },
      {
        file: 'media/products/short-intake-heat-shield.jpg',
        label: 'Heat shield and coupler',
        points: [],
      },
      {
        file: 'media/products/short-intake-hoses.jpg',
        label: 'Breather hoses and clamps',
        points: [],
      },
      {
        file: 'media/products/short-intake-bolts.jpg',
        label: 'Rubber mount, bolts, nuts and washers',
        points: [],
      },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [],
    installPdf: 'media/pdfs/647redline-short-ram-intakes-install.pdf',
    installTime: 'about 1 to 2 hours at home',
    sampleStock: 4,
  },

  {
    id: 'q50-carplay',
    name: '647 CarPlay Kit',
    madeBy: 'JoyeAuto',
    category: 'tech',
    sample: false,
    offRoad: false,
    price: 385,
    sale: null,
    weightKg: 2.2, // about
    boxCm: { length: 30, width: 22, height: 10 }, // not measured yet
    warranty: '6 months',
    shortText: 'Wireless CarPlay on the screens already in your Q50 or Q60.',
    description: [
      'Maps, music, calls and Siri on the upper screen. The lower screen keeps the factory controls.',
      'There are two versions. Pick the year your car is registered as and we will show you which one you need.',
    ],
    goodToKnow: [
      'Is your car registered as a 2015 or a 2020? Please contact us before you order, because those years can vary.',
      'We check a photo of your dash before we ship.',
      'The dash trim has to come off to install it. We recommend a shop if you have not done that before.',
    ],
    inTheBox: [
      'CarPlay module',
      'Screen switch board and ribbon cables',
      'Power cable',
      'Screen cable',
      'USB cable',
      'Audio USB adapter',
      'WiFi antenna',
      'Microphone',
    ],
    features: [
      'Wireless or wired CarPlay and Android Auto',
      'AirPlay and MiraCast screen mirroring',
      'Touchscreen control',
      'Calls and Siri, with a microphone included',
      'Music, photos and videos (while parked) from a USB stick',
      'Keeps the factory backup camera and steering wheel buttons',
      'Inputs for an added front or rear camera',
      'Hold the BACK button to switch to the factory system and back',
    ],
    specs: [
      ['Module size', '12 x 9 x 1.9 cm'],
      ['Sound', 'Factory speakers'],
      ['Wire cutting', 'None'],
    ],
    fits: [
      { model: 'Q50', from: 2014, to: 2014, engine: '*', sure: true },
      { model: 'Q50', from: 2015, to: 2015, engine: '*', sure: false },
      { model: 'Q50', from: 2016, to: 2019, engine: '*', sure: true },
      { model: 'Q50', from: 2020, to: 2020, engine: '*', sure: false },
      { model: 'Q60', from: 2017, to: 2019, engine: '*', sure: true },
      { model: 'Q60', from: 2020, to: 2020, engine: '*', sure: false },
    ],
    needsFitCheck: true,
    // Goes by the year on the registration. Older than the changeover year: olderChoice.
    // Newer: newerChoice. Years with a contact note ask people to contact us first.
    yearCheck: {
      question: 'What year is your car registered as?',
      years: [2014, 2015, 2016, 2017, 2018, 2019, 2020],
      changeoverYear: 2015,
      olderChoice: 'wzin-4',
      newerChoice: 'wzin-1',
      contactNotes: {
        2015: "A 2015 can take either version. Send us the build date on your driver's door label and we will tell you which one.",
        2020: 'You most likely need WZIN-1, but many 2020 cars already have CarPlay from the factory.',
      },
    },
    optionGroups: [
      {
        name: 'Version',
        choices: [
          { id: 'wzin-1', name: 'WZIN-1, for 2016 and newer', photo: '' },
          { id: 'wzin-4', name: 'WZIN-4, for 2014 cars', photo: '' },
        ],
      },
    ],
    photos: [
      {
        file: 'media/products/carplay-title.jpg',
        label: 'CarPlay on the Q50 screens, with the module (rendering)',
        points: [],
      },
      {
        file: 'media/products/carplay-in-car.jpg',
        label: 'CarPlay running in our own car',
        points: [],
      },
      {
        file: 'media/products/carplay-module.jpg',
        label: 'CarPlay module (rendering)',
        points: [],
      },
      {
        file: 'media/products/carplay-ports.jpg',
        label: 'Ports on the back (rendering)',
        points: [],
      },
      {
        file: 'media/products/carplay-plugs.jpg',
        label: 'Power plug, close up (rendering)',
        points: [],
      },
      {
        file: 'media/products/carplay-kit.jpg',
        label: 'Everything in the box (rendering)',
        points: [],
      },
      { file: 'media/products/carplay-box.jpg', label: 'What each part is', points: [] },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [],
    installPdf: 'media/pdfs/647redline-q50-carplay-install.pdf',
    installTime: 'about 2 to 4 hours at home',
    sampleStock: 4,
  },

  // AUDI AND VW PARTS (MQB)
  {
    id: 'mqb-charge-pipes',
    name: '647 MQB Charge Pipes',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 300,
    sale: null,
    weightKg: 4, // not weighed yet
    boxCm: { length: 60, width: 35, height: 20 }, // not measured yet
    warranty: '1 year',
    goesWith: ['mqb-muffler-delete', 'mqb-intake'],
    shortText: 'Black 2.5 inch aluminum charge pipes that replace the factory plastic ones.',
    description: [
      'Charge pipes carry boosted air from the turbo to the intercooler, and from the intercooler to the engine. The factory ones are mostly plastic, and years of heat and boost can crack them.',
      'These are 2.5 inch aluminum with a black wrinkle finish. They bolt on in the factory spots, with silicone couplers in between.',
      'Want to hear more of the turbo? Add the 647 Turbo Muffler Delete while the pipes are off.',
    ],
    goodToKnow: [
      'You do not need a tune.',
      'Still have the factory airbox? Contact us before you order. Some pipes like these only clear an aftermarket intake.',
      'Part of the work is under the car, so you need a jack and stands, or a shop.',
      'They do not fit the Mk8 GTI and Golf R, or diesel, hybrid and 1.4T cars.',
    ],
    inTheBox: [
      'Two 2.5 inch aluminum charge pipes',
      'Silicone elbow',
      'Silicone coupler',
      'Clamps and mounting hardware',
    ],
    specs: [
      ['Pipe size', '2.5 inches'],
      ['Material', 'Aluminum'],
      ['Finish', 'Black wrinkle'],
      ['Couplers', 'Reinforced silicone'],
      ['Cutting', 'None'],
      ['Turbo muffler delete', 'Sold separately'],
      ['Tune', 'Not needed'],
    ],
    fits: [
      { model: 'GTI', from: 2015, to: 2021, engine: '2.0T', sure: true },
      { model: 'Golf R', from: 2015, to: 2019, engine: '2.0T IS38', sure: true },
      { model: 'Golf', from: 2015, to: 2018, engine: '1.8T', sure: true },
      { model: 'Golf SportWagen', from: 2015, to: 2019, engine: '1.8T', sure: true },
      { model: 'Golf Alltrack', from: 2017, to: 2019, engine: '1.8T', sure: true },
      { model: 'Jetta GLI', from: 2019, to: 2021, engine: '2.0T', sure: true },
      { model: 'A3', from: 2015, to: 2020, engine: '1.8T', sure: true },
      { model: 'A3', from: 2015, to: 2020, engine: '2.0T', sure: true },
      { model: 'S3', from: 2015, to: 2020, engine: '2.0T IS38', sure: true },
    ],
    optionGroups: [],
    photos: [
      { file: 'media/products/charge-pipes-kit.jpg', label: 'Charge pipe kit (rendering)', points: [] },
      {
        file: 'media/products/charge-pipes-finish.jpg',
        label: 'The two pipes, close up (rendering)',
        points: [],
      },
      {
        file: 'media/products/charge-pipes-lower.jpg',
        label: 'The pipe with the sensor port, real photo',
        points: [],
      },
      {
        file: 'media/products/charge-pipes-real-kit.jpg',
        label: 'Actual kit, as it ships, with the optional turbo muffler delete',
        points: [],
      },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [],
    installPdf: 'media/pdfs/647redline-mqb-charge-pipes-install.pdf',
    installTime: '',
    sampleStock: 3,
  },

  {
    id: 'mqb-muffler-delete',
    name: '647 Turbo Muffler Delete',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 35,
    sale: null,
    weightKg: 0.5, // not weighed yet
    boxCm: { length: 15, width: 15, height: 8 }, // not measured yet
    warranty: '1 year',
    goesWith: ['mqb-charge-pipes'],
    shortText: 'Takes the place of the factory muffler on the turbo, so you hear the turbo more.',
    description: [
      'The factory puts a small muffler on the outlet of the turbo to keep it quiet. This machined aluminum piece replaces it and lets more of the spool and blow-off sound through.',
      'It is made to go with our 2.5 inch charge pipes.',
    ],
    goodToKnow: [
      'Keeping the factory charge pipes? Contact us first. This is sized for the 2.5 inch kit.',
      'It is for sound, not for extra power.',
      'It does not fit the Mk8 GTI and Golf R.',
    ],
    inTheBox: ['Turbo muffler delete'],
    specs: [
      ['Material', 'Machined aluminum'],
      ['Mounting', 'Three factory bolts'],
      ['Tune', 'Not needed'],
    ],
    fits: [
      { model: 'GTI', from: 2015, to: 2021, engine: '2.0T', sure: true },
      { model: 'Golf R', from: 2015, to: 2019, engine: '2.0T IS38', sure: true },
      { model: 'Golf', from: 2015, to: 2018, engine: '1.8T', sure: true },
      { model: 'Golf SportWagen', from: 2015, to: 2019, engine: '1.8T', sure: true },
      { model: 'Golf Alltrack', from: 2017, to: 2019, engine: '1.8T', sure: true },
      { model: 'Jetta GLI', from: 2019, to: 2021, engine: '2.0T', sure: true },
      { model: 'A3', from: 2015, to: 2020, engine: '1.8T', sure: true },
      { model: 'A3', from: 2015, to: 2020, engine: '2.0T', sure: true },
      { model: 'S3', from: 2015, to: 2020, engine: '2.0T IS38', sure: true },
    ],
    optionGroups: [],
    photos: [
      {
        file: 'media/products/muffler-delete.jpg',
        label: 'Turbo muffler delete (rendering)',
        points: [],
      },
      { file: 'media/products/muffler-delete-real.jpg', label: 'Real photo, from above', points: [] },
      {
        file: 'media/products/muffler-delete-with-pipes.jpg',
        label: 'With the charge pipes, sold separately (rendering)',
        points: [],
      },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [],
    installPdf: 'media/pdfs/647redline-mqb-charge-pipes-install.pdf',
    installTime: '',
    sampleStock: 3,
  },

  {
    id: 'mqb-intake',
    name: '647 MQB Intake',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 280,
    sale: null,
    weightKg: 4, // not weighed yet
    boxCm: { length: 50, width: 40, height: 30 }, // not measured yet
    warranty: '1 year',
    goesWith: ['mqb-charge-pipes'],
    shortText: 'Black aluminum intake with a big cone filter and a heat shield. Press play below to hear it.',
    description: [
      'The factory airbox hides most of what a turbo engine sounds like. This replaces the box and the hose behind it with a smooth aluminum pipe and an open cone filter, so you hear the turbo spool every time you get on it.',
      'The metal heat shield wraps around the filter to keep hot engine air away.',
      'The clips below are real cars with this intake and no other changes.',
    ],
    goodToKnow: [
      'You do not need a tune.',
      'Made for cars without an airflow sensor on the airbox. If yours has one, contact us first.',
      'Some cars have an extra secondary air hose that plugs into the airbox. If yours does, contact us first.',
      'It does not fit the Mk8 GTI and Golf R, or diesel, hybrid and 1.4T cars.',
    ],
    inTheBox: [
      'Aluminum intake pipe',
      'Cone air filter',
      'Silicone reducer for the turbo inlet',
      'Two heat shield panels and rubber edge trim',
      'Two small hoses',
      'Clamps, rubber fittings and hardware',
    ],
    specs: [
      ['Pipe', 'Aluminum'],
      ['Finish', 'Black wrinkle'],
      ['Filter', 'Open cone'],
      ['Heat shield', 'Included'],
      ['Airflow sensor mount', 'None'],
      ['Tune', 'Not needed'],
    ],
    fits: [
      { model: 'GTI', from: 2015, to: 2021, engine: '2.0T', sure: true },
      { model: 'Golf R', from: 2015, to: 2019, engine: '2.0T IS38', sure: true },
      { model: 'Golf', from: 2015, to: 2018, engine: '1.8T', sure: true },
      { model: 'Golf SportWagen', from: 2015, to: 2019, engine: '1.8T', sure: true },
      { model: 'Golf Alltrack', from: 2017, to: 2019, engine: '1.8T', sure: true },
      { model: 'Jetta GLI', from: 2019, to: 2021, engine: '2.0T', sure: false }, // not confirmed yet
      { model: 'A3', from: 2015, to: 2020, engine: '1.8T', sure: true },
      { model: 'A3', from: 2015, to: 2020, engine: '2.0T', sure: true },
      { model: 'S3', from: 2015, to: 2020, engine: '2.0T IS38', sure: true },
    ],
    optionGroups: [],
    photos: [
      { file: 'media/products/mqb-intake-pipe.jpg', label: 'The intake put together (rendering)', points: [] },
      { file: 'media/products/mqb-intake-installed.jpg', label: 'Installed, real photo', points: [] },
      { file: 'media/products/mqb-intake-kit.jpg', label: 'What is in the kit (rendering)', points: [] },
      { file: 'media/products/mqb-intake-filter.jpg', label: 'Filter, close up (rendering)', points: [] },
      { file: 'media/products/mqb-intake-heat-shield.jpg', label: 'Heat shield panels (rendering)', points: [] },
      { file: 'media/products/mqb-intake-real-kit.jpg', label: 'Actual kit, as it ships', points: [] },
    ],
    beforeAfter: null,
    dyno: null,
    sounds: [
      { title: 'Under the hood', file: 'media/sounds/mqb-intake-rev.mp4' },
      { title: 'Three revs', file: 'media/sounds/mqb-intake-revs.mp3' },
    ],
    installPdf: 'media/pdfs/647redline-mqb-intake-install.pdf',
    installTime: '',
    sampleStock: 3,
  },

  // OFF-ROAD PARTS
  // Hidden until offRoadParts.show is true in js/settings.js.
  // Fitment is a starting point. Check it against your real parts.
  {
    id: 'vq37-test-pipes',
    name: '647 Test Pipes',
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
    name: '647 Downpipes',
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
