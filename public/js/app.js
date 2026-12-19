const state = { page: 1, cart: 0, categories: [] };
const byId = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2 }).format(value);
const escapeText = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

async function request(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error([data.error, ...(data.details || [])].filter(Boolean).join(' '));
  return data;
}
function showToast(message) { const toast = byId('toast'); toast.textContent = message; toast.classList.add('visible'); setTimeout(() => toast.classList.remove('visible'), 2200); }
async function loadCategories() {
  state.categories = await request('/api/categories');
  for (const select of [byId('category-filter'), byId('product-category')]) {
    for (const category of state.categories) { const option = document.createElement('option'); option.value = category.id; option.textContent = category.name; select.append(option); }
  }
}
function currentFilters() {
  const params = new URLSearchParams({ page: state.page });
  const values = { category: byId('category-filter').value, minPrice: byId('min-price').value, maxPrice: byId('max-price').value, search: byId('search').value.trim() };
  Object.entries(values).forEach(([key, value]) => { if (value !== '') params.set(key, value); });
  return params;
}
async function loadProducts() {
  const container = byId('product-list'); container.replaceChildren();
  try {
    const result = await request(`/api/products?${currentFilters()}`);
    byId('result-count').textContent = `Найдено товаров: ${result.total}`;
    if (!result.rows.length) { const empty = document.createElement('div'); empty.className = 'empty'; empty.textContent = 'По заданным условиям товары не найдены.'; container.append(empty); }
    result.rows.forEach((product) => container.append(createCard(product)));
    renderPagination(result);
  } catch (error) { showToast(error.message); }
}
function createCard(product) {
  const card = document.createElement('article'); card.className = 'product-card';
  const category = document.createElement('span'); category.className = 'category-tag'; category.textContent = product.category_name;
  const title = document.createElement('h3'); title.textContent = product.name;
  const description = document.createElement('p'); description.className = 'description'; description.textContent = product.description || 'Описание отсутствует.';
  const price = document.createElement('p'); price.className = 'price'; price.textContent = money(product.price);
  const stock = document.createElement('p'); stock.className = `stock${product.stock <= 3 ? ' low' : ''}`; stock.textContent = `На складе: ${product.stock} шт.`;
  const actions = document.createElement('div'); actions.className = 'card-actions';
  const add = document.createElement('button'); add.className = 'primary'; add.textContent = 'В корзину'; add.disabled = product.stock === 0; add.addEventListener('click', () => { state.cart += 1; byId('cart-count').textContent = state.cart; showToast('Товар добавлен в корзину (демо).'); });
  const details = document.createElement('button'); details.className = 'secondary'; details.textContent = 'Подробнее'; details.addEventListener('click', () => openDetails(product));
  const edit = document.createElement('button'); edit.className = 'secondary'; edit.textContent = 'Изменить'; edit.addEventListener('click', () => openEditor(product));
  const remove = document.createElement('button'); remove.className = 'secondary'; remove.textContent = 'Удалить'; remove.addEventListener('click', async () => { if (!confirm(`Удалить товар «${product.name}»?`)) return; try { await request(`/api/products/${product.id}`, { method: 'DELETE' }); showToast('Товар удалён.'); loadProducts(); } catch (error) { showToast(error.message); } });
  actions.append(add, details, edit, remove); card.append(category, title, description, price, stock, actions); return card;
}
function renderPagination(result) {
  const nav = byId('pagination'); nav.replaceChildren();
  for (let page = 1; page <= result.totalPages; page += 1) { const button = document.createElement('button'); button.textContent = page; button.classList.toggle('active', page === result.page); button.addEventListener('click', () => { state.page = page; loadProducts(); }); nav.append(button); }
}
function openDetails(product) {
  byId('details-title').textContent = product.name; byId('details-category').textContent = product.category_name;
  byId('details-description').textContent = product.description || 'Описание отсутствует.'; byId('details-price').textContent = money(product.price);
  byId('details-stock').textContent = `Остаток: ${product.stock} шт.`; byId('details-dialog').showModal();
}
function openEditor(product = null) {
  byId('product-form').reset(); byId('form-error').textContent = ''; byId('product-id').value = product?.id || '';
  byId('dialog-title').textContent = product ? 'Редактирование товара' : 'Новый товар';
  if (product) { byId('product-name').value = product.name; byId('product-category').value = product.category_id; byId('product-price').value = product.price; byId('product-stock').value = product.stock; byId('product-description').value = product.description; }
  byId('product-dialog').showModal();
}
byId('product-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const id = byId('product-id').value;
  const product = { name: byId('product-name').value, category_id: Number(byId('product-category').value), price: Number(byId('product-price').value), stock: Number(byId('product-stock').value), description: byId('product-description').value };
  try { await request(id ? `/api/products/${id}` : '/api/products', { method: id ? 'PUT' : 'POST', body: JSON.stringify(product) }); byId('product-dialog').close(); showToast('Изменения сохранены.'); loadProducts(); }
  catch (error) { byId('form-error').textContent = error.message; }
});
byId('add-product').addEventListener('click', () => openEditor());
byId('apply-filters').addEventListener('click', () => { state.page = 1; loadProducts(); });
byId('reset-filters').addEventListener('click', () => { ['category-filter', 'min-price', 'max-price', 'search'].forEach((id) => { byId(id).value = ''; }); state.page = 1; loadProducts(); });
byId('close-dialog').addEventListener('click', () => byId('product-dialog').close()); byId('cancel-dialog').addEventListener('click', () => byId('product-dialog').close()); byId('close-details').addEventListener('click', () => byId('details-dialog').close());
byId('search').addEventListener('keydown', (event) => { if (event.key === 'Enter') { state.page = 1; loadProducts(); } });
loadCategories().then(loadProducts).catch((error) => showToast(error.message));
