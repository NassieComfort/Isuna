
import { useMemo, useState } from 'react';
import { Plus, Download, ReceiptText } from 'lucide-react';
import TransactionFilters from './TransactionFilters';
import TransactionSummary from './TransactionSummary';
import TransactionTable, {
  type LedgerTransaction,
} from './TransactionTable';

interface TransactionsPageProps {
  transactions: LedgerTransaction[];
  currency: string;
  onAdd: () => void;
  onEdit: (transaction: LedgerTransaction) => void;
  onDelete: (id: string) => void;
}

export default function TransactionsPage({
  transactions,
  currency,
  onAdd,
  onEdit,
  onDelete,
}: TransactionsPageProps) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');

  const categories = useMemo(
    () => [...new Set(transactions.map((item) => item.category))].sort(),
    [transactions]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((item) => {
      const matchesSearch =
        !query ||
        item.category.toLowerCase().includes(query) ||
        item.note.toLowerCase().includes(query);

      const matchesType = type === 'all' || item.kind === type;
      const matchesCategory =
        category === 'all' || item.category === category;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [transactions, search, type, category]);

  const income = filtered
    .filter((item) => item.kind === 'income')
    .reduce((sum, item) => sum + item.amountMinor, 0);

  const expenses = filtered
    .filter((item) => item.kind === 'expense')
    .reduce((sum, item) => sum + item.amountMinor, 0);

  function exportCSV() {
    const header = ['Date', 'Type', 'Category', 'Note', 'Amount'];
    const rows = filtered.map((item) => [
      item.occurredOn,
      item.kind,
      item.category,
      item.note,
      (item.amountMinor / 100).toFixed(2),
    ]);

    const safeCell = (value: string | number) => {
      const text = String(value);
      const safe = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const csv = [header, ...rows]
      .map((row) => row.map(safeCell).join(','))
      .join('\r\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `isuna-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#73917F]">Your money activity</p>
          <h1 className="mt-1 text-2xl font-bold">Transaction ledger</h1>
          <p className="mt-2 text-sm text-slate-500">
            Keep track of every amount coming in and going out.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-xl border border-[#DCE7DD] bg-white px-4 py-3 text-sm font-semibold text-[#235347] hover:bg-[#F0F5F0]"
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            type="button"
            onClick={onAdd}
            className="flex items-center gap-2 rounded-xl bg-[#163832] px-4 py-3 text-sm font-semibold text-white hover:bg-[#235347]"
          >
            <Plus size={17} />
            Add
          </button>
        </div>
      </header>

      <TransactionSummary
        income={income}
        expenses={expenses}
        count={filtered.length}
        currency={currency}
      />

      <TransactionFilters
        search={search}
        onSearchChange={setSearch}
        type={type}
        onTypeChange={setType}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        onReset={() => {
          setSearch('');
          setType('all');
          setCategory('all');
        }}
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ReceiptText size={18} className="text-[#477D5C]" />
          <h2 className="font-bold">All transactions</h2>
        </div>
        <span className="text-xs text-slate-400">
          {filtered.length} results
        </span>
      </div>

      <TransactionTable
        transactions={filtered}
        currency={currency}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}
