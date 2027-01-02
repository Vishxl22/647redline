// Small helpers for answering requests from the website.

// Use this for problems the customer can fix. The message is shown to them.
export class CustomerError extends Error {
  status = 400;
}

// Use this when someone must log in first. The website sends them to the login page.
export class LoginError extends CustomerError {
  status = 401;
}

export function sendJson(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

// Runs a request and turns any error into a clear answer.
export async function answer(task) {
  try {
    return sendJson(await task());
  } catch (error) {
    if (error instanceof CustomerError) {
      return sendJson({ error: error.message }, error.status);
    }

    console.error(error); // full details stay in the server log
    return sendJson({ error: 'Something went wrong on our side. Please try again.' }, 500);
  }
}

// Checks that a value is text, is not empty and is not too long.
export function readText(value, name, maxLength, required = true) {
  const text = typeof value === 'string' ? value.trim() : '';

  if (required && text === '') {
    throw new CustomerError(`Please fill in: ${name}.`);
  }
  if (text.length > maxLength) {
    throw new CustomerError(`This is too long: ${name}.`);
  }

  return text;
}

export function readEmail(value) {
  const email = readText(value, 'email', 200).toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new CustomerError('Please check the email address.');
  }

  return email;
}

// Passwords are kept exactly as typed, spaces included.
export function readPassword(value) {
  if (typeof value !== 'string' || value.length < 8) {
    throw new CustomerError('Please use a password with at least 8 characters.');
  }
  if (new TextEncoder().encode(value).length > 72) {
    throw new CustomerError('That password is too long. Please use 72 characters or fewer.');
  }

  return value;
}
