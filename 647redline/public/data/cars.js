// Cars shown in the "Choose your car" picker.
// Each row is one model, a range of years, and the engines sold in those years.
// picture is shown in My Garage until the owner adds a photo. Leave it out if there is none.
// Where each picture is from is in media/cars/README.txt.

export const cars = [
  { model: '350Z', from: 2003, to: 2006, engines: ['VQ35DE'] },
  { model: '350Z', from: 2007, to: 2008, engines: ['VQ35HR'] },
  { model: '370Z', from: 2009, to: 2020, engines: ['VQ37VHR'] },
  {
    model: 'G35 sedan',
    from: 2003,
    to: 2006,
    engines: ['VQ35DE'],
    picture: 'media/cars/g35-sedan-2003.jpg',
  },
  { model: 'G35 sedan', from: 2007, to: 2008, engines: ['VQ35HR'] },
  { model: 'G35 coupe', from: 2003, to: 2007, engines: ['VQ35DE'] },
  { model: 'G37 coupe', from: 2008, to: 2013, engines: ['VQ37VHR'] },
  { model: 'G37 sedan', from: 2009, to: 2013, engines: ['VQ37VHR'] },
  { model: 'Q40', from: 2015, to: 2015, engines: ['VQ37VHR'] },
  { model: 'Q50', from: 2014, to: 2015, engines: ['VQ37VHR', 'Hybrid or not sure'] },
  { model: 'Q50', from: 2016, to: 2024, engines: ['VR30DDTT', 'Other or not sure'] },
  { model: 'Q60', from: 2014, to: 2015, engines: ['VQ37VHR'] },
  { model: 'Q60', from: 2017, to: 2022, engines: ['VR30DDTT', 'Other or not sure'] },
];
