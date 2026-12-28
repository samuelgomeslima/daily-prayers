let cachedSql;

function getSql() {
  if (!cachedSql) {
    const connectionString = process.env.NEON_DATABASE_URL;

    if (!connectionString) {
      throw new Error('NEON_DATABASE_URL environment variable is not defined.');
    }

    const { neon } = require('@neondatabase/serverless');
    cachedSql = neon(connectionString, { fullResults: true });
  }

  return cachedSql;
}

async function query(text, params = []) {
  const { rows, rowCount } = await getSql().query(text, params);
  return { rows, rowCount };
}

module.exports = { query };
