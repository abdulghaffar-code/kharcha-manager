// ============================================
// Kharcha Manager - Utility Helpers
// ============================================

export const formatCurrency = (amount: number): string => {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `PKR ${lakhs.toFixed(lakhs % 1 === 0 ? 0 : 1)}L`;
  }
  return `PKR ${amount.toLocaleString('en-PK')}`;
};

export const formatCurrencyFull = (amount: number): string => {
  return `PKR ${amount.toLocaleString('en-PK')}`;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
  });
};

export const formatDateFull = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const getTodayString = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

export const getProgressPercentage = (spent: number, salary: number): number => {
  if (salary <= 0) return 0;
  return Math.min((spent / salary) * 100, 100);
};

export const getOrdinalSuffix = (day: number): string => {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
};
