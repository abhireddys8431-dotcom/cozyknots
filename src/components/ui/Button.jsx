import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = React.forwardRef(({
  className = '',
  variant = 'primary', // 'primary' (blush), 'secondary' (sage), 'outline', 'ghost', 'danger'
  size = 'md', // 'sm', 'md', 'lg'
  isLoading = false,
  disabled = false,
  children,
  ...props
}, ref) => {
  const baseStyles = 'inline-flex items-center justify-center font-sans font-medium rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none active:scale-[0.98] cursor-pointer';
  
  const variants = {
    primary: 'bg-blush text-charcoal hover:bg-blush-deep focus:ring-blush-deep border border-transparent shadow-sm dark:bg-blush-deep dark:hover:bg-blush dark:text-cream',
    secondary: 'bg-sage text-white hover:bg-sage-deep focus:ring-sage-deep border border-transparent shadow-sm dark:bg-sage-deep dark:hover:bg-sage',
    outline: 'border border-beige text-brown hover:bg-ivory focus:ring-beige bg-transparent dark:border-beige/30 dark:text-darkText dark:hover:bg-darkSurface',
    ghost: 'hover:bg-ivory text-charcoal focus:ring-beige bg-transparent dark:text-darkText dark:hover:bg-darkSurface',
    danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-600 border border-transparent shadow-sm'
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs md:text-sm h-9',
    md: 'px-6 py-2.5 text-sm md:text-base h-11 min-h-[44px]', // touch targets >= 44px
    lg: 'px-8 py-3.5 text-base md:text-lg h-14 min-h-[44px]'
  };

  return (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin text-current" />}
      {children}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
