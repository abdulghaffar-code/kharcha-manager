// ============================================
// Kharcha Manager - Zustand Store
// Full state management with AsyncStorage persistence
// ============================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, Loan, MonthData, ThemeMode } from '../types';

const STORAGE_KEY = '@kharcha_manager_data';
const THEME_KEY = '@kharcha_manager_theme';

// Generate a unique ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

// Get month key
const getMonthKey = (year: number, month: number): string => `${year}-${month}`;

interface AppState {
  // Data
  monthsData: Record<string, MonthData>; // key: "YYYY-M"
  
  // Navigation state
  selectedYear: number;
  selectedMonth: number; // 1-12
  
  // Theme
  themeMode: ThemeMode;
  
  // Loading
  isLoading: boolean;
  
  // Computed getters
  getCurrentMonthData: () => MonthData;
  getMonthData: (year: number, month: number) => MonthData;
  getTotalExpenses: (year: number, month: number) => number;
  getRemainingBalance: (year: number, month: number) => number;
  getTotalLoansGiven: (year: number, month: number) => number;
  getTotalLoansReturned: (year: number, month: number) => number;
  getExpensesByCategory: (year: number, month: number) => Record<string, number>;
  getAvailableYears: () => number[];
  getDailyExpenses: (year: number, month: number, day: number) => Expense[];
  getDaysWithExpenses: (year: number, month: number) => number[];
  getYearlyTotal: (year: number) => number;
  
  // Actions
  initialize: () => Promise<void>;
  setSelectedYear: (year: number) => void;
  setSelectedMonth: (month: number) => void;
  setSalary: (year: number, month: number, salary: number) => void;
  addExpense: (year: number, month: number, expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (year: number, month: number, expenseId: string) => void;
  addLoan: (year: number, month: number, loan: Omit<Loan, 'id' | 'createdAt' | 'isReturned'>) => void;
  markLoanReturned: (year: number, month: number, loanId: string) => void;
  deleteLoan: (year: number, month: number, loanId: string) => void;
  toggleTheme: () => void;
  addNewYear: (year: number) => void;
  addNewMonth: (year: number, month: number) => void;
}

const ensureMonthData = (state: AppState, year: number, month: number): MonthData => {
  const key = getMonthKey(year, month);
  if (state.monthsData[key]) {
    return state.monthsData[key];
  }
  return {
    year,
    month,
    salary: 0,
    expenses: [],
    loans: [],
  };
};

const saveData = async (monthsData: Record<string, MonthData>) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(monthsData));
  } catch (e) {
    console.error('Error saving data:', e);
  }
};

const saveTheme = async (themeMode: ThemeMode) => {
  try {
    await AsyncStorage.setItem(THEME_KEY, themeMode);
  } catch (e) {
    console.error('Error saving theme:', e);
  }
};

