import React, { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const testimonials = [
  {
    id: 1,
    name: "Clara Harrison",
    initials: "CH",
    avatarBg: "bg-blush/30 text-brown",
    rating: 5,
    location: "Austin, TX",
    text: "The Sunflower Market Tote is beautiful! It is so well-made, sturdy, and stretches to fit all my farmer's market purchases. I get compliments every time I use it. The craftsmanship is flawless."
  },
  {
    id: 2,
    name: "Mateo Rodriguez",
    initials: "MR",
    avatarBg: "bg-sage/30 text-sage-deep",
    rating: 5,
    location: "San Diego, CA",
    text: "Purchased the Cloud 9 Baby Blanket for a baby shower. The parents were absolutely in love. It is incredibly soft, light, and cozy. You can tell it was made with real love and care."
  },
  {
    id: 3,
    name: "Emily Watson",
    initials: "EW",
    avatarBg: "bg-beige/45 text-brown",
    rating: 5,
    location: "Boston, MA",
    text: "The Cozy Cable Headband keeps my ears warm during chilly morning walks. The merino blend yarn is soft, not scratchy at all. Beautiful design, great fit, and super fast shipping!"
  }
];

export const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const active = testimonials[activeIndex];

  return (
    <section className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16 border-t border-beige/40 dark:border-beige/10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        
        {/* Header */}
        <div className="mb-10">
          <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
            Customer Love
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory mt-1">
            Testimonials
          </h2>
        </div>

        {/* Carousel Card Container */}
        <div className="relative w-full bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 rounded-[28px] p-8 sm:p-12 shadow-warm min-h-[320px] flex flex-col justify-between overflow-hidden">
          
          <div className="absolute top-6 left-6 text-beige/50 dark:text-beige/10 pointer-events-none">
            <Quote className="w-12 h-12 fill-current" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-6"
            >
              {/* Stars */}
              <div className="flex gap-1 text-yellow-500">
                {Array.from({ length: Math.floor(active.rating) }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
              </div>

              {/* Text */}
              <p className="font-serif text-lg sm:text-xl italic text-brown dark:text-cream leading-relaxed max-w-2xl">
                "{active.text}"
              </p>

              {/* Profile Details */}
              <div className="flex items-center gap-3 mt-4">
                {/* Initials Avatar */}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-sans font-bold text-sm shadow-sm ${active.avatarBg}`}>
                  {active.initials}
                </div>
                <div className="text-left">
                  <h4 className="font-sans font-bold text-sm text-brown dark:text-ivory">
                    {active.name}
                  </h4>
                  <p className="text-xs font-sans text-brown-soft dark:text-darkText/75">
                    {active.location}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="flex justify-center gap-3 mt-8">
            <button
              onClick={handlePrev}
              className="p-2.5 rounded-full border border-beige hover:bg-cream dark:border-beige/25 dark:text-darkText dark:hover:bg-darkBg transition-all active:scale-95 cursor-pointer flex items-center justify-center min-w-[44px] min-h-[44px]"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="p-2.5 rounded-full border border-beige hover:bg-cream dark:border-beige/25 dark:text-darkText dark:hover:bg-darkBg transition-all active:scale-95 cursor-pointer flex items-center justify-center min-w-[44px] min-h-[44px]"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Testimonials;
