const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');

// Асинхронное чтение/запись JSON-файлов (требование задания)
async function readJson(file) {
  const text = await fs.readFile(path.join(DATA_DIR, file), 'utf-8');
  return JSON.parse(text);
}
async function writeJson(file, data) {
  await fs.writeFile(
    path.join(DATA_DIR, file),
    JSON.stringify(data, null, 2),
    'utf-8',
  );
}

// Сессии храним в памяти: token -> username
const sessions = new Map();

// POST /login — проверка пользователя, установка сессии
app.post('/login', async (req, res) => {
  const {username, password} = req.body || {};
  if (!username || !password) {
    return res.status(400).json({error: 'Заполните все поля'});
  }
  const users = await readJson('users.json');
  const user = users.find(
    (u) => u.username === username && u.password === password,
  );
  if (!user) {
    return res.status(401).json({
      error:
        'Такого пользователя нет, возможно неправильный логин или пароль — проверьте данные',
    });
  }
  const token = crypto.randomBytes(16).toString('hex');
  sessions.set(token, username);
  res.json({token, username});
});

// Middleware проверки активной сессии
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  if (!token || !sessions.has(token)) {
    return res.status(401).json({error: 'Не авторизован'});
  }
  req.username = sessions.get(token);
  next();
}

// POST /logout — завершение сессии
app.post('/logout', auth, async (req, res) => {
  sessions.delete(req.headers.authorization.replace('Bearer ', ''));
  res.json({ok: true});
});

// GET /goods — список всех товаров
app.get('/goods', async (req, res) => {
  res.json(await readJson('goods.json'));
});

// GET /orders — заказы текущего пользователя
app.get('/orders', auth, async (req, res) => {
  const orders = await readJson('orders.json');
  res.json(orders.filter((o) => o.username === req.username));
});

// POST /orders — создание нового заказа
app.post('/orders', auth, async (req, res) => {
  const {items, phone, email, delivery, address, payment, packaging} =
    req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({error: 'Корзина пуста'});
  }
  if (!phone || !String(phone).trim()) {
    return res.status(400).json({error: 'Не указан номер телефона'});
  }
  if (delivery === 'Доставка' && (!address || !String(address).trim())) {
    return res.status(400).json({error: 'Не указан адрес доставки'});
  }

  const goods = await readJson('goods.json');
  const byId = new Map(goods.map((g) => [g.id, g]));
  const normalizedItems = [];
  for (const it of items) {
    const g = byId.get(it.id);
    if (!g) {
      return res.status(400).json({error: `Неизвестный товар: ${it.id}`});
    }
    const qty = Math.max(1, Number(it.qty) || 1);
    normalizedItems.push({
      id: g.id,
      name: g.name,
      price: g.price,
      qty,
      sum: g.price * qty,
    });
  }
  const total = normalizedItems.reduce((acc, it) => acc + it.sum, 0);

  const orders = await readJson('orders.json');
  const order = {
    id: orders.reduce((max, o) => Math.max(max, o.id), 0) + 1,
    username: req.username,
    date: new Date().toLocaleDateString('ru-RU'),
    items: normalizedItems,
    count: normalizedItems.reduce((acc, it) => acc + it.qty, 0),
    total,
    phone,
    email: email || '',
    delivery: delivery || 'Самовывоз',
    address: address || '',
    payment: payment || 'По карте',
    packaging: Boolean(packaging),
  };
  orders.push(order);
  await writeJson('orders.json', orders);
  res.json(order);
});

const PORT = 8080;
app.listen(PORT, () =>
  console.warn(`Бекенд запущен: http://localhost:${PORT}`),
);
