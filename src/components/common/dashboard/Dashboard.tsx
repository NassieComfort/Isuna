
import { useMemo, useState, type FormEvent } from 'react';
import {
  Plus,
  Lock,
   Wallet,
    TrendingUp, 
    TrendingDown, 
    LayoutDashboard,
  ReceiptText, 
  ChartNoAxesCombined, 
  PiggyBank, 
  Bell, 
  ArrowUpRight, 
  X,
  Utensils, 
  Car, 
  House, 
  ShoppingBag, 
  HeartPulse, 
  MoreHorizontal,
} 
from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import TransactionsPage from './TransactionsPage';


interface Account {
  id: string;
  name: string;
  kind: string;
  openingBalanceMinor: number;
  currency: string;
}

interface SetupData {
  version: number;
  completed: boolean;
  currency: string;
  accounts: Account[];
}

interface Transaction {
  id: string;
  kind: 'income' | 'expense';
  amountMinor: number;
  accountId: string;
  category: string;
  occurredOn: string;
  note: string;
  createdAt: string;
}

interface DashboardProps {
  setup: SetupData;
  onLock: () => void;
}

const STORAGE_KEY = 'isuna.transactions.v1';

const EXPENSE_CATEGORIES = [
  'Food / Market Run',
  'Transportation',
  'Housing',
  'Utilities',
  'Health',
  'Shopping',
  'Entertainment',
  'Personal Care',
  'Education',
  'Other',
];

const INCOME_CATEGORIES = [
  'Salary',
  'Business',
  'Freelance',
  'Gifts',
  'Investment',
  'Other',
];

const CHART_COLORS = [
  '#8EB69B',
  '#5D9B83',
  '#C6A77B',
  '#7396A5',
  '#A58BC1',
  '#D28F80',
];

function getToday() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatMoney(amountMinor: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}

