// Italian synonyms → canonical category
const CANONICAL = {
  cibo: ['cena','pranzo','colazione','ristorante','pizzeria','bar','food','takeaway','asporto'],
  spesa: ['supermercato','market','spesa alimentare','spesa casa','coop','conad','esselunga','eurospin','lidl'],
  auto: ['macchina','automobile','carrozzeria','meccanico','tagliando','assicurazione auto','bollo auto','parcheggio','autostrada'],
  carburante: ['benzina','diesel','gasolio','gpl','metano','rifornimento','carburante'],
  bollette: ['utenze','luce','gas','acqua','energia','elettricità'],
  affitto: ['canone','affitto casa','pigione'],
  palestra: ['abbonamento palestra','gym'],
  sport: ['attrezzatura sport','partita','basket','calcetto','tennis'],
  salute: ['farmacia','medico','visita','dentista','analisi','psicologo'],
  viaggi: ['volo','treno','hotel','ostello','airbnb','vacanza','noleggio auto'],
  trasporti: ['bus','metro','taxi','uber','mezzi'],
  telefono: ['mobile','cellulare','ricarica','sim'],
  internet: ['fibra','adsl','modem'],
  stipendio: ['salario','paga','paycheck'],
  bonus: ['premio','gratifica','bonus'],
  rimborso: ['rimborso','refund','restituzione'],
  casa: ['arredo','mobili','ikea','cose per la casa'],
  elettronica: ['pc','computer','laptop','smartphone','televisore','tv','console'],
  abbigliamento: ['vestiti','scarpe','zara','h&m','nike','uniqlo'],
  tasse: ['imposte','tasse','f24','cud'],
  istruzione: ['corso','libri','formazione','università','master','udemy','coursera'],
  regali: ['regalo','compleanno','natale','festa'],
  bar: ['caffè','aperitivo','spritz'],
  altro: ['altro','varie','diverse','misc']
} as const;

const CANONICAL_KEYS = Object.keys(CANONICAL);

export function normalizeCategory(raw: string): string {
  const text = (raw || '').toString().trim().toLowerCase();

  if (CANONICAL_KEYS.includes(text)) return text;

  for (const [canonical, synonyms] of Object.entries(CANONICAL)) {
    if (synonyms.map(s => s.toLowerCase()).includes(text)) return canonical;
  }

  if (/\b(benzina|diesel|gpl|metano|carburante|rifornimento)\b/.test(text)) return 'carburante';
  if (/\b(ristorante|pizzeria|cena|pranzo|colazione|bar|asporto|takeaway)\b/.test(text)) return 'cibo';
  if (/\b(supermercato|spesa|coop|esselunga|conad|eurospin|lidl)\b/.test(text)) return 'spesa';
  if (/\b(assicurazione|tagliando|meccanico|parcheggio|autostrada|bollo)\b/.test(text)) return 'auto';
  if (/\b(volo|treno|hotel|vacanza|airbnb|noleggio)\b/.test(text)) return 'viaggi';

  return text; // dynamic category
}

export const canonicalCategories = [
  'cibo','spesa','auto','carburante','bollette','affitto','palestra','sport','salute',
  'viaggi','trasporti','telefono','internet','stipendio','bonus','rimborso','casa',
  'elettronica','abbigliamento','tasse','istruzione','regali','bar','altro'
];
