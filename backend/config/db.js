const { Pool, types } = require("pg");

// Preserve PostgreSQL DATE (OID 1082) columns as "YYYY-MM-DD" calendar strings
// rather than local-midnight JS Date objects that shift on UTC JSON serialization.
types.setTypeParser(1082, (value) => value);

const isLocalDatabaseUrl = (url = "") =>
  /localhost|127\.0\.0\.1/i.test(url);

const resolveSslConfig = () => {
  if (process.env.DB_SSL === "false") {
    return false;
  }

  const useSsl =
    process.env.DB_SSL === "true" ||
    (Boolean(process.env.DATABASE_URL) &&
      !isLocalDatabaseUrl(process.env.DATABASE_URL));

  if (!useSsl) {
    return false;
  }

  return {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === "true",
  };
};

const sslConfig = resolveSslConfig();

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ...(sslConfig ? { ssl: sslConfig } : {}),
    }
  : {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
      ...(sslConfig ? { ssl: sslConfig } : {}),
    };

const pool = new Pool(poolConfig);

module.exports = pool;
