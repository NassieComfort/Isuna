
import { TrendingUp, TrendingDown, ReceiptText } from 'lucide-react';

interface TransactionSummaryProps {
  income: number;
  expenses: number;
  count: number;
  currency: string;
}

function money(value: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(value / 100);
}

export default function TransactionSummary({
  income,
  expenses,
  count,
  currency,
}: TransactionSummaryProps) {
  const cards = [
    {
      label: 'Income',
      value: income,
      icon: TrendingUp,
      color: 'text-[#477D5C]',
      background: 'bg-[#E8F2E9]',
    },
    {
      label: 'Expenses',
      value: expenses,
      icon: TrendingDown,
      color: 'text-[#B76E5D]',
      background: 'bg-[#F9ECE8]',
    },
    {
      label: 'Transactions',
      value: count,
      icon: ReceiptText,
      color: 'text-[#8772AC]',
      background: 'bg-[#F0EDF7]',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="rounded-2xl border border-[#E5ECE5] bg-white p-5 shadow-sm"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.background} ${card.color}`}>
              <Icon size={19} />
            </div>

            <p className="mt-4 text-xs text-slate-500">{card.label}</p>

            <p className={`mt-1 text-xl font-bold ${card.color}`}>
              {card.label === 'Transactions'
                ? card.value
                : money(card.value, currency)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
