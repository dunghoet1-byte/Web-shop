const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const STORE_PATH = path.join(__dirname, 'store.json');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(__dirname));

function readStore() {
  try {
    if (fs.existsSync(STORE_PATH)) return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  } catch (e) {}
  return {
    settings: {
      ticker: 'Chào mừng bạn đến với LSHOP.FUN • Nhập mã LSHOP10 giảm ngay 10%!',
      freeDomain: '.tudong.click',
      maintenance: false,
      promos: { LSHOP10: 10 }
    },
    templates: [],
    list: [],
    accounts: [],
    updatedAt: 0
  };
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/api/store', (req, res) => res.json(readStore()));

app.post('/api/store', (req, res) => {
  const cur = readStore();
  const b = req.body || {};
  const next = {
    settings: b.settings ?? cur.settings,
    templates: Array.isArray(b.templates) ? b.templates : cur.templates,
    list: Array.isArray(b.list) ? b.list : cur.list,
    accounts: Array.isArray(b.accounts) ? b.accounts : cur.accounts,
    updatedAt: Date.now()
  };
  writeStore(next);
  res.json({ ok: true, store: next });
});

app.listen(PORT, () => console.log('Running on', PORT));
