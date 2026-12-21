
import type { HTMLAttributes } from 'react';

type LogoProps = HTMLAttributes<HTMLDivElement> & {
  size?: 'small' | 'medium' | 'large';
};

function Logo({ size = 'medium', className = '', ...props }: LogoProps) {
  const sizes = {
    small: 'text-xl',
    medium: 'text-2xl',
    large: 'text-4xl',
  };

  return (
    <div
      className={`font-bold tracking-tight text-[#DAF1DE] ${sizes[size]} ${className}`}
      {...props}
    >
      Ìṣúná<span className="text-[#8EB69B]">.</span>
    </div>
  );
}

export default Logo;