export const useStore = create<AppState>((set, get) => ({
  monthsData: {},
  selectedYear: new Date().getFullYear(),
  selectedMonth: new Date().getMonth() + 1,
  themeMode: 'light',
  isLoading: true,

  // ─── Computed Getters ────────────────────────────────

  getCurrentMonthData: () => {
    const { selectedYear, selectedMonth } = get();
    return ensureMonthData(get(), selectedYear, selectedMonth);
  },

  getMonthData: (year: number, month: number) => {
    return ensureMonthData(get(), year, month);
  },

  getTotalExpenses: (year: number, month: number) => {
    const data = ensureMonthData(get(), year, month);
    return data.expenses.reduce((sum, e) => sum + e.amount, 0);
  },

  getRemainingBalance: (year: number, month: number) => {
    const data = ensureMonthData(get(), year, month);
    const totalExpenses = data.expenses.reduce((sum, e) => sum + e.amount, 0);
    return data.salary - totalExpenses;
  },

  getTotalLoansGiven: (year: number, month: number) => {
    const data = ensureMonthData(get(), year, month);
    return data.loans
      .filter((l) => !l.isReturned)
      .reduce((sum, l) => sum + l.amount, 0);
  },

  getTotalLoansReturned: (year: number, month: number) => {
    const data = ensureMonthData(get(), year, month);
    return data.loans
      .filter((l) => l.isReturned)
      .reduce((sum, l) => sum + l.amount, 0);
  },

  getExpensesByCategory: (year: number, month: number) => {
    const data = ensureMonthData(get(), year, month);
    const result: Record<string, number> = {};
    data.expenses.forEach((e) => {
      result[e.category] = (result[e.category] || 0) + e.amount;
    });
    return result;
  },

  getAvailableYears: () => {
    const { monthsData } = get();
    const years = new Set<number>();
    // Always include default years
    [2026, 2027, 2028].forEach((y) => years.add(y));
    Object.values(monthsData).forEach((md) => years.add(md.year));
    years.add(new Date().getFullYear());
    return Array.from(years).sort((a, b) => a - b);
  },

  getDailyExpenses: (year: number, month: number, day: number) => {
    const data = ensureMonthData(get(), year, month);
    const dayStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return data.expenses.filter((e) => e.date === dayStr);
  },

  getDaysWithExpenses: (year: number, month: number) => {
    const data = ensureMonthData(get(), year, month);
    const days = new Set<number>();
    data.expenses.forEach((e) => {
      const day = parseInt(e.date.split('-')[2], 10);
      days.add(day);
    });
    return Array.from(days).sort((a, b) => a - b);
  },

  getYearlyTotal: (year: number) => {
    const { monthsData } = get();
    let total = 0;
    for (let m = 1; m <= 12; m++) {
      const key = getMonthKey(year, m);
      if (monthsData[key]) {
        total += monthsData[key].expenses.reduce((sum, e) => sum + e.amount, 0);
      }
    }
    return total;
  },

  // ─── Actions ─────────────────────────────────────────

  initialize: async () => {
    try {
      const [dataStr, themeStr] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(THEME_KEY),
      ]);

      const monthsData = dataStr ? JSON.parse(dataStr) : {};
      const themeMode = (themeStr as ThemeMode) || 'light';

      // Ensure current month exists
      const now = new Date();
      const currentKey = getMonthKey(now.getFullYear(), now.getMonth() + 1);
      if (!monthsData[currentKey]) {
        monthsData[currentKey] = {
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          salary: 0,
          expenses: [],
          loans: [],
        };
      }

      // Pre-create default years (2026, 2027, 2028) with January entry
      const defaultYears = [2026, 2027, 2028];
      defaultYears.forEach((yr) => {
        const janKey = getMonthKey(yr, 1);
        if (!monthsData[janKey]) {
          monthsData[janKey] = {
            year: yr,
            month: 1,
            salary: 0,
            expenses: [],
            loans: [],
          };
        }
      });

      set({ monthsData, themeMode, isLoading: false });
    } catch (e) {
      console.error('Error loading data:', e);
      set({ isLoading: false });
    }
  },

  setSelectedYear: (year: number) => set({ selectedYear: year }),
  setSelectedMonth: (month: number) => set({ selectedMonth: month }),

  setSalary: (year: number, month: number, salary: number) => {
    const key = getMonthKey(year, month);
    set((state) => {
      const monthData = ensureMonthData(state, year, month);
      const newData = {
        ...state.monthsData,
        [key]: { ...monthData, salary },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },

  addExpense: (year, month, expense) => {
    const key = getMonthKey(year, month);
    const newExpense: Expense = {
      ...expense,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    set((state) => {
      const monthData = ensureMonthData(state, year, month);
      const newData = {
        ...state.monthsData,
        [key]: {
          ...monthData,
          expenses: [newExpense, ...monthData.expenses],
        },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },

  deleteExpense: (year, month, expenseId) => {
    const key = getMonthKey(year, month);
    set((state) => {
      const monthData = ensureMonthData(state, year, month);
      const newData = {
        ...state.monthsData,
        [key]: {
          ...monthData,
          expenses: monthData.expenses.filter((e) => e.id !== expenseId),
        },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },

  addLoan: (year, month, loan) => {
    const key = getMonthKey(year, month);
    const newLoan: Loan = {
      ...loan,
      id: generateId(),
      isReturned: false,
      createdAt: new Date().toISOString(),
    };
    set((state) => {
      const monthData = ensureMonthData(state, year, month);
      const newData = {
        ...state.monthsData,
        [key]: {
          ...monthData,
          loans: [newLoan, ...monthData.loans],
        },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },

  markLoanReturned: (year, month, loanId) => {
    const key = getMonthKey(year, month);
    set((state) => {
      const monthData = ensureMonthData(state, year, month);
      const newData = {
        ...state.monthsData,
        [key]: {
          ...monthData,
          loans: monthData.loans.map((l) =>
            l.id === loanId
              ? { ...l, isReturned: true, returnedDate: new Date().toISOString() }
              : l
          ),
        },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },

  deleteLoan: (year, month, loanId) => {
    const key = getMonthKey(year, month);
    set((state) => {
      const monthData = ensureMonthData(state, year, month);
      const newData = {
        ...state.monthsData,
        [key]: {
          ...monthData,
          loans: monthData.loans.filter((l) => l.id !== loanId),
        },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },

  toggleTheme: () => {
    set((state) => {
      const newMode: ThemeMode = state.themeMode === 'light' ? 'dark' : 'light';
      saveTheme(newMode);
      return { themeMode: newMode };
    });
  },

  addNewYear: (year: number) => {
    set((state) => {
      const key = getMonthKey(year, 1);
      if (state.monthsData[key]) return state;
      const newData = {
        ...state.monthsData,
        [key]: { year, month: 1, salary: 0, expenses: [], loans: [] },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },

  addNewMonth: (year: number, month: number) => {
    const key = getMonthKey(year, month);
    set((state) => {
      if (state.monthsData[key]) return state;
      const newData = {
        ...state.monthsData,
        [key]: { year, month, salary: 0, expenses: [], loans: [] },
      };
      saveData(newData);
      return { monthsData: newData };
    });
  },
}));
