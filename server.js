const express = require('express');
const path = require('node:path');
const productRoutes = require('./src/routes/products');
const categoryRoutes = require('./src/routes/categories');
const errorHandler = require('./src/middleware/errorHandler');
require('./src/config/database');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'API-маршрут не найден.' }));
app.use(errorHandler);
if (require.main === module) app.listen(PORT, () => console.log(`Сайт доступен: http://localhost:${PORT}`));
module.exports = app;
