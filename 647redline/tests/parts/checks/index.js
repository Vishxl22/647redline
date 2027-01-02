// Every check that runs on every part. To add one:
//   1. Make a file in this folder that exports { name, appliesTo, run }.
//   2. Add it to the list below.
//
// name       finishes the sentence "This part ..."
// appliesTo  (product) => true when the check makes sense for that part
// run        (product, shop) => throws an error when something is wrong

import { buyingCheck } from './buying.js';
import { carsCheck } from './cars.js';
import { detailsCheck } from './details.js';
import { filesCheck } from './files.js';
import { pageCheck } from './page.js';
import { registeredYearCheck } from './registered-year.js';
import { saleCheck } from './sale.js';
import { sampleCheck } from './sample.js';

export const checks = [
  detailsCheck,
  saleCheck,
  filesCheck,
  carsCheck,
  pageCheck,
  buyingCheck,
  sampleCheck,
  registeredYearCheck,
];
