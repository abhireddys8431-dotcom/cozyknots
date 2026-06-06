import React from 'react';

export const Input = React.forwardRef(({
  label,
  error,
  type = 'text',
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || `input-${Math.random().toString(36).substring(2, 9)}`;
  
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label 
          htmlFor={inputId}
          className="text-sm font-sans font-medium text-brown dark:text-darkText"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        type={type}
        className={`w-full px-4 py-3 bg-cream dark:bg-darkSurface border border-beige dark:border-beige/20 rounded-2xl font-sans text-sm text-charcoal dark:text-cream placeholder-brown-soft/60 focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-500 font-sans font-medium">
          {error.message || error}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
