import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: Number(process.env.PORT || 8080),
  webhookSecret: process.env.WEBHOOK_SECRET || 'changeme',
  sheetsId: process.env.GOOGLE_SHEETS_ID || '',
  gcpCredsPath: process.env.GOOGLE_APPLICATION_CREDENTIALS || './gsa-key.json',
  sheetMode: process.env.SHEET_MODE || 'monthly',
  monthTabFormat: process.env.MONTH_TAB_FORMAT || 'yyyy-MM',
  summarySheetName: process.env.SHEET_SUMMARY_NAME || 'MonthlySummary',
  categoriesSheetName: process.env.CATEGORIES_SHEET || 'Categories',
  tz: process.env.TZ || 'Europe/Rome',
  defaultMethod: process.env.DEFAULT_METHOD || 'Siri'
};

if (!config.sheetsId) {
  console.warn('[WARN] GOOGLE_SHEETS_ID is empty. Set it in .env');
}
