import React, { useMemo, useState } from 'react';
import {
  Wallet,
  PlusCircle,
  MinusCircle,
  Edit3,
  Trash2,
  Eye,
  X,
  Calendar,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EXPENSE_CATEGORIES, Transaction } from '../../types';
import { formatMoney } from '../../utils/currency';
import { computeMoneySummary } from '../../utils/calculations';
import { formatFullDate, formatShortDate, getTodayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';

const INCOME_SOURCES = ['Salary', 'Freelance', 'Family', 'Gift', 'Bonus', 'Other'];

export const MoneySection: React.FC = () => {
  const { data, saveTransaction, deleteTransaction, showToast } = useApp();
  const today = getTodayISO();
  const currency = data.settings.currency;

  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [categoryOrSource, setCategoryOrSource] = useState<string>('Food');
  const [date, setDate] = useState<string>(today);
  const [description, setDescription] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

  const [filterDate, setFilterDate] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);

  const summary = useMemo(
    () => computeMoneySummary(data.transactions, today),
    [data.transactions, today]
  );

  const switchType = (nextType: 'income' | 'expense') => {
    setTxType(nextType);
    if (!editingId) {
      setCategoryOrSource(nextType === 'expense' ? 'Food' : '');
    }
    setError('');
  };

  const resetForm = () => {
    setEditingId(null);
    setAmount('');
    setCategoryOrSource(txType === 'expense' ? 'Food' : '');
    setDate(today);
    setDescription('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    if (!categoryOrSource.trim()) {
      setError(
        txType === 'income'
          ? 'Please enter the source of income.'
          : 'Please select an expense category.'
      );
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }

    saveTransaction(
      {
        type: txType,
        amount: numericAmount,
        categoryOrSource: categoryOrSource.trim(),
        date,
        description: description.trim(),
      },
      editingId || undefined
    );

    showToast(
      editingId
        ? 'Transaction updated.'
        : txType === 'income'
        ? 'Income recorded.'
        : 'Expense recorded.'
    );
    resetForm();
  };

  const handleEdit = (tx: Transaction) => {
    setEditingId(tx.id);
    setTxType(tx.type);
    setAmount(String(tx.amount));
    setCategoryOrSource(tx.categoryOrSource);
    setDate(tx.date);
    setDescription(tx.description);
    setSelectedTx(null);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...data.transactions]
      .filter((tx) => {
        if (filterDate && tx.date !== filterDate) return false;
        if (filterType !== 'all' && tx.type !== filterType) return false;
        if (!q) return true;
        return (
          tx.categoryOrSource.toLowerCase().includes(q) ||
          tx.description.toLowerCase().includes(q) ||
          tx.date.includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.transactions, filterDate, filterType, searchQuery]);

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
          Money Tracker
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Track your income and expenses. Remaining balance is calculated automatically.
        </p>
      </div>

      {/* Money Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="surface-card p-5">
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Total Income Today
          </p>
          <p className="text-2xl font-semibold" style={{ color: '#4d8b65' }}>
            {formatMoney(summary.dayIncome, currency)}
          </p>
        </div>

        <div className="surface-card p-5">
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Total Expenses Today
          </p>
          <p className="text-2xl font-semibold" style={{ color: 'var(--accent-pink-strong)' }}>
            {formatMoney(summary.dayExpenses, currency)}
          </p>
        </div>

        <div className="surface-card p-5">
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Remaining Balance Today
          </p>
          <p
            className="text-2xl font-semibold"
            style={{
              color: summary.dayBalance >= 0 ? 'var(--text-primary)' : 'var(--accent-pink-strong)',
            }}
          >
            {formatMoney(summary.dayBalance, currency)}
          </p>
        </div>

        <div className="surface-card p-5">
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Total Income This Month
          </p>
          <p className="text-2xl font-semibold" style={{ color: '#4d8b65' }}>
            {formatMoney(summary.monthIncome, currency)}
          </p>
        </div>

        <div className="surface-card p-5">
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Total Expenses This Month
          </p>
          <p className="text-2xl font-semibold" style={{ color: 'var(--accent-pink-strong)' }}>
            {formatMoney(summary.monthExpenses, currency)}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Balance: {formatMoney(summary.monthBalance, currency)}
          </p>
        </div>
      </section>

      {/* Add / Edit Transaction Form */}
      <form onSubmit={handleSubmit} className="surface-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-semibold">
            {editingId ? 'Edit Transaction' : 'Record a Transaction'}
          </h2>

          <div
            className="inline-flex p-1 rounded-xl"
            style={{
              backgroundColor: 'var(--bg-surface-soft)',
              border: '1px solid var(--border-soft)',
            }}
          >
            <button
              type="button"
              onClick={() => switchType('income')}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: txType === 'income' ? 'var(--bg-sage-soft)' : 'transparent',
                color: txType === 'income' ? '#4d8b65' : 'var(--text-secondary)',
              }}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Income</span>
            </button>
            <button
              type="button"
              onClick={() => switchType('expense')}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: txType === 'expense' ? 'var(--bg-pink-soft)' : 'transparent',
                color: txType === 'expense' ? 'var(--accent-pink-strong)' : 'var(--text-secondary)',
              }}
            >
              <MinusCircle className="w-4 h-4" />
              <span>Expense</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="tx-amount">
              {txType === 'income' ? 'Amount Received' : 'Amount Spent'}
            </label>
            <input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="0.00"
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="tx-cat">
              {txType === 'income' ? 'Source of Income' : 'Expense Category'}
            </label>
            {txType === 'expense' ? (
              <select
                id="tx-cat"
                value={categoryOrSource}
                onChange={(e) => setCategoryOrSource(e.target.value)}
                className="input-field"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            ) : (
              <>
                <input
                  id="tx-cat"
                  list="income-sources"
                  type="text"
                  value={categoryOrSource}
                  onChange={(e) => {
                    setCategoryOrSource(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g., Salary, Freelance, Gift"
                  className="input-field"
                  required
                />
                <datalist id="income-sources">
                  {INCOME_SOURCES.map((src) => (
                    <option key={src} value={src} />
                  ))}
                </datalist>
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="tx-date">
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="tx-desc">
              Description
            </label>
            <input
              id="tx-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note"
              className="input-field"
            />
          </div>
        </div>

        {error && (
          <p className="text-sm" style={{ color: 'var(--accent-pink-strong)' }}>
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {editingId && (
            <button type="button" onClick={resetForm} className="btn-secondary">
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          )}
          <button type="submit" className="btn-primary">
            {editingId
              ? 'Update Transaction'
              : txType === 'income'
              ? 'Add Income'
              : 'Add Expense'}
          </button>
        </div>
      </form>

      {/* Transaction History */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-semibold">
            Transaction History ({filteredTransactions.length})
          </h2>

          <div className="flex flex-col sm:flex-row flex-wrap sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative w-full sm:w-56">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search category or note..."
                className="input-field !pl-9 !py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
                className="input-field !w-auto !py-2 text-sm flex-1 sm:flex-none"
                aria-label="Filter by transaction type"
              >
                <option value="all">All Types</option>
                <option value="income">Income Only</option>
                <option value="expense">Expenses Only</option>
              </select>

              <div className="relative flex-1 sm:flex-none">
                <Calendar
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="input-field !pl-9 !py-2 text-sm sm:!w-auto"
                  aria-label="Filter transactions by date"
                />
              </div>

              {filterDate && (
                <button
                  type="button"
                  onClick={() => setFilterDate('')}
                  className="btn-secondary !py-2 !px-3 text-xs"
                >
                  Clear Date
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title={
              data.transactions.length === 0
                ? 'No transactions recorded yet'
                : 'No transactions match your filter'
            }
            description={
              data.transactions.length === 0
                ? 'Add your first income or expense above.'
                : 'Try adjusting the date or search filter.'
            }
          />
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="divide-y" style={{ borderColor: 'var(--border-soft)' }}>
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderColor: 'var(--border-soft)' }}
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor:
                          tx.type === 'income' ? 'var(--bg-sage-soft)' : 'var(--bg-pink-soft)',
                      }}
                    >
                      {tx.type === 'income' ? (
                        <PlusCircle className="w-4.5 h-4.5" style={{ color: '#4d8b65' }} />
                      ) : (
                        <MinusCircle
                          className="w-4.5 h-4.5"
                          style={{ color: 'var(--accent-pink-strong)' }}
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-sm">{tx.categoryOrSource}</span>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {formatShortDate(tx.date)}
                        </span>
                      </div>
                      {tx.description && (
                        <p
                          className="text-xs truncate mt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {tx.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span
                      className="text-base font-semibold"
                      style={{
                        color: tx.type === 'income' ? '#4d8b65' : 'var(--accent-pink-strong)',
                      }}
                    >
                      {tx.type === 'income' ? '+' : '−'}
                      {formatMoney(tx.amount, currency)}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        className="p-2 rounded-lg cursor-pointer hover:opacity-75"
                        style={{ color: 'var(--text-secondary)' }}
                        title="View details"
                        aria-label="View transaction details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(tx)}
                        className="p-2 rounded-lg cursor-pointer hover:opacity-75"
                        style={{ color: 'var(--text-secondary)' }}
                        title="Edit transaction"
                        aria-label="Edit transaction"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(tx)}
                        className="p-2 rounded-lg cursor-pointer hover:opacity-75"
                        style={{ color: 'var(--accent-pink-strong)' }}
                        title="Delete transaction"
                        aria-label="Delete transaction"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(22, 16, 24, 0.5)', backdropFilter: 'blur(4px)' }}
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card w-full max-w-md p-6 space-y-4 animate-gentle">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-2xl font-semibold">Transaction Details</h3>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="surface-soft p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>Type</span>
                <span className="font-medium capitalize">{selectedTx.type}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>Amount</span>
                <span
                  className="font-semibold"
                  style={{
                    color:
                      selectedTx.type === 'income' ? '#4d8b65' : 'var(--accent-pink-strong)',
                  }}
                >
                  {formatMoney(selectedTx.amount, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>
                  {selectedTx.type === 'income' ? 'Source' : 'Category'}
                </span>
                <span className="font-medium">{selectedTx.categoryOrSource}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>Date</span>
                <span>{formatFullDate(selectedTx.date)}</span>
              </div>
              <div className="pt-2 border-t" style={{ borderColor: 'var(--border-soft)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  Description
                </p>
                <p>{selectedTx.description || 'No description added.'}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleEdit(selectedTx)}
                className="btn-secondary"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="btn-primary"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? Your balance will update automatically."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTransaction(deleteTarget.id);
            if (editingId === deleteTarget.id) resetForm();
            showToast('Transaction deleted.', 'info');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
