/**
 * Lightweight JSON file store.
 * Each "table" is a JSON array stored in server/data/<table>.json
 */
const fs   = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const cache = {};

function filePath(table) { return path.join(DATA_DIR, `${table}.json`); }

function load(table) {
  if (cache[table]) return cache[table];
  const fp = filePath(table);
  cache[table] = fs.existsSync(fp)
    ? JSON.parse(fs.readFileSync(fp, 'utf8'))
    : { rows: [], nextId: 1 };
  return cache[table];
}

function flush(table) {
  fs.writeFileSync(filePath(table), JSON.stringify(cache[table], null, 2));
}

const db = {
  all(table, predicate) {
    const { rows } = load(table);
    return predicate ? rows.filter(predicate) : [...rows];
  },
  get(table, predicate) {
    return load(table).rows.find(predicate) || null;
  },
  insert(table, data) {
    const store = load(table);
    const now = new Date().toISOString();
    const row  = { id: store.nextId++, created_at: now, updated_at: now, ...data };
    store.rows.push(row);
    flush(table);
    return row;
  },
  update(table, predicate, changes) {
    const store = load(table);
    let updated = null;
    store.rows = store.rows.map(r => {
      if (!predicate(r)) return r;
      updated = { ...r, ...changes, updated_at: new Date().toISOString() };
      return updated;
    });
    flush(table);
    return updated;
  },
  remove(table, predicate) {
    const store = load(table);
    const before = store.rows.length;
    store.rows = store.rows.filter(r => !predicate(r));
    flush(table);
    return before - store.rows.length;
  },
  count(table, predicate) { return db.all(table, predicate).length; },
  isEmpty(table) { return load(table).rows.length === 0; }
};

module.exports = db;
