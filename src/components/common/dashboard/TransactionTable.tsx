
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  Utensils,
  Car,
  House,
  ShoppingBag,
  HeartPulse,
  MoreHorizontal,
} from 'lucide-react';

export interface LedgerTransaction {
  id: string;
  kind: 'income' | 'expense';
  amountMinor: number;
  accountId: string;
  category: string;
  occurredOn: string;
  note: string;
  createdAt: string;
}

interface TransactionTableProps {
  transactions: LedgerTransaction[];
  currency: string;
  onEdit: (transaction: LedgerTransaction) => void;
  onDelete: (id: string) => void;
}

function getIcon(category: string) {
  if (category.includes('Food')) return Utensils;
  if (category.includes('Transportation')) return Car;
  if (category.includes('Housing')) return House;
  if (category.includes('Shopping')) return ShoppingBag;
  if (category.includes('Health')) return HeartPulse;
  return MoreHorizontal;
}

function money(value: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(value / 100);
}

export default function TransactionTable({
  transactions,
  currency,
  onEdit,
  onDelete,
}: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E5ECE5] bg-white px-5 py-14 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF5EF] text-[#477D5C]">
          <MoreHorizontal size={26} />
        </div>
        <h3 className="mt-4 font-bold">No transactions found</h3>
        <p className="mt-2 text-sm text-slate-400">
          Try another search or record a new transaction.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5ECE5] bg-white shadow-sm">
      <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_auto] gap-4 border-b border-[#EDF1ED] bg-[#F8FAF8] px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 md:grid">
        <span>Transaction</span>
        <span>Category</span>
        <span>Date</span>
        <span className="text-right">Amount</span>
        <span>Actions</span>
      </div>

      <div className="divide-y divide-[#EDF1ED]">
        {transactions.map((transaction) => {
          const Icon = getIcon(transaction.category);
          const income = transaction.kind === 'income';

          return (
            <div
              key={transaction.id}
              className="grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-[#FAFCFA] md:grid-cols-[1.5fr_1fr_1fr_1fr_auto] md:items-center md:gap-4 md:px-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF5EF] text-[#477D5C]">
                  <Icon size={18} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {transaction.note || transaction.category}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {income ? 'Income' : 'Expense'}
                  </p>
                </div>
              </div>

              <p className="hidden text-xs text-slate-500 md:block">
                {transaction.category}
              </p>

              <p className="hidden text-xs text-slate-500 md:block">
                {transaction.occurredOn}
              </p>

              <div className="flex items-center justify-between md:justify-end">
                <span className="text-xs text-slate-400 md:hidden">
                  {transaction.occurredOn}
                </span>

                <span className={`flex items-center gap-1 text-sm font-bold ${income ? 'text-[#477D5C]' : 'text-[#B76E5D]'}`}>
                  {income ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                  {income ? '+' : '-'}
                  {money(transaction.amountMinor, currency)}
                </span>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(transaction)}
                  title="Edit transaction"
                  className="rounded-lg p-2 text-slate-400 hover:bg-[#EFF5EF] hover:text-[#477D5C]"
                >
                  <Pencil size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(transaction.id)}
                  title="Delete transaction"
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
