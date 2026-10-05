// ============================================
// Kharcha Manager - Type Definitions
// ============================================

export type ExpenseCategory =
  | 'petrol'
  | 'home'
  | 'mom'
  | 'sister'
  | 'ai_paid'
  | 'food'
  | 'loan_given'
  | 'shopping'
  | 'transport'
  | 'bills'
  | 'entertainment'
  | 'other'
  | (string & {}); // Allows custom strings

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string; // ISO timestamp
}

export interface Loan {
  id: string;
  personName: string;
  amount: number;
  date: string;
  isReturned: boolean;
  returnedDate?: string;
  description: string;
  createdAt: string;
}

export interface MonthData {
  year: number;
  month: number; // 1-12
  salary: number;
  expenses: Expense[];
  loans: Loan[];
}

export type ThemeMode = 'light' | 'dark';

export interface CategoryInfo {
  key: ExpenseCategory;
  label: string;
  icon: string; // Ionicons name
  color: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { key: 'petrol', label: 'Petrol', icon: 'car-sport', color: '#F59E0B' },
  { key: 'home', label: 'Home', icon: 'home', color: '#3B82F6' },
  { key: 'mom', label: 'Mom', icon: 'heart', color: '#EC4899' },
  { key: 'sister', label: 'Sister', icon: 'flower', color: '#A855F7' },
  { key: 'ai_paid', label: 'AI Paid', icon: 'hardware-chip', color: '#06B6D4' },
  { key: 'food', label: 'Food & Drink', icon: 'fast-food', color: '#EF4444' },
  { key: 'loan_given', label: 'Loan Given', icon: 'cash', color: '#F97316' },
  { key: 'shopping', label: 'Shopping', icon: 'bag-handle', color: '#8B5CF6' },
  { key: 'transport', label: 'Transport', icon: 'bus', color: '#14B8A6' },
  { key: 'bills', label: 'Bills', icon: 'receipt', color: '#64748B' },
  { key: 'entertainment', label: 'Entertainment', icon: 'game-controller', color: '#E11D48' },
  { key: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle', color: '#6B7280' },
];

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
