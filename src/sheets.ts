import { google } from 'googleapis';
import { config } from './config.js';
import { NormalizedRecord } from './types.js';

const sheets = google.sheets('v4');

async function getAuth() {
  return await google.auth.getClient({
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });
}

export async function ensureSheetExists(title: string, headers: string[]): Promise<void> {
  const auth = await getAuth();
  const spreadsheetId = config.sheetsId;

  const meta = await sheets.spreadsheets.get({ auth, spreadsheetId });
  const existing = meta.data.sheets?.find(s => s.properties?.title === title);
  if (existing) return;

  await sheets.spreadsheets.batchUpdate({
    auth,
    spreadsheetId,
    requestBody: { requests: [ { addSheet: { properties: { title } } } ] }
  });

  await sheets.spreadsheets.values.update({
    auth,
    spreadsheetId,
    range: `${title}!A1:${String.fromCharCode(64 + headers.length)}1`,
    valueInputOption: 'RAW',
    requestBody: { values: [headers] }
  });
}

export async function appendRowToMonth(record: NormalizedRecord): Promise<void> {
  const auth = await getAuth();
  const spreadsheetId = config.sheetsId;
  const sheetTitle = record.Month;

  const row = [
    record.Date, record.Type, record.Category, record.Description, record.Amount, record.Method
  ];

  await sheets.spreadsheets.values.append({
    auth, spreadsheetId,
    range: `${sheetTitle}!A:A`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] }
  });
}

async function computeMonthlyTotals(monthTitle: string): Promise<{ expenses: number; incomes: number; net: number }> {
  const auth = await getAuth();
  const spreadsheetId = config.sheetsId;

  const res = await sheets.spreadsheets.values.get({
    auth, spreadsheetId, range: `${monthTitle}!A2:F99999`
  });

  const rows = res.data.values || [];
  let expenses = 0, incomes = 0;

  for (const r of rows) {
    const type = (r[1] || '').toString().trim();
    const amountRaw = Number(r[4] || 0);
    const amount = Number.isFinite(amountRaw) ? amountRaw : 0;
    if (type === 'spesa') expenses += amount;
    else if (type === 'entrata') incomes += amount;
  }
  return { expenses, incomes, net: incomes - expenses };
}

export async function upsertMonthlySummary(monthTitle: string): Promise<void> {
  const auth = await getAuth();
  const spreadsheetId = config.sheetsId;
  const summary = config.summarySheetName;

  await ensureSheetExists(summary, ['Month','Expenses','Incomes','Net']);
  const { expenses, incomes, net } = await computeMonthlyTotals(monthTitle);

  const res = await sheets.spreadsheets.values.get({
    auth, spreadsheetId, range: `${summary}!A2:D99999`
  });

  const rows = res.data.values || [];
  let rowIndex = -1;
  for (let i=0;i<rows.length;i++) {
    if ((rows[i][0] || '').toString().trim() === monthTitle) { rowIndex = i; break; }
  }

  if (rowIndex >= 0) {
    const targetRow = 2 + rowIndex;
    await sheets.spreadsheets.values.update({
      auth, spreadsheetId, range: `${summary}!A${targetRow}:D${targetRow}`,
      valueInputOption: 'RAW',
      requestBody: { values: [[monthTitle, expenses, incomes, net]] }
    });
  } else {
    await sheets.spreadsheets.values.append({
      auth, spreadsheetId, range: `${summary}!A:A`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [[monthTitle, expenses, incomes, net]] }
    });
  }
}

export async function addCategoryIfNew(category: string, dateISO: string): Promise<void> {
  const auth = await getAuth();
  const spreadsheetId = config.sheetsId;
  const catSheet = config.categoriesSheetName;

  await ensureSheetExists(catSheet, ['Category','FirstSeen']);

  const res = await sheets.spreadsheets.values.get({
    auth, spreadsheetId, range: `${catSheet}!A2:B99999`
  });
  const rows = res.data.values || [];
  const exists = rows.some(r => (r[0] || '').toString().trim().toLowerCase() === category.toLowerCase());
  if (exists) return;

  await sheets.spreadsheets.values.append({
    auth, spreadsheetId, range: `${catSheet}!A:A`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [[category, dateISO]] }
  });
}
