// Keeps cookies between requests, the way a browser does.

export class CookieJar {
  constructor() {
    this.empty();
  }

  empty() {
    this.cookies = new Map();
  }

  // Writes the cookies to send: "name=value; other=value"
  write() {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  }

  save(response) {
    for (const line of response.headers.getSetCookie()) {
      const [pair] = line.split('; ');
      const split = pair.indexOf('=');

      if (line.includes('Max-Age=0')) {
        this.cookies.delete(pair.slice(0, split));
      } else {
        this.cookies.set(pair.slice(0, split), pair.slice(split + 1));
      }
    }
  }
}