function readTransactions(): Transaction[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function getCategoryIcon(category: string) {
  if (category.includes('Food')) return Utensils;
  if (category.includes('Transportation')) return Car;
  if (category.includes('Housing')) return House;
  if (category.includes('Shopping')) return ShoppingBag;
  if (category.includes('Health')) return HeartPulse;
  return MoreHorizontal;
}

function getMonthLabel(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short' });
}

export default function Dashboard({ setup, onLock }: DashboardProps) {
  const account = setup.accounts[0];
  const currency = setup.currency;

  const [transactions, setTransactions] = useState<Transaction[]>(
    readTransactions
  );
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] =
  useState<Transaction | null>(null);
  const [kind, setKind] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(getToday());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [activeNav, setActiveNav] = useState('Overview');

  const categories =
    kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const totals = useMemo(() => {
    return transactions.reduce(
      (result, transaction) => {
        if (transaction.kind === 'income') {
          result.income += transaction.amountMinor;
        } else {
          result.expenses += transaction.amountMinor;
        }
        return result;
      },
      { income: 0, expenses: 0 }
    );
  }, [transactions]);

  const balance =
    account.openingBalanceMinor + totals.income - totals.expenses;

  const currentMonthTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter((transaction) => {
      const transactionDate = new Date(`${transaction.occurredOn}T00:00:00`);
      return (
        transactionDate.getMonth() === now.getMonth() &&
        transactionDate.getFullYear() === now.getFullYear()
      );
    });
  }, [transactions]);

  const monthlyTotals = useMemo(() => {
    return currentMonthTransactions.reduce(
      (result, transaction) => {
        if (transaction.kind === 'income') {
          result.income += transaction.amountMinor;
        } else {
          result.expenses += transaction.amountMinor;
        }
        return result;
      },
      { income: 0, expenses: 0 }
    );
  }, [currentMonthTransactions]);

  const monthlyChartData = useMemo(() => {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      );

      const monthTransactions = transactions.filter((transaction) => {
        const transactionDate = new Date(
          `${transaction.occurredOn}T00:00:00`
        );
        return (
          transactionDate.getMonth() === month.getMonth() &&
          transactionDate.getFullYear() === month.getFullYear()
        );
      });

      return {
        month: getMonthLabel(month),
        income:
          monthTransactions
            .filter((transaction) => transaction.kind === 'income')
            .reduce((sum, transaction) => sum + transaction.amountMinor, 0) /
          100,
        expenses:
          monthTransactions
            .filter((transaction) => transaction.kind === 'expense')
            .reduce((sum, transaction) => sum + transaction.amountMinor, 0) /
          100,
      };
    });
  }, [transactions]);

  const categoryData = useMemo(() => {
    const totalsByCategory: Record<string, number> = {};

    currentMonthTransactions
      .filter((transaction) => transaction.kind === 'expense')
      .forEach((transaction) => {
        totalsByCategory[transaction.category] =
          (totalsByCategory[transaction.category] || 0) +
          transaction.amountMinor;
      });

    return Object.entries(totalsByCategory)
      .map(([name, value], index) => ({
        name,
        value,
        color: CHART_COLORS[index % CHART_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [currentMonthTransactions]);

 function openModal(transaction?: Transaction) {
  setError('');

  if (transaction) {
    setEditingTransaction(transaction);
    setKind(transaction.kind);
    setAmount((transaction.amountMinor / 100).toFixed(2));
    setCategory(transaction.category);
    setDate(transaction.occurredOn);
    setNote(transaction.note);
  } else {
    setEditingTransaction(null);
    setKind('expense');
    setAmount('');
    setCategory('');
    setDate(getToday());
    setNote('');
  }

  setShowModal(true);
}

 function handleSaveTransaction(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setError('');

  const normalizedAmount = amount.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(normalizedAmount)) {
    setError('Enter a valid amount with no more than 2 decimal places.');
    return;
  }

  const amountMinor = Math.round(Number(normalizedAmount) * 100);
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    setError('The amount must be greater than zero.');
    return;
  }
  if (!category) {
    setError('Please select a category.');
    return;
  }
  if (!date || date > getToday()) {
    setError('Choose a valid date that is not in the future.');
    return;
  }

  const nextTransaction: Transaction = {
    id: editingTransaction?.id ?? crypto.randomUUID(),
    kind,
    amountMinor,
    accountId: account.id,
    category,
    occurredOn: date,
    note: note.trim(),
    createdAt: editingTransaction?.createdAt ?? new Date().toISOString(),
  };

  const updatedTransactions = editingTransaction
    ? transactions.map((item) => item.id === editingTransaction.id ? nextTransaction : item)
    : [nextTransaction, ...transactions];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTransactions));
    setTransactions(updatedTransactions);
    setShowModal(false);
    setEditingTransaction(null);
    setError('');
  } catch {
    setError('Unable to save this transaction. Please try again.');
  }
}

 function handleDeleteTransaction(id: string) {
  const transaction = transactions.find((item) => item.id === id);

  if (!transaction) return;

  const confirmed = window.confirm(
    `Delete the ${transaction.kind} of ${formatMoney(
      transaction.amountMinor,
      currency
    )} recorded on ${transaction.occurredOn}?`
  );

  if (!confirmed) return;

  const updatedTransactions = transactions.filter(
    (item) => item.id !== id
  );

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedTransactions)
    );

    setTransactions(updatedTransactions);
  } catch {
    alert('Unable to delete this transaction. Please try again.');
  }
}

  const navigation = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Transactions', icon: ReceiptText },
    { name: 'Trends', icon: ChartNoAxesCombined },
    { name: 'Budgets', icon: PiggyBank },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7F4] text-[#17352C] lg:flex">

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E2EAE3] bg-white px-6 py-7 lg:flex">
        <div className="mb-12">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#163832]">
            Ìṣúná<span className="text-[#8EB69B]">.</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Your money, in perspective.
          </p>
        </div>

        <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActiveNav(item.name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? 'bg-[#163832] text-white shadow-lg shadow-[#163832]/10'
                    : 'text-slate-500 hover:bg-[#F0F5F0] hover:text-[#163832]'
                }`}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl bg-[#F0F5F0] p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#163832] text-white">
            <Wallet size={18} />
          </div>
          <p className="text-xs font-semibold">Your finances, your way.</p>
          <p className="mt-1 text-[11px] leading-5 text-slate-500">
            Keep track of every inflow and outflow.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-7xl">

          {/* Top header */}
          <header className="mb-9 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#73917F]">
                {new Date().toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                Financial overview
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Notifications"
                className="hidden rounded-full border border-[#E1EAE2] bg-white p-3 text-slate-500 sm:block"
              >
                <Bell size={17} />
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DCEADF] text-sm font-bold text-[#163832]">
                {account.name.charAt(0).toUpperCase()}
              </div>
            </div>
          </header>

          {activeNav === 'Transactions' ? (
            <TransactionsPage
              transactions={transactions}
              currency={currency}
              onAdd={() => openModal()}
              onEdit={(transaction) => openModal(transaction)}
              onDelete={handleDeleteTransaction}
            />
          ) : (
            <>
          {/* Welcome and add button */}
          <section className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm text-[#73917F]">Welcome back,</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                Let's make your money count.
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Here's a snapshot of your financial activity.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openModal()}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#163832] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#163832]/15 transition hover:bg-[#235347]"
            >
              <Plus size={18} />
              Add transaction
            </button>
            <button
              type="button"
              onClick={onLock}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#DCEADF] bg-white px-5 py-3 text-sm font-semibold text-[#163832] transition hover:bg-[#F0F5F0]"
            >
              <Lock size={18} />
              Lock App
            </button>
          </section>

          {/* Main balance card */}
          <section className="relative mb-6 overflow-hidden rounded-3xl bg-[#163832] p-6 text-white shadow-xl shadow-[#163832]/10 sm:p-8">
            <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.035]" />
            <div className="absolute -bottom-28 right-28 h-56 w-56 rounded-full border-[30px] border-white/[0.035]" />

            <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 text-sm text-[#B6D2BE]">
                  <Wallet size={18} />
                  Total account balance
                </div>
                <p className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                  {formatMoney(balance, currency)}
                </p>
                <p className="mt-2 text-xs text-[#B6D2BE]">
                  {account.name} · {currency}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4">
                <p className="text-xs text-[#B6D2BE]">This month's net cash flow</p>
                <p className="mt-2 text-xl font-bold">
                  {formatMoney(
                    monthlyTotals.income - monthlyTotals.expenses,
                    currency
                  )}
                </p>
                <p className="mt-1 text-[10px] text-[#B6D2BE]">
                  Income minus expenses
                </p>
              </div>
            </div>
          </section>

          {/* Summary cards */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E5ECE5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F2E9] text-[#477D5C]">
                  <TrendingUp size={19} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  All time
                </span>
              </div>
              <p className="mt-4 text-xs text-slate-500">Total income</p>
              <p className="mt-1 text-xl font-bold text-[#477D5C]">
                {formatMoney(totals.income, currency)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5ECE5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F9ECE8] text-[#B76E5D]">
                  <TrendingDown size={19} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  All time
                </span>
              </div>
              <p className="mt-4 text-xs text-slate-500">Total expenses</p>
              <p className="mt-1 text-xl font-bold text-[#B76E5D]">
                {formatMoney(totals.expenses, currency)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5ECE5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EDF7] text-[#8772AC]">
                  <Wallet size={19} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  This month
                </span>
              </div>
              <p className="mt-4 text-xs text-slate-500">Transactions</p>
              <p className="mt-1 text-xl font-bold">
                {currentMonthTransactions.length}
              </p>
            </div>
          </section>

          {/* Charts */}
          <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">

            {/* Monthly activity */}
            <div className="rounded-2xl border border-[#E5ECE5] bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold">Income vs expenses</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Your financial activity over the last 6 months
                  </p>
                </div>
                <span className="rounded-lg bg-[#F1F5F1] px-3 py-2 text-[10px] font-semibold text-[#477D5C]">
                  Last 6 months
                </span>
              </div>

              <div className="mb-4 flex flex-wrap gap-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#5D9B83]" />
                  Income
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C6A77B]" />
                  Expenses
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyChartData}>
                    <defs>
                      <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5D9B83" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#5D9B83" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C6A77B" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#C6A77B" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#EDF1ED" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#94A39A', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#94A39A', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      width={45}
                      tickFormatter={(value) =>
                        value >= 1000000
                          ? `${(value / 1000000).toFixed(1)}m`
                          : value >= 1000
                            ? `${(value / 1000).toFixed(0)}k`
                            : `${value}`
                      }
                    />
                    <Tooltip
                      formatter={(value) => [
                        formatMoney(Number(value) * 100, currency),
                      ]}
                      contentStyle={{
                        borderRadius: 12,
                        border: '1px solid #E5ECE5',
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke="#5D9B83"
                      strokeWidth={2.5}
                      fill="url(#incomeFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="expenses"
                      stroke="#C6A77B"
                      strokeWidth={2.5}
                      fill="url(#expenseFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category breakdown */}
            <div className="rounded-2xl border border-[#E5ECE5] bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-2">
                <h3 className="font-bold">Spending breakdown</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Expenses by category this month
                </p>
              </div>

              {categoryData.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0F5F0] text-[#73917F]">
                    <ChartNoAxesCombined size={25} />
                  </div>
                  <p className="mt-4 text-sm font-semibold">No spending yet</p>
                  <p className="mt-1 max-w-[190px] text-xs leading-5 text-slate-400">
                    Your category breakdown will appear when you record expenses.
                  </p>
                </div>
              ) : (
                <>
                  <div className="relative h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={57}
                          outerRadius={82}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {categoryData.map((item) => (
                            <Cell key={item.name} fill={item.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [
                            formatMoney(Number(value), currency),
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-slate-400">Total spent</span>
                      <span className="mt-1 text-sm font-bold">
                        {formatMoney(monthlyTotals.expenses, currency)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-3">
                    {categoryData.slice(0, 4).map((item) => (
                      <div key={item.name} className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate text-xs text-slate-500">
                            {item.name}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-semibold">
                          {formatMoney(item.value, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Recent transactions */}
          <section className="overflow-hidden rounded-2xl border border-[#E5ECE5] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF1ED] px-5 py-5 sm:px-6">
              <div>
                <h3 className="font-bold">Recent transactions</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Your latest income and expenses
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav('Transactions')}
                className="flex items-center gap-1 text-xs font-semibold text-[#477D5C] hover:text-[#163832]"
              >
                View all <ArrowUpRight size={14} />
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <ReceiptText className="mx-auto text-[#8EB69B]" size={30} />
                <p className="mt-3 text-sm font-semibold">No transactions yet</p>
                <p className="mt-1 text-xs text-slate-400">
                  Your recent activity will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EDF1ED]">
                {transactions.slice(0, 6).map((transaction) => {
                  const Icon = getCategoryIcon(transaction.category);
                  const isIncome = transaction.kind === 'income';

                  return (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-[#FAFCFA] sm:px-6"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF5EF] text-[#477D5C]">
                          <Icon size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {transaction.category}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-slate-400">
                            {transaction.note || account.name} · {transaction.occurredOn}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className={`text-sm font-bold ${isIncome ? 'text-[#477D5C]' : 'text-[#B76E5D]'}`}>
                          {isIncome ? '+' : '-'}
                          {formatMoney(transaction.amountMinor, currency)}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {isIncome ? 'Income' : 'Expense'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <footer className="py-7 text-center text-[10px] text-slate-400">
            Ìṣúná · Your money, in perspective.
          </footer>
            </>
          )}
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-[#E2EAE3] bg-white/95 px-2 py-3 backdrop-blur lg:hidden">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.name;

          return (
            <button
              key={item.name}
              onClick={() => setActiveNav(item.name)}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium ${
                active ? 'text-[#235347]' : 'text-slate-400'
              }`}
            >
              <Icon size={19} />
              {item.name === 'Transactions' ? 'Ledger' : item.name}
            </button>
          );
        })}
      </nav>

      {/* Add transaction modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#051F20]/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-md rounded-3xl border border-[#E2EAE3] bg-white p-6 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{editingTransaction ? 'Edit transaction' : 'Add transaction'}</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {editingTransaction ? 'Update the details of this record.' : 'Record money coming in or going out.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setShowModal(false); setEditingTransaction(null); setError(''); }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close transaction form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-500">
                  Transaction type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['expense', 'income'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setKind(type);
                        setCategory('');
                      }}
                      className={`rounded-xl border p-3 text-sm font-semibold capitalize ${
                        kind === type
                          ? 'border-[#235347] bg-[#163832] text-white'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="transaction-amount" className="mb-2 block text-xs font-semibold text-slate-500">
                  Amount ({currency})
                </label>
                <input
                  id="transaction-amount"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#5D9B83]"
                />
              </div>

              <div>
                <label htmlFor="transaction-category" className="mb-2 block text-xs font-semibold text-slate-500">
                  Category
                </label>
                <select
                  id="transaction-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#5D9B83]"
                >
                  <option value="">Select a category</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-500">
                  Account
                </label>
                <input
                  value={account.name}
                  readOnly
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                />
              </div>

              <div>
                <label htmlFor="transaction-date" className="mb-2 block text-xs font-semibold text-slate-500">
                  Date
                </label>
                <input
                  id="transaction-date"
                  type="date"
                  value={date}
                  max={getToday()}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#5D9B83]"
                />
              </div>

              <div>
                <label htmlFor="transaction-note" className="mb-2 block text-xs font-semibold text-slate-500">
                  Note (optional)
                </label>
                <textarea
                  id="transaction-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder="Add a description..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#5D9B83]"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-600">{error}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#163832] py-3 text-sm font-semibold text-white transition hover:bg-[#235347]"
              >
                {editingTransaction ? 'Save changes' : 'Save transaction'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
