import React from 'react';

export const Badge = ({
  children,
  variant = 'primary', // 'primary' (blush), 'secondary' (sage), 'neutral' (beige), 'success', 'danger'
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full tracking-wide uppercase';
  
  const variants = {
    primary: 'bg-blush/20 text-brown border border-blush/40 dark:bg-blush-deep/20 dark:text-blush dark:border-blush-deep/30',
    secondary: 'bg-sage/20 text-sage-deep border border-sage/40 dark:bg-sage-deep/20 dark:text-sage dark:border-sage-deep/30',
    neutral: 'bg-beige/45 text-brown border border-beige/65 dark:bg-darkSurface dark:text-darkText dark:border-beige/25',
    success: 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30',
    danger: 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/30'
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

export default Badge;
