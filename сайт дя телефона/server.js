 
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Ссылки на твои Google Apps Script (указываются в настройках Render -> Environment)
const CITIZENS_SHEET_URL = process.env.CITIZENS_SHEET_URL || '';
const CHAT_CALLS_SHEET_URL = process.env.CHAT_CALLS_SHEET_URL || '';

app.use(cors());
app.use(express.json());

// Главная страница сервера
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Сервер</title>
      <style>
        body {
          margin: 0;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0f172a;
          color: #22c55e;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .box {
          padding: 28px 40px;
          border-radius: 16px;
          background: #1e293b;
          border: 1px solid #334155;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        }
        h1 { margin: 0; font-size: 26px; }
      </style>
    </head>
    <body>
      <div class="box">
        <h1>Сервер активирован</h1>
      </div>
    </body>
    </html>
  `);
});

// --- ПАСПОРТА (твоя 1-я таблица с Citizens) ---
app.get('/api/citizens', async (req, res) => {
  try {
    if (!CITIZENS_SHEET_URL) return res.status(500).json({ ok: false, error: 'Не указан CITIZENS_SHEET_URL' });
    const response = await fetch(CITIZENS_SHEET_URL);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Проверка логина по ID паспорта и паролю
app.post('/api/passport/login', async (req, res) => {
  try {
    if (!CITIZENS_SHEET_URL) return res.status(500).json({ ok: false, error: 'Не указан CITIZENS_SHEET_URL' });
    const { id, password } = req.body;
    const response = await fetch(CITIZENS_SHEET_URL);
    const data = await response.json();
    const list = data.citizens || [];

    const citizen = list.find(
      p => String(p.id || p.passportNumber) === String(id) &&
           String(p.password || '') === String(password || '')
    );

    if (!citizen) {
      return res.status(401).json({ ok: false, error: 'Неверный ID или пароль' });
    }
    res.json({ ok: true, citizen });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- ЧАТ (2-я таблица, лист Messages) ---
app.get('/api/messages', async (req, res) => {
  try {
    if (!CHAT_CALLS_SHEET_URL) return res.status(500).json({ ok: false, error: 'Не указан CHAT_CALLS_SHEET_URL' });
    const response = await fetch(`${CHAT_CALLS_SHEET_URL}?type=messages`);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});
 <!DOCTYPE html>
app.post('/api/messages', async (req, res) => {
  try {
    if (!CHAT_CALLS_SHEET_URL) return res.status(500).json({ ok: false, error: 'Не указан CHAT_CALLS_SHEET_URL' });
    const response = await fetch(CHAT_CALLS_SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'messages', item: req.body })
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- ЗВОНКИ (2-я таблица, лист Calls) ---
app.get('/api/calls', async (req, res) => {
  try {
    if (!CHAT_CALLS_SHEET_URL) return res.status(500).json({ ok: false, error: 'Не указан CHAT_CALLS_SHEET_URL' });
    const response = await fetch(`${CHAT_CALLS_SHEET_URL}?type=calls`);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/calls', async (req, res) => {
  try {
    if (!CHAT_CALLS_SHEET_URL) return res.status(500).json({ ok: false, error: 'Не указан CHAT_CALLS_SHEET_URL' });
    const response = await fetch(CHAT_CALLS_SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'calls', item: req.body })
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});