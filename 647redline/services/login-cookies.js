// Keeps people logged in, and makes sure a request comes from a customer who is.
//
// The login is kept in two cookies. They are "HttpOnly", so JavaScript on the page cannot read
// them, and "SameSite=Lax", so other websites cannot send requests as the customer.

import { findCustomer, renewSession } from './accounts.js';
import { answer, LoginError } from './replies.js';

const ACCESS = 'redline-access';
const REFRESH = 'redline-refresh';
const DAYS_LOGGED_IN = 30;

function readCookie(request, name) {
  const cookies = (request.headers.get('Cookie') ?? '').split('; ');
  const match = cookies.find((cookie) => cookie.startsWith(`${name}=`));

  return match ? match.slice(name.length + 1) : '';
}

function makeCookie(request, name, value, seconds) {
  // Secure cookies need https. Your own computer uses http.
  const secure = request.url.startsWith('https:') ? '; Secure' : '';
  return `${name}=${value}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${seconds}${secure}`;
}

function makeLoginCookies(request, session) {
  return [
    makeCookie(request, ACCESS, session.access_token, session.expires_in),
    makeCookie(request, REFRESH, session.refresh_token, DAYS_LOGGED_IN * 24 * 60 * 60),
  ];
}

function addCookies(response, cookies) {
  cookies.forEach((cookie) => response.headers.append('Set-Cookie', cookie));
  return response;
}

// Supabase limits tries for each visitor. Cloudflare puts their address in this header.
export function getVisitorAddress(request) {
  return request.headers.get('CF-Connecting-IP') ?? '';
}

export function getAccessToken(request) {
  return readCookie(request, ACCESS);
}

// Finds the customer and, when the hour is over, gets them a new session.
async function findLogin(env, request) {
  const accessToken = getAccessToken(request);
  const customer = accessToken ? await findCustomer(env, accessToken) : null;

  if (customer) {
    return { customer, cookies: [] };
  }

  const refreshToken = readCookie(request, REFRESH);
  const session = refreshToken
    ? await renewSession(env, refreshToken, getVisitorAddress(request))
    : null;
  const sameCustomer = session ? await findCustomer(env, session.access_token) : null;

  if (!sameCustomer) {
    throw new LoginError('Please log in first.');
  }

  return { customer: sameCustomer, cookies: makeLoginCookies(request, session) };
}

// Use this instead of answer() when only a logged-in customer may ask.
// The task gets that customer. Only ever touch rows that belong to customer.id.
export async function answerCustomer({ request, env }, task) {
  let cookies = [];

  const response = await answer(async () => {
    const login = await findLogin(env, request);
    cookies = login.cookies;
    return task(login.customer);
  });

  return addCookies(response, cookies);
}

// Use this when the task logs someone in. The task returns their session.
export async function answerWithLogin(request, task) {
  let cookies = [];

  const response = await answer(async () => {
    cookies = makeLoginCookies(request, await task());
    return { loggedIn: true };
  });

  return addCookies(response, cookies);
}

// Use this when the task logs someone out.
export async function answerWithLogout(request, task) {
  const response = await answer(task);
  const oldCookies = [ACCESS, REFRESH].map((name) => makeCookie(request, name, '', 0));

  return response.ok ? addCookies(response, oldCookies) : response;
}
