const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 2000;

function validateProduct(data) {
  const errors = [];
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const categoryId = Number(data.category_id);
  const price = Number(data.price);
  const stock = Number(data.stock);

  if (!name) errors.push('Укажите название товара.');
  if (name.length > MAX_NAME_LENGTH) errors.push(`Название не должно превышать ${MAX_NAME_LENGTH} символов.`);
  if (!Number.isInteger(categoryId) || categoryId <= 0) errors.push('Выберите корректную категорию.');
  if (!Number.isFinite(price) || price < 0) errors.push('Цена должна быть неотрицательным числом.');
  if (!Number.isInteger(stock) || stock < 0) errors.push('Остаток должен быть целым неотрицательным числом.');
  if (description.length > MAX_DESCRIPTION_LENGTH) errors.push(`Описание не должно превышать ${MAX_DESCRIPTION_LENGTH} символов.`);

  return { valid: errors.length === 0, errors, value: { name, category_id: categoryId, price, stock, description } };
}

module.exports = { validateProduct };
