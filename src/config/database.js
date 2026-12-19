const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const databasePath = path.join(__dirname, '../../database/shop.sqlite');
fs.mkdirSync(path.dirname(databasePath), { recursive: true });
const db = new Database(databasePath);
db.pragma('foreign_keys = ON');
db.exec(fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8'));
const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
if (productCount === 0) {
  db.exec(fs.readFileSync(path.join(__dirname, '../../database/seed.sql'), 'utf8'));
}
module.exports = db;
