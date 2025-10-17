import { validateFinanceRecord } from '../src/validators';

describe('validateFinanceRecord', () => {
  const base = {
    Date: '2025-10-17',
    Type: 'spesa',
    Category: 'cibo',
    Description: 'cena',
    Amount: 10.5,
    Method: 'Satispay'
  };

  it('accepts valid payload', () => {
    const res = validateFinanceRecord(base);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.data.Amount).toBe(10.5);
  });

  it('rejects invalid date', () => {
    const res = validateFinanceRecord({ ...base, Date: '17-10-2025' });
    expect(res.ok).toBe(false);
  });

  it('rejects invalid type', () => {
    const res = validateFinanceRecord({ ...base, Type: 'uscita' });
    expect(res.ok).toBe(false);
  });

  it('rejects non-positive amount', () => {
    const res = validateFinanceRecord({ ...base, Amount: 0 });
    expect(res.ok).toBe(false);
  });

  it('rejects missing fields', () => {
    const { Description, ...rest } = base as any;
    const res = validateFinanceRecord(rest);
    expect(res.ok).toBe(false);
  });
});
