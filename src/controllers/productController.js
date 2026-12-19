const service = require('../services/productService');
const db = require('../config/database');

function list(req, res, next) { try { res.json(service.list(req.query)); } catch (error) { next(error); } }
function get(req, res, next) {
  const product = service.get(Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Товар не найден.' });
  res.json(product);
}
function create(req, res, next) { try { res.status(201).json(service.save(req.body)); } catch (error) { next(error); } }
function update(req, res, next) {
  try { const product = service.save(req.body, Number(req.params.id)); if (!product) return res.status(404).json({ error: 'Товар не найден.' }); res.json(product); } catch (error) { next(error); }
}
function remove(req, res) { const ok = service.deleteProduct(Number(req.params.id)); res.status(ok ? 204 : 404).end(); }
function categories(req, res) { res.json(db.prepare('SELECT id, name FROM categories ORDER BY name').all()); }
module.exports = { list, get, create, update, remove, categories };
