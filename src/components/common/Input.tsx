
import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

function Input({
  label,
  error,
  className = '',
  id,
  ...props
}: InputProps) {
  const inputId = id ?? props.name;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#DAF1DE]"
        >
          {label}
        </label>
      )}

      <input
        id={inputId}
        className={`w-full rounded-xl border border-[#235347] bg-[#163832] px-4 py-3 text-sm text-[#DAF1DE] outline-none placeholder:text-[#8EB69B]/60 focus:border-[#8EB69B] focus:ring-2 focus:ring-[#8EB69B]/20 ${className}`}
        {...props}
      />

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}

export default Input;
