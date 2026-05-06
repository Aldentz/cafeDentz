const mysql = require('mysql2/promise');

async function run() {
  const db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'cafe_dentz'
  });

  // Alter table to add dapur role
  await db.query("ALTER TABLE users MODIFY COLUMN role ENUM('kasir', 'admin', 'developer', 'dapur') NOT NULL DEFAULT 'kasir'");
  console.log('ALTER TABLE done');

  // Check if dapur user exists
  const [existing] = await db.query('SELECT id FROM users WHERE username = ?', ['dapur']);
  if (existing.length === 0) {
    await db.query(
      'INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)',
      ['dapur', '$2b$10$yJ67tuLqy8FFE6na2A62ee/BDbnLooOM0lXoDP8VUO5yl4qBLkW2u', 'Staf Dapur', 'dapur']
    );
    console.log('INSERT dapur user done');
  } else {
    console.log('dapur user already exists');
  }

  await db.end();
}

run().catch(e => console.error(e));
