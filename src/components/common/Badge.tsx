
import type { ReactNode } from 'react';

type BadgeProps = {
  children: ReactNode;
  variant?: 'success' | 'warning' | 'neutral';
};

function Badge({ children, variant = 'neutral' }: BadgeProps) {
  const styles = {
    success: 'bg-[#8EB69B]/15 text-[#8EB69B]',
    warning: 'bg-amber-400/15 text-amber-300',
    neutral: 'bg-[#235347]/40 text-[#DAF1DE]',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

export default Badge;
