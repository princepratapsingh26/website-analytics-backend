const { Pool } = require('pg');
const { dbUrl } = require('../config');

const pool = new Pool({
  connectionString: dbUrl,
  // You can set ssl: { rejectUnauthorized: false } on some cloud providers if needed.
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
