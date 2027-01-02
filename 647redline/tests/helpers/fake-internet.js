// Stands in for the internet while the tests run, so nothing real is ever charged,
// emailed or saved. A test that opens an address nobody answers stops with an error.
//
// Each fake company is a class with the same two functions:
//   handles(url)      returns true when the address belongs to that company
//   answer(request)   returns the Response that company would send back
// To fake a new company, write one more class like that and add it to the list in test-shop.js.

const WEBSITE = 'http://localhost:8788';

export class FakeInternet {
  constructor(companies) {
    this.companies = companies;
    this.realFetch = globalThis.fetch;
  }

  start() {
    globalThis.fetch = (address, options) => this.answer(address, options);
  }

  stop() {
    globalThis.fetch = this.realFetch;
  }

  async answer(address, options) {
    // The website asks for short addresses such as /api/stock, so add the start.
    const request =
      address instanceof Request ? address : new Request(new URL(address, WEBSITE), options);
    const url = new URL(request.url);
    const company = this.companies.find((item) => item.handles(url));

    if (!company) {
      throw new Error(`No fake company answers ${request.url}`);
    }

    return company.answer(request);
  }
}
