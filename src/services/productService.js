const repository = require('../repositories/productRepository');
const db = require('../config/database');
const { validateProduct } = require('../validators/productValidator');
const PAGE_SIZE = 6;

function list(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const categoryId = query.category ? Number(query.category) : undefined;
  const minPrice = query.minPrice !== undefined && query.minPrice !== '' ? Number(query.minPrice) : undefined;
  const maxPrice = query.maxPrice !== undefined && query.maxPrice !== '' ? Number(query.maxPrice) : undefined;
  if (categoryId !== undefined && (!Number.isInteger(categoryId) || categoryId <= 0)) throw Object.assign(new Error('Некорректная категория.'), { status: 400 });
  if (minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) throw Object.assign(new Error('Минимальная цена должна быть неотрицательной.'), { status: 400 });
  if (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) throw Object.assign(new Error('Максимальная цена должна быть неотрицательной.'), { status: 400 });
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) throw Object.assign(new Error('Минимальная цена не может быть больше максимальной.'), { status: 400 });
  const result = repository.findAll({ categoryId, minPrice, maxPrice, search: String(query.search || '').trim(), limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
  return { ...result, page, pageSize: PAGE_SIZE, totalPages: Math.max(1, Math.ceil(result.total / PAGE_SIZE)) };
}
function get(id) { return repository.findById(id); }
function save(data, id) {
  const validation = validateProduct(data);
  if (!validation.valid) throw Object.assign(new Error('Проверьте поля товара.'), { status: 400, details: validation.errors });
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(validation.value.category_id);
  if (!category) throw Object.assign(new Error('Выбранная категория не существует.'), { status: 400 });
  return id ? repository.update(id, validation.value) : repository.create(validation.value);
}
function deleteProduct(id) { return repository.remove(id); }
module.exports = { list, get, save, deleteProduct };
