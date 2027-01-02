// Cars shown in the "Choose your car" picker.
// Each row is one model, a range of years, and the engines sold in those years.
// picture is shown in My Garage until the owner adds a photo. Leave it out if there is none.
// Where each picture is from is in media/cars/README.txt.
// Engines we list no parts for are there so their owners can still pick their car.
// The Q40 is a renamed G37 sedan, and the 2014 to 2015 Q60 is a renamed G37 coupe.

export const cars = [
  { model: '350Z', from: 2003, to: 2006, engines: ['VQ35DE'], picture: 'media/cars/350z.jpg' },
  { model: '350Z', from: 2007, to: 2008, engines: ['VQ35HR'], picture: 'media/cars/350z.jpg' },
  { model: '370Z', from: 2009, to: 2020, engines: ['VQ37VHR'], picture: 'media/cars/370z.jpg' },
  {
    model: 'G35 sedan',
    from: 2003,
    to: 2006,
    engines: ['VQ35DE'],
    picture: 'media/cars/g35-sedan-2003.jpg',
  },
  {
    model: 'G35 sedan',
    from: 2007,
    to: 2008,
    engines: ['VQ35HR'],
    picture: 'media/cars/g35-sedan-2007.jpg',
  },
  {
    model: 'G35 coupe',
    from: 2003,
    to: 2007,
    engines: ['VQ35DE'],
    picture: 'media/cars/g35-coupe.jpg',
  },
  {
    model: 'G37 coupe',
    from: 2008,
    to: 2013,
    engines: ['VQ37VHR'],
    picture: 'media/cars/g37-coupe.jpg',
  },
  {
    model: 'G37 sedan',
    from: 2009,
    to: 2013,
    engines: ['VQ37VHR'],
    picture: 'media/cars/g37-sedan.jpg',
  },
  { model: 'Q40', from: 2015, to: 2015, engines: ['VQ37VHR'], picture: 'media/cars/g37-sedan.jpg' },
  {
    model: 'Q50',
    from: 2014,
    to: 2015,
    engines: ['VQ37VHR', 'Hybrid or not sure'],
    picture: 'media/cars/q50.jpg',
  },
  {
    model: 'Q50',
    from: 2016,
    to: 2024,
    engines: ['VR30DDTT', 'Other or not sure'],
    picture: 'media/cars/q50.jpg',
  },
  { model: 'Q60', from: 2014, to: 2015, engines: ['VQ37VHR'], picture: 'media/cars/g37-coupe.jpg' },
  {
    model: 'Q60',
    from: 2017,
    to: 2022,
    engines: ['VR30DDTT', 'Other or not sure'],
    picture: 'media/cars/q60.jpg',
  },

  // Audi and VW cars on the MQB platform. No pictures yet.
  // The 2022 and newer A3, S3, GTI and Golf R are a newer version of it, so they are not here.
  { model: 'A3', from: 2015, to: 2020, engines: ['1.8T', '2.0T', 'Other'] },
  { model: 'S3', from: 2015, to: 2020, engines: ['2.0T'] },
  { model: 'TT', from: 2016, to: 2023, engines: ['2.0T'] },
  { model: 'TTS', from: 2016, to: 2023, engines: ['2.0T'] },
  { model: 'GTI', from: 2015, to: 2021, engines: ['2.0T'] },
  { model: 'Golf R', from: 2015, to: 2019, engines: ['2.0T'] },
  { model: 'Golf', from: 2015, to: 2018, engines: ['1.8T', 'Other'] },
  { model: 'Golf', from: 2019, to: 2021, engines: ['1.4T'] },
  { model: 'Golf SportWagen', from: 2015, to: 2018, engines: ['1.8T', 'Other'] },
  { model: 'Golf SportWagen', from: 2019, to: 2019, engines: ['1.8T', '1.4T'] },
  { model: 'Golf Alltrack', from: 2017, to: 2019, engines: ['1.8T'] },
  { model: 'Jetta GLI', from: 2019, to: 2021, engines: ['2.0T'] },
];
