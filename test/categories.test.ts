import { normalizeCategory } from '../src/categories';

describe('normalizeCategory', () => {
  it('maps synonyms to canonical', () => {
    expect(normalizeCategory('benzina')).toBe('carburante');
    expect(normalizeCategory('pranzo')).toBe('cibo');
    expect(normalizeCategory('supermercato')).toBe('spesa');
    expect(normalizeCategory('tagliando')).toBe('auto');
    expect(normalizeCategory('volo')).toBe('viaggi');
  });
  it('returns raw normalized for unknown (dynamic)', () => {
    expect(normalizeCategory('museo')).toBe('museo');
    expect(normalizeCategory('Mostra d’arte')).toBe('mostra d’arte');
  });
});
