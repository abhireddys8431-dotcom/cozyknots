import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import Button from '../ui/Button';

export const Hero = () => {
  const { t } = useTranslation();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <section className="relative w-full overflow-hidden bg-cream dark:bg-darkBg transition-colors duration-300 py-12 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
        
        {/* Left Side: Large Hero Image (Spans 5 Columns) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="col-span-1 md:col-span-5 relative"
        >
          {/* Background shapes */}
          <div className="absolute -top-6 -left-6 w-32 h-32 bg-blush/25 rounded-full blur-2xl z-0 dark:bg-blush-deep/10" />
          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-sage/25 rounded-full blur-2xl z-0 dark:bg-sage-deep/10" />

          {/* Premium Image Frame */}
          <div className="relative border border-beige dark:border-beige/25 p-3 rounded-[32px] bg-white dark:bg-darkSurface shadow-warm overflow-hidden z-10">
            <img
              src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"
              alt="CozyKnots Handmade Crochet Market Tote"
              className="w-full h-[320px] sm:h-[450px] object-cover rounded-[24px] hover:scale-[1.02] transition-transform duration-500"
              loading="eager"
            />
          </div>
        </motion.div>

        {/* Right Side: Headline + Descriptions + CTAs (Spans 7 Columns) */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="col-span-1 md:col-span-7 flex flex-col items-start text-left gap-6 z-10"
        >
          {/* Tagline badge */}
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sage/15 border border-sage/35 text-sage-deep dark:text-sage text-xs font-semibold font-sans uppercase tracking-wider"
          >
            <Sparkles className="w-3.5 h-3.5" />
            100% Handcrafted Originals
          </motion.div>

          {/* Headline */}
          <motion.h1 
            variants={itemVariants}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-brown leading-tight dark:text-ivory"
          >
            Handmade <span className="text-blush-deep dark:text-blush">With Love</span>, Made For You
          </motion.h1>

          {/* Subtext */}
          <motion.p 
            variants={itemVariants}
            className="font-sans text-base sm:text-lg text-brown-soft leading-relaxed max-w-xl dark:text-darkText"
          >
            Cozy, warm, and intricately crafted crochet pieces designed to bring comfort, color, and handmade elegance into your everyday life. Made in small batches using premium natural fibers.
          </motion.p>

          {/* Action CTAs */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <Link to="/shop">
              <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-md">
                Shop Collection
              </Button>
            </Link>
            <Link to="/custom-order">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-brown hover:border-blush-deep">
                Request Custom Design
              </Button>
            </Link>
          </motion.div>

          {/* Micro Trust Stats */}
          <motion.div 
            variants={itemVariants}
            className="flex gap-8 border-t border-beige/65 dark:border-beige/10 pt-6 mt-4 w-full"
          >
            <div>
              <span className="font-serif text-2xl font-bold text-brown dark:text-ivory">5,000+</span>
              <p className="text-xs font-sans text-brown-soft dark:text-darkText mt-0.5">Happy Homes</p>
            </div>
            <div>
              <span className="font-serif text-2xl font-bold text-brown dark:text-ivory">120+</span>
              <p className="text-xs font-sans text-brown-soft dark:text-darkText mt-0.5">Unique Patterns</p>
            </div>
            <div>
              <span className="font-serif text-2xl font-bold text-brown dark:text-ivory">100%</span>
              <p className="text-xs font-sans text-brown-soft dark:text-darkText mt-0.5">Natural Cotton</p>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
};

export default Hero;
