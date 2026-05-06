const mysql = require('mysql2/promise');

async function run() {
  const db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'cafe_dentz'
  });

  try {
    // 1. Get current FK name
    const [rows] = await db.query(`
      SELECT CONSTRAINT_NAME 
      FROM information_schema.KEY_COLUMN_USAGE 
      WHERE TABLE_NAME = 'order_items' 
      AND TABLE_SCHEMA = 'cafe_dentz' 
      AND REFERENCED_TABLE_NAME = 'menu_items'
    `);
    
    if (rows.length > 0) {
      const fkName = rows[0].CONSTRAINT_NAME;
      console.log('Found FK:', fkName);
      
      // 2. Drop the old FK
      await db.query(`ALTER TABLE order_items DROP FOREIGN KEY ${fkName}`);
      console.log('Dropped old FK');
    }
    
    // 3. Modify column to allow NULL
    await db.query('ALTER TABLE order_items MODIFY COLUMN menu_item_id INT NULL');
    console.log('Modified column to allow NULL');
    
    // 4. Add new FK with ON DELETE SET NULL
    await db.query('ALTER TABLE order_items ADD FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL');
    console.log('Added new FK with ON DELETE SET NULL');
    
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await db.end();
  }
}

run();
