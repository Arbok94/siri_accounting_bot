import express from 'express';
import { config } from './config.js';
import { validateFinanceRecord } from './validators.js';
import { normalizeCategory } from './categories.js';
import { ensureSheetExists, appendRowToMonth, upsertMonthlySummary, addCategoryIfNew } from './sheets.js';
import { FinanceRecord, NormalizedRecord } from './types.js';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.type('text/plain').send('ok'));
app.get('/version', (_req, res) => res.json({ ok: true, version: process.env.GIT_SHA || 'dev' }));

app.post('/siri', async (req, res) => {
  try {
    const secret = req.header('x-secret');
    if (secret !== config.webhookSecret) {
      return res.status(401).json({ ok: false, message: 'Unauthorized' });
    }

    const check = validateFinanceRecord(req.body);
    if (!check.ok) return res.status(400).json({ ok: false, message: check.message });

    const record: FinanceRecord = check.data;
    const normalizedCategory = normalizeCategory(record.Category);
    const month = record.Date.slice(0, 7);
    const norm: NormalizedRecord = { ...record, Category: normalizedCategory, Month: month };

    await ensureSheetExists(month, ['Date','Type','Category','Description','Amount','Method']);
    await addCategoryIfNew(normalizedCategory, record.Date);
    await appendRowToMonth(norm);
    await upsertMonthlySummary(month);

    const msg = `Saved: ${norm.Type} • ${norm.Amount} in ${norm.Category} (${norm.Date})`;
    console.log('[INFO]', msg);
    return res.json({ ok: true, message: msg, data: norm });
  } catch (err: any) {
    console.error('[ERROR] /siri', err?.message || err);
    return res.status(500).json({ ok: false, error: 'Internal Server Error' });
  }
});

app.listen(config.port, () => {
  console.log(`[BOOT] Listening on :${config.port} (TZ=${config.tz})`);
});
