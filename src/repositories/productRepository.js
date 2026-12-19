const db = require('../config/database');

function findAll({ categoryId, minPrice, maxPrice, search, limit, offset }) {
  const conditions = [];
  const params = {};
  if (categoryId) { conditions.push('p.category_id = @categoryId'); params.categoryId = categoryId; }
  if (minPrice !== undefined) { conditions.push('p.price >= @minPrice'); params.minPrice = minPrice; }
  if (maxPrice !== undefined) { conditions.push('p.price <= @maxPrice'); params.maxPrice = maxPrice; }
  if (search) { conditions.push('p.name LIKE @search'); params.search = `%${search}%`; }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id = p.category_id ${where} ORDER BY p.id DESC LIMIT @limit OFFSET @offset`).all({ ...params, limit, offset });
  const total = db.prepare(`SELECT COUNT(*) AS count FROM products p ${where}`).get(params).count;
  return { rows, total };
}
function findById(id) {
  return db.prepare('SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?').get(id);
}
function create(product) {
  const result = db.prepare('INSERT INTO products (category_id, name, price, stock, description) VALUES (@category_id, @name, @price, @stock, @description)').run(product);
  return findById(result.lastInsertRowid);
}
function update(id, product) {
  const result = db.prepare('UPDATE products SET category_id=@category_id, name=@name, price=@price, stock=@stock, description=@description WHERE id=@id').run({ ...product, id });
  return result.changes ? findById(id) : null;
}
function remove(id) { return db.prepare('DELETE FROM products WHERE id = ?').run(id).changes > 0; }
module.exports = { findAll, findById, create, update, remove };
