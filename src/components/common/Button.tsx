
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
};

function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50';

  const variants = {
    primary:
      'bg-[#8EB69B] text-[#051F20] hover:bg-[#A5C9AD]',
    secondary:
      'bg-[#163832] text-[#DAF1DE] hover:bg-[#235347]',
    outline:
      'border border-[#8EB69B] text-[#DAF1DE] hover:bg-[#163832]',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
