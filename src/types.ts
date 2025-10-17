export interface FinanceRecord {
  Date: string;        // YYYY-MM-DD
  Type: 'spesa' | 'entrata';
  Category: string;
  Description: string;
  Amount: number;      // > 0
  Method: string;
}
export interface NormalizedRecord extends FinanceRecord {
  Month: string;       // YYYY-MM derived from Date
}
