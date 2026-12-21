
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface TransactionFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  type: string;
  onTypeChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  categories: string[];
  onReset: () => void;
}

export default function TransactionFilters({
  search,
  onSearchChange,
  type,
  onTypeChange,
  category,
  onCategoryChange,
  categories,
  onReset,
}: TransactionFiltersProps) {
  return (
    <section className="rounded-2xl border border-[#E5ECE5] bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal size={17} className="text-[#477D5C]" />
        <h3 className="text-sm font-bold">Find transactions</h3>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto]">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes or categories..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-[#5D9B83]"
          />
        </div>

        <select
          value={type}
          onChange={(e) => onTypeChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#5D9B83]"
        >
          <option value="all">All transactions</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </select>

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#5D9B83]"
        >
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-500 hover:bg-slate-50"
        >
          <X size={15} />
          Reset
        </button>
      </div>
    </section>
  );
}
