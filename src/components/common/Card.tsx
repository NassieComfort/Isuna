
import type { HTMLAttributes, ReactNode } from 'react';

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#235347]/50 bg-[#0B2B26] p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
