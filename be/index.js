const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const PORT = process.env.PORT || 3001;
const ACCESS_SECRET = process.env.ACCESS_SECRET || 'taskologia-access-secret';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'taskologia-refresh-secret';
const ACCESS_TTL = process.env.ACCESS_TTL || '15m';
const REFRESH_TTL = process.env.REFRESH_TTL || '7d';

const DB_PATH = path.join(__dirname, 'data', 'db.json');

const app = express();

app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ type: () => true }));
app.use((req, _res, next) => {
  req.body = req.body ?? {};
  next();
});
app.use((req, _res, next) => {
  const payload = {
    method: req.method,
    path: req.originalUrl,
    params: req.params ?? {},
    query: req.query ?? {},
    body: req.body ?? {},
  };

  console.log(`[REQUEST] ${JSON.stringify(payload)}`);
  next();
});

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function migrateDb() {
  const db = readDb();
  let changed = false;

  if (db.nextUserId === undefined) {
    db.nextUserId = 1;
    changed = true;
  }

  for (const user of db.users) {
    if (user.id === undefined) {
      user.id = db.nextUserId++;
      changed = true;
    }
  }

  const defaultUserId = db.users[0]?.id;

  for (const task of db.tasks) {
    if (task.userId === undefined && defaultUserId !== undefined) {
      task.userId = defaultUserId;
      changed = true;
    }

    if (task.completedAt === undefined) {
      task.completedAt = null;
      changed = true;
    }
  }

  for (const item of db.refreshTokens) {
    if (item.userId === undefined) {
      const user = db.users.find((u) => u.email === item.email);
      if (user) {
        item.userId = user.id;
        delete item.email;
        changed = true;
      }
    }
  }

  if (changed) {
    writeDb(db);
  }
}

function ensureDemoUser() {
  const db = readDb();
  const demoEmail = 'admin@test.com';

  if (!db.users.some((user) => user.email === demoEmail)) {
    db.users.push({
      id: db.nextUserId,
      email: demoEmail,
      name: 'Demo User',
      passwordHash: bcrypt.hashSync('password', 10),
    });
    db.nextUserId += 1;
    writeDb(db);
  }
}

function toPublicUser(user) {
  return { id: user.id, email: user.email, name: user.name };
}

function toPublicTask(task) {
  const { userId, ...publicTask } = task;
  return publicTask;
}

function signAccessToken(user) {
  return jwt.sign({ userId: user.id, email: user.email, name: user.name }, ACCESS_SECRET, {
    expiresIn: ACCESS_TTL,
  });
}

function signRefreshToken(user) {
  return jwt.sign({ userId: user.id }, REFRESH_SECRET, {
    expiresIn: REFRESH_TTL,
  });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Требуется авторизация' });
  }

  const token = header.slice(7);

  try {
    // hardcode for testing
    if (token === 'testologiatest') {
      req.user = { userId: 1, email: 'admin@test.com', name: 'Demo User' }
    } else {
      req.user = jwt.verify(token, ACCESS_SECRET);
    }
    next();
  } catch {
    return res.status(401).json({ message: 'Недействительный или просроченный токен' });
  }
}

function findUserTask(db, taskId, userId) {
  return db.tasks.find((task) => task.id === taskId && task.userId === userId);
}

function getUserTasks(db, userId) {
  return db.tasks.filter((task) => task.userId === userId);
}

function parseMonth(month) {
  if (typeof month !== 'string' || !/^\d{4}-\d{2}$/.test(month)) {
    return null;
  }

  const [year, monthIndex] = month.split('-').map(Number);
  if (monthIndex < 1 || monthIndex > 12) {
    return null;
  }

  const start = new Date(Date.UTC(year, monthIndex - 1, 1));
  const end = new Date(Date.UTC(year, monthIndex, 1));

  return { start, end };
}

