import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { seedProducts } from '../../data/seedProducts';
import ProductCard from '../product/ProductCard';

export const FeaturedProducts = ({ onQuickView }) => {
  const scrollContainerRef = useRef(null);
  
  const featured = seedProducts.slice(0, 6);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16 border-t border-beige/45 dark:border-beige/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with Navigation Controls */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
              Curated Collection
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory mt-1">
              Featured Cozy Knots
            </h2>
          </div>
          
          <div className="hidden md:flex gap-2">
            <button
              onClick={scrollLeft}
              className="p-2.5 rounded-full border border-beige hover:bg-ivory dark:border-beige/25 dark:text-darkText dark:hover:bg-darkSurface cursor-pointer transition-all active:scale-95 flex items-center justify-center min-w-[44px] min-h-[44px]"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={scrollRight}
              className="p-2.5 rounded-full border border-beige hover:bg-ivory dark:border-beige/25 dark:text-darkText dark:hover:bg-darkSurface cursor-pointer transition-all active:scale-95 flex items-center justify-center min-w-[44px] min-h-[44px]"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carousel Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {featured.map((product) => (
            <div 
              key={product.id} 
              className="w-[280px] sm:w-[320px] flex-shrink-0 snap-start"
            >
              <ProductCard product={product} onQuickView={onQuickView} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
