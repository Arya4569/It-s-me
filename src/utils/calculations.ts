import { Transaction } from '../types';
import { getMonthPrefix } from './date';

export interface MoneySummary {
  dayIncome: number;
  dayExpenses: number;
  dayBalance: number;
  dayIncomeCount: number;
  dayExpenseCount: number;
  monthIncome: number;
  monthExpenses: number;
  monthBalance: number;
}

export function computeMoneySummary(
  transactions: Transaction[],
  targetDate: string
): MoneySummary {
  const monthPrefix = getMonthPrefix(targetDate);

  let dayIncome = 0;
  let dayExpenses = 0;
  let dayIncomeCount = 0;
  let dayExpenseCount = 0;
  let monthIncome = 0;
  let monthExpenses = 0;

  for (const tx of transactions) {
    if (tx.date === targetDate) {
      if (tx.type === 'income') {
        dayIncome += tx.amount;
        dayIncomeCount += 1;
      } else {
        dayExpenses += tx.amount;
        dayExpenseCount += 1;
      }
    }
    if (getMonthPrefix(tx.date) === monthPrefix) {
      if (tx.type === 'income') {
        monthIncome += tx.amount;
      } else {
        monthExpenses += tx.amount;
      }
    }
  }

  return {
    dayIncome,
    dayExpenses,
    dayBalance: dayIncome - dayExpenses,
    dayIncomeCount,
    dayExpenseCount,
    monthIncome,
    monthExpenses,
    monthBalance: monthIncome - monthExpenses,
  };
}