function isInMonth(isoDate, range) {
  if (!isoDate) return false;
  const date = new Date(isoDate);
  return date >= range.start && date < range.end;
}

function isCompletedOnTime(task) {
  if (!task.completed || !task.completedAt) return false;
  if (!task.deadline) return true;
  return new Date(task.completedAt) <= new Date(task.deadline);
}

function isOverdue(task, now = new Date()) {
  if (!task.deadline) return false;

  const deadline = new Date(task.deadline);

  if (task.completed) {
    return Boolean(task.completedAt) && new Date(task.completedAt) > deadline;
  }

  return deadline < now;
}

function buildMonthStatistics(tasks, month) {
  const range = parseMonth(month);
  if (!range) return null;

  const monthTasks = tasks.filter((task) => isInMonth(task.createdAt, range));
  const completed = monthTasks.filter((task) => task.completed);
  const inProgress = monthTasks.filter((task) => !task.completed);
  const overdue = monthTasks.filter((task) => isOverdue(task));
  const completedOnTime = monthTasks.filter((task) => isCompletedOnTime(task));

  return {
    month,
    total: monthTasks.length,
    completed: completed.length,
    inProgress: inProgress.length,
    overdue: overdue.length,
    completedOnTime: completedOnTime.length,
  };
}

function validateTaskBody(body, partial = false) {
  const errors = [];

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      errors.push('title обязателен');
    }
  }

  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    errors.push('completed должен быть boolean');
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('description должен быть строкой');
  }

  if (body.deadline !== undefined && body.deadline !== null && typeof body.deadline !== 'string') {
    errors.push('deadline должен быть строкой или null');
  }

  if (body.priority !== undefined) {
    const allowed = ['low', 'medium', 'high', null];
    if (!allowed.includes(body.priority)) {
      errors.push('priority должен быть low, medium, high или null');
    }
  }

  return errors;
}

app.post('/auth/register', async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'email и password обязательны' });
  }

  const db = readDb();

  if (db.users.some((item) => item.email === email)) {
    return res.status(409).json({ message: 'Пользователь уже существует' });
  }

  const user = {
    id: db.nextUserId,
    email,
    name: name || email.split('@')[0],
    passwordHash: await bcrypt.hash(password, 10),
  };

  db.users.push(user);
  db.nextUserId += 1;
  writeDb(db);

  const token = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  db.refreshTokens.push({ userId: user.id, token: refreshToken });
  writeDb(db);

  return res.status(201).json({
    token,
    refreshToken,
    user: toPublicUser(user),
  });
});

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'email и password обязательны' });
  }

  const db = readDb();
  const user = db.users.find((item) => item.email === email);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Неверный email или пароль' });
  }

  const token = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  db.refreshTokens = db.refreshTokens.filter((item) => item.userId !== user.id);
  db.refreshTokens.push({ userId: user.id, token: refreshToken });
  writeDb(db);

  return res.json({
    token,
    refreshToken,
    user: toPublicUser(user),
  });
});

app.post('/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: 'refreshToken обязателен' });
  }

  const db = readDb();
  const stored = db.refreshTokens.find((item) => item.token === refreshToken);

  if (!stored) {
    return res.status(401).json({ message: 'Refresh token не найден' });
  }

  try {
    const payload = jwt.verify(refreshToken, REFRESH_SECRET);
    const user = db.users.find((item) => item.id === payload.userId);

    if (!user || user.id !== stored.userId) {
      return res.status(401).json({ message: 'Пользователь не найден' });
    }

    const token = signAccessToken(user);

    return res.json({
      token,
      user: toPublicUser(user),
    });
  } catch {
    db.refreshTokens = db.refreshTokens.filter((item) => item.token !== refreshToken);
    writeDb(db);
    return res.status(401).json({ message: 'Недействительный refresh token' });
  }
});

