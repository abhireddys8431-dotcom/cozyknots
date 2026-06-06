import React from 'react';

export const Skeleton = ({
  className = '',
  variant = 'text', // 'text', 'avatar', 'image', 'card', 'button'
  ...props
}) => {
  const baseStyles = 'bg-ivory dark:bg-darkSurface animate-shimmer relative overflow-hidden';

  const variants = {
    text: 'h-4 w-3/4 rounded-full',
    avatar: 'h-12 w-12 rounded-full',
    image: 'h-48 w-full rounded-2xl',
    button: 'h-10 w-28 rounded-full',
    card: 'h-[360px] w-full rounded-2xl border border-beige/40 dark:border-beige/10 flex flex-col p-4 gap-3 bg-cream dark:bg-darkBg'
  };

  if (variant === 'card') {
    return (
      <div className={`${variants.card} ${className}`} {...props}>
        {/* Shimmer Image */}
        <div className="w-full h-48 bg-ivory dark:bg-darkSurface rounded-2xl animate-shimmer relative overflow-hidden" />
        {/* Shimmer Category/Badge */}
        <div className="w-16 h-3 bg-ivory dark:bg-darkSurface rounded-full animate-shimmer relative overflow-hidden" />
        {/* Shimmer Title */}
        <div className="w-3/4 h-5 bg-ivory dark:bg-darkSurface rounded-full animate-shimmer relative overflow-hidden" />
        {/* Shimmer Rating */}
        <div className="w-24 h-4 bg-ivory dark:bg-darkSurface rounded-full animate-shimmer relative overflow-hidden" />
        {/* Shimmer Price & Cart Button */}
        <div className="flex justify-between items-center mt-auto">
          <div className="w-16 h-6 bg-ivory dark:bg-darkSurface rounded-full animate-shimmer relative overflow-hidden" />
          <div className="w-10 h-10 bg-ivory dark:bg-darkSurface rounded-full animate-shimmer relative overflow-hidden" />
        </div>
      </div>
    );
  }

  return (
    <div className={`${baseStyles} ${variants[variant]} ${className}`} {...props} />
  );
};

export default Skeleton;
