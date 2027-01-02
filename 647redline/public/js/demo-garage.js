// Pretend accounts and garage for demo mode. It answers like the real server, but everything
// stays in this browser. Any email and password works, and the password is not kept.

const NAME = 'redline-demo-account';

const EXAMPLE_CAR = {
  id: 1,
  model: 'G37 coupe',
  year: 2010,
  engine: 'VQ37VHR',
  nickname: 'Example car',
  description: 'This car shows how the garage works. Change it, or delete it and add your own.',
  dynoHp: null,
  photos: [],
  mods: [
    {
      id: 2,
      kind: 'cat-back',
      brand: 'Another brand',
      name: 'Cat-back exhaust',
      low: 3,
      high: 12,
      source: 'our estimate',
    },
    {
      id: 3,
      kind: 'carplay',
      brand: 'Another brand',
      name: 'Wireless CarPlay',
      low: 0,
      high: 0,
      source: 'owner guess',
    },
  ],
};

function read() {
  try {
    return JSON.parse(localStorage.getItem(NAME)) ?? { isLoggedIn: false };
  } catch {
    return { isLoggedIn: false };
  }
}

function write(account) {
  try {
    localStorage.setItem(NAME, JSON.stringify(account));
  } catch {
    throw new Error('Demo: this browser has no more room. Delete a photo first.');
  }
}

// Returns the account, or stops like the real server does when nobody is logged in.
function readLoggedIn() {
  const account = read();

  if (!account.isLoggedIn) {
    const error = new Error('Please log in first.');
    error.needsLogin = true;
    throw error;
  }

  return account;
}

function logIn(name, email) {
  const saved = read();
  const isNew = saved.profile?.email !== email;

  write(
    isNew
      ? { isLoggedIn: true, lastId: 2, profile: { name, email }, cars: [EXAMPLE_CAR] }
      : { ...saved, isLoggedIn: true },
  );
  return { loggedIn: true };
}

// Runs a change on the garage, saves it and returns all the cars.
function change(task) {
  const account = readLoggedIn();
  const nextId = () => {
    account.lastId += 1;
    return account.lastId;
  };

  task(account, nextId);
  write(account);
  return { cars: account.cars };
}

function findCar(account, carId) {
  return account.cars.find((car) => car.id === Number(carId));
}

// Turns a photo into text, because a browser can only save text.
async function photoToText(photo) {
  let letters = '';
  for (const byte of new Uint8Array(await photo.arrayBuffer())) {
    letters += String.fromCharCode(byte);
  }
  return `data:${photo.type};base64,${btoa(letters)}`;
}

// One function for each request, with the same names as the files in functions/api.
export const demoGarageAnswers = {
  'sign-up': ({ name, email }) => logIn(name, email),
  'log-in': ({ email }) => logIn('', email),

  'log-out': () => {
    write({ ...read(), isLoggedIn: false });
    return { loggedOut: true };
  },

  'forgot-password': () => {
    throw new Error('Demo: no email was sent. Any password works here.');
  },

  'reset-password': () => {
    throw new Error('Demo: password links only work on the finished site.');
  },

  profile: () => readLoggedIn().profile,

  'save-profile': (profile) => {
    const account = readLoggedIn();
    write({ ...account, profile: { ...profile, email: account.profile.email } });
    return { saved: true };
  },

  'delete-account': () => {
    write({ isLoggedIn: false });
    return { deleted: true };
  },

  garage: () => ({ cars: readLoggedIn().cars }),

  'save-car': (data) =>
    change((account, nextId) => {
      const details = { ...data, dynoHp: data.dynoHp ? Number(data.dynoHp) : null };

      if (data.id) {
        Object.assign(findCar(account, data.id), details);
      } else {
        account.cars.push({ ...details, id: nextId(), photos: [], mods: [] });
      }
    }),

  'delete-car': ({ carId }) =>
    change((account) => {
      account.cars = account.cars.filter((car) => car.id !== carId);
    }),

  'add-mod': ({ carId, ...mod }) =>
    change((account, nextId) => {
      const { mods } = findCar(account, carId);

      const low = Number(mod.low);
      const high = mod.high === '' ? low : Number(mod.high);
      const hasIt = mods.some((item) => item.kind === mod.kind && item.high > 0);

      if (mod.kind !== 'other' && high > 0 && hasIt) {
        throw new Error('This car already has one of those. Remove the old one first.');
      }

      mods.push({ ...mod, id: nextId(), low, high });
    }),

  'delete-mod': ({ carId, modId }) =>
    change((account) => {
      const car = findCar(account, carId);
      car.mods = car.mods.filter((mod) => mod.id !== modId);
    }),

  'add-car-photo': async (form) => {
    const link = await photoToText(form.get('photo'));

    return change((account, nextId) => {
      findCar(account, form.get('carId')).photos.push({ id: nextId(), link });
    });
  },

  'delete-car-photo': ({ carId, photoId }) =>
    change((account) => {
      const car = findCar(account, carId);
      car.photos = car.photos.filter((photo) => photo.id !== photoId);
    }),
};
