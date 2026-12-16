const { Pool, types } = require("pg");

// Preserve PostgreSQL DATE (OID 1082) columns as "YYYY-MM-DD" calendar strings
// rather than local-midnight JS Date objects that shift on UTC JSON serialization.
types.setTypeParser(1082, (value) => value);

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

module.exports = pool;