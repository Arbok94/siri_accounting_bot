import { FinanceRecord } from './types.js';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isNonEmptyString(x: unknown): x is string {
  return typeof x === 'string' && x.trim().length > 0;
}

export function validateFinanceRecord(payload: any):
  { ok: true; data: FinanceRecord } | { ok: false; message: string } {
  if (typeof payload !== 'object' || payload === null) {
    return { ok: false, message: 'Body must be a JSON object' };
  }
  const { Date, Type, Category, Description, Amount, Method } = payload;

  if (!isNonEmptyString(Date) || !DATE_RE.test(Date)) {
    return { ok: false, message: 'Invalid or missing "Date" (expected YYYY-MM-DD)' };
  }
  if (Type !== 'spesa' && Type !== 'entrata') {
    return { ok: false, message: 'Invalid or missing "Type" (expected "spesa" | "entrata")' };
  }
  if (!isNonEmptyString(Category)) {
    return { ok: false, message: 'Invalid or missing "Category"' };
  }
  if (!isNonEmptyString(Description)) {
    return { ok: false, message: 'Invalid or missing "Description"' };
  }

  const num = Number(Amount);
  if (!Number.isFinite(num) || num <= 0) {
    return { ok: false, message: 'Invalid or missing "Amount" (must be number > 0)' };
  }
  if (!isNonEmptyString(Method)) {
    return { ok: false, message: 'Invalid or missing "Method"' };
  }

  const data: FinanceRecord = { Date, Type, Category, Description, Amount: num, Method };
  return { ok: true, data };
}
