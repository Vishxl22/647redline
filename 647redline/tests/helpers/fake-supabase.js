// Pretend Supabase. It turns the requests supabase-js sends into SQL and runs them on the
// test database, so a wrong table or column name fails here the same way it would live.
//
// It knows what services/database.js and the scripts use today:
//   select, insert, upsert, update, delete, eq, order, limit, range, rpc and photos
//   (upload, delete and private links). Logins are in fake-supabase-login.js.
// If new code needs more (for example .gt or .in), add it to OPERATORS below.

const OPERATORS = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=' };
const NOT_FILTERS = ['select', 'order', 'limit', 'offset', 'columns', 'on_conflict'];

function quote(name) {
  return `"${name.replaceAll('"', '')}"`;
}

// Writes a value into SQL. Postgres changes it to the column's own type.
function write(value) {
  if (value === null || value === undefined) {
    return 'null';
  }

  const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return `'${text.replaceAll("'", "''")}'`;
}

// Turns ?order_number=eq.647-1001 into: where "order_number" = '647-1001'
function readFilters(url) {
  const filters = [];

  for (const [column, filter] of url.searchParams) {
    if (NOT_FILTERS.includes(column)) {
      continue;
    }

    const dot = filter.indexOf('.');
    const operator = OPERATORS[filter.slice(0, dot)];
    if (!operator) {
      throw new Error(`FakeSupabase does not know the filter ${column}=${filter}`);
    }

    filters.push(`${quote(column)} ${operator} ${write(filter.slice(dot + 1))}`);
  }

  return filters.length > 0 ? `where ${filters.join(' and ')}` : '';
}

export class FakeSupabase {
  constructor(database) {
    this.database = database;
    this.reset();
  }

  reset() {
    this.photos = []; // where each photo was saved
    this.isBroken = false; // true makes every request fail
  }

  handles(url) {
    return url.hostname === 'test.supabase.co';
  }

  async answer(request) {
    const url = new URL(request.url);

    if (this.isBroken) {
      return Response.json({ message: 'Supabase is broken' }, { status: 500 });
    }
    if (url.pathname.startsWith('/storage/v1/object/')) {
      return this.answerPhotos(request, url);
    }

    try {
      return await this.answerDatabase(request, url);
    } catch (error) {
      return Response.json({ message: error.message, code: error.code }, { status: 400 });
    }
  }

  async answerDatabase(request, url) {
    const name = url.pathname.replace('/rest/v1/', '');

    if (name.startsWith('rpc/')) {
      return this.runAction(name.replace('rpc/', ''), await request.json());
    }

    switch (request.method) {
      case 'GET':
        return this.readRows(name, url);
      case 'POST':
        return this.addRows(name, url, request);
      case 'PATCH':
        return this.changeRows(name, url, await request.json());
      case 'DELETE':
        return this.deleteRows(name, url);
      default:
        throw new Error(`FakeSupabase does not know ${request.method}`);
    }
  }

  // ----- Reading -----

  async readRows(table, url) {
    const columns = await this.readColumns(table, url.searchParams.get('select') ?? '*');
    const sort = (url.searchParams.get('order') ?? '')
      .split(',')
      .filter(Boolean)
      .map((item) => {
        const [column, direction = 'asc'] = item.split('.');
        return `${quote(column)} ${direction === 'desc' ? 'desc' : 'asc'}`;
      });

    const rows = await this.database.run(
      `select to_jsonb(answer) as row from (
         select ${columns} from ${quote(table)} ${readFilters(url)}
         ${sort.length > 0 ? `order by ${sort.join(', ')}` : ''}
         limit ${Number(url.searchParams.get('limit') ?? 1000)}
         offset ${Number(url.searchParams.get('offset') ?? 0)}
       ) answer`,
    );

    return Response.json(rows.map((item) => item.row));
  }

