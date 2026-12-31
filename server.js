const fs = require('fs');
const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
const STORE_PATH = path.join(__dirname, 'store.json');

app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

function createDefaultStore() {
  return {
    updatedAt: Date.now(),
    settings: {
      ticker: 'Chào mừng bạn đến với LSHOP.FUN • Nhập mã LSHOP10 giảm ngay 10%!',
      freeDomain: '.tudong.click',
      maintenance: false,
      promos: { LSHOP10: 10 }
    },
    templates: [],
    list: [],
    accounts: []
  };
}

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const init = createDefaultStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(init, null, 2), 'utf8');
      return init;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      ...createDefaultStore(),
      ...parsed,
      settings: {
        ...createDefaultStore().settings,
        ...(parsed.settings || {}),
        promos:
          parsed.settings && parsed.settings.promos
            ? parsed.settings.promos
            : { LSHOP10: 10 }
      },
      templates: Array.isArray(parsed.templates) ? parsed.templates : [],
      list: Array.isArray(parsed.list) ? parsed.list : [],
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : []
    };
  } catch (err) {
    return createDefaultStore();
  }
}

function writeStore(nextStore) {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(nextStore, null, 2), 'utf8');
}

app.get('/api/store', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(readStore());
});

app.post('/api/store', (req, res) => {
  const current = readStore();
  const body = req.body && typeof req.body === 'object' ? req.body : {};

  const nextStore = {
    updatedAt: Date.now(),
    settings:
      body.settings && typeof body.settings === 'object'
        ? {
            ...current.settings,
            ...body.settings,
            promos:
              body.settings.promos && typeof body.settings.promos === 'object'
                ? body.settings.promos
                : current.settings.promos
          }
        : current.settings,
    templates: Array.isArray(body.templates) ? body.templates : current.templates,
    list: Array.isArray(body.list) ? body.list : current.list,
    accounts: Array.isArray(body.accounts) ? body.accounts : current.accounts
  };

  writeStore(nextStore);
  res.json({ ok: true, store: nextStore });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
