// const { Pool } = require('pg');

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
//   // ssl: { rejectUnauthorized: false },
//   max: 10,
//   idleTimeoutMillis: 30000,
//   connectionTimeoutMillis: 10000
// });

// module.exports = pool;

const { PGlite } = require('@electric-sql/pglite');
const path = require('path');

const db = new PGlite(path.join(__dirname, 'localdb'));

const pool = {
  query: (sql, params) => db.query(sql, params),
  end: () => db.close(),
};

module.exports = pool;
module.exports.db = db;