  // '*, order_items(*)' also brings the rows of another table that point at this one.
  async readColumns(table, select) {
    const parts = select.split(/,(?![^(]*\))/); // commas that are not inside brackets
    const columns = [];

    for (const part of parts) {
      const joined = part.match(/^(\w+)\((.*)\)$/);

      if (joined) {
        columns.push(await this.joinTable(table, joined[1], joined[2]));
      } else {
        columns.push(part === '*' ? `${quote(table)}.*` : quote(part));
      }
    }

    return columns.join(', ');
  }

  async joinTable(table, otherTable, select) {
    const link = await this.database.getOne(
      `select mine.attname as my_column, theirs.attname as their_column
       from pg_constraint
       join pg_attribute theirs on theirs.attrelid = conrelid and theirs.attnum = conkey[1]
       join pg_attribute mine on mine.attrelid = confrelid and mine.attnum = confkey[1]
       where contype = 'f' and conrelid = to_regclass($1) and confrelid = to_regclass($2)`,
      [otherTable, table],
    );
    if (!link) {
      throw new Error(`${otherTable} does not point at ${table}`);
    }

    const columns = await this.readColumns(otherTable, select);
    const match = `${quote(otherTable)}.${quote(link.their_column)} = ${quote(table)}.${quote(link.my_column)}`;

    return `(
      select coalesce(jsonb_agg(to_jsonb(item)), '[]')
      from (select ${columns} from ${quote(otherTable)} where ${match}) item
    ) as ${quote(otherTable)}`;
  }

  // ----- Changing -----

  async addRows(table, url, request) {
    const body = await request.json();
    const rows = Array.isArray(body) ? body : [body];
    const names = [...new Set(rows.flatMap(Object.keys))];
    const columns = names.map(quote).join(', ');
    const wishes = request.headers.get('prefer') ?? '';
    const conflict = url.searchParams.get('on_conflict');
    let onConflict = '';

    if (wishes.includes('ignore-duplicates')) {
      onConflict = `on conflict ${conflict ? `(${conflict})` : ''} do nothing`;
    } else if (wishes.includes('merge-duplicates')) {
      const updates = names.map((name) => `${quote(name)} = excluded.${quote(name)}`).join(', ');
      onConflict = `on conflict (${conflict}) do update set ${updates}`;
    }

    const saved = await this.database.run(
      `insert into ${quote(table)} (${columns})
       select ${columns} from jsonb_populate_recordset(null::${quote(table)}, ${write(rows)}) ${onConflict}
       returning to_jsonb(${quote(table)}) as row`,
    );

    return Response.json(
      saved.map((item) => item.row),
      { status: 201 },
    );
  }

  async changeRows(table, url, changes) {
    const columns = Object.keys(changes).map(quote).join(', ');
    const saved = await this.database.run(
      `update ${quote(table)}
       set (${columns}) = (select ${columns} from jsonb_populate_record(null::${quote(table)}, ${write(changes)}))
       ${readFilters(url)}
       returning to_jsonb(${quote(table)}) as row`,
    );

    return Response.json(saved.map((item) => item.row));
  }

  async deleteRows(table, url) {
    await this.database.run(`delete from ${quote(table)} ${readFilters(url)}`);
    return new Response(null, { status: 204 });
  }

  // Runs an action from tables.sql, such as create_order.
  async runAction(name, inputs) {
    const list = Object.entries(inputs).map(
      ([input, value]) => `${quote(input)} => ${write(value)}`,
    );
    const row = await this.database.getOne(
      `select to_jsonb(${quote(name)}(${list.join(', ')})) as answer`,
    );

    return Response.json(row.answer);
  }

  // ----- Photos -----

  async answerPhotos(request, url) {
    const path = url.pathname.replace('/storage/v1/object/', '');

    if (path.startsWith('sign/')) {
      const { paths } = await request.json();
      return Response.json(
        paths.map((photo) => ({ path: photo, signedURL: `/object/${path}/${photo}?token=test` })),
      );
    }
    if (request.method === 'DELETE') {
      const { prefixes } = await request.json();
      const deleted = prefixes.map((photo) => `${path}/${photo}`);
      this.photos = this.photos.filter((photo) => !deleted.includes(photo));
      return Response.json([]);
    }

    this.photos.push(path);
    return Response.json({ Key: path });
  }
}