app.post('/auth/logout', (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: 'refreshToken обязателен' });
  }

  const db = readDb();
  db.refreshTokens = db.refreshTokens.filter((item) => item.token !== refreshToken);
  writeDb(db);

  return res.status(204).send();
});

app.get('/tasks', authMiddleware, (req, res) => {
  const db = readDb();
  res.json(getUserTasks(db, req.user.userId).map(toPublicTask));
});

app.get('/tasks/statistics', authMiddleware, (req, res) => {
  const month = req.query.month;

  if (!month) {
    return res.status(400).json({ message: 'Параметр month обязателен (формат YYYY-MM)' });
  }

  const db = readDb();
  const statistics = buildMonthStatistics(getUserTasks(db, req.user.userId), month);

  if (!statistics) {
    return res.status(400).json({ message: 'Некорректный month, ожидается формат YYYY-MM' });
  }

  if (req.query.long) {
    return setTimeout(() => {res.json(statistics);}, 5000);
  }
  if (req.query.error && Math.random() < 0.5) {
      // этот блок сработает примерно в 50% случаев
    return setTimeout(() => {res.status(400).json({ message: 'Ошибка сервера. Попробуйте позднее' });}, 2000);
  }
  return res.json(statistics);
});

app.get('/tasks/:id', authMiddleware, (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: 'Некорректный id' });
  }

  const db = readDb();
  const task = findUserTask(db, id, req.user.userId);

  if (!task) {
    return res.status(404).json({ message: 'Задача не найдена' });
  }

  return res.json(toPublicTask(task));
});

app.post('/tasks', authMiddleware, (req, res) => {
  const errors = validateTaskBody(req.body);

  if (errors.length) {
    return res.status(400).json({ message: errors.join(', ') });
  }

  const db = readDb();
  const completed = req.body.completed ?? false;
  const task = {
    id: db.nextTaskId,
    userId: req.user.userId,
    title: req.body.title.trim(),
    completed,
    description: req.body.description ?? '',
    createdAt: new Date().toISOString(),
    deadline: req.body.deadline ?? null,
    priority: req.body.priority ?? null,
    completedAt: completed ? new Date().toISOString() : null,
  };

  db.tasks.push(task);
  db.nextTaskId += 1;
  writeDb(db);

  return res.status(201).json(toPublicTask(task));
});

app.put('/tasks/:id', authMiddleware, (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: 'Некорректный id' });
  }

  const errors = validateTaskBody(req.body, true);

  if (errors.length) {
    return res.status(400).json({ message: errors.join(', ') });
  }

  const db = readDb();
  const task = findUserTask(db, id, req.user.userId);

  if (!task) {
    return res.status(404).json({ message: 'Задача не найдена' });
  }

  if (req.body.title !== undefined) task.title = req.body.title.trim();
  if (req.body.description !== undefined) task.description = req.body.description;
  if (req.body.deadline !== undefined) task.deadline = req.body.deadline;
  if (req.body.priority !== undefined) task.priority = req.body.priority;

  if (req.body.completed !== undefined) {
    if (req.body.completed === true && !task.completed) {
      task.completed = true;
      task.completedAt = new Date().toISOString();
    } else if (req.body.completed === false) {
      task.completed = false;
      task.completedAt = null;
    }
  }

  writeDb(db);

  return res.json(toPublicTask(task));
});

app.delete('/tasks/:id', authMiddleware, (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: 'Некорректный id' });
  }

  const db = readDb();
  const index = db.tasks.findIndex(
    (task) => task.id === id && task.userId === req.user.userId,
  );

  if (index === -1) {
    return res.status(404).json({ message: 'Задача не найдена' });
  }

  const [removed] = db.tasks.splice(index, 1);
  writeDb(db);

  return res.json(toPublicTask(removed));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});

migrateDb();
ensureDemoUser();

app.listen(PORT, () => {
  console.log(`Taskologia API: http://localhost:${PORT}`);
  console.log('Demo user: admin@test.com / password');
});
