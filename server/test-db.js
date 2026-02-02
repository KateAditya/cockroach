import pool from './db.js';

async function testDB() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('Database Time:', res.rows[0]);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testDB();
