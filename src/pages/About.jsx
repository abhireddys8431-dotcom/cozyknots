import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Heart, Compass, ShieldCheck } from 'lucide-react';

export const About = () => {
  return (
    <>
      <Helmet>
        <title>About Us — CozyKnots Handmade Crochet</title>
        <meta name="description" content="Learn about CozyKnots, our slow-fashion philosophy, natural yarn materials, and artisan crochet journey." />
        <link rel="canonical" href="https://cozyknots.netlify.app/about" />
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center mb-16">
            <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
              Our Heritage
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown dark:text-ivory mt-2">
              Our Story & Craft
            </h1>
            <div className="w-24 h-1 bg-blush mx-auto mt-4 rounded-full" />
          </div>

          {/* Body Prose */}
          <div className="flex flex-col gap-10 text-brown-soft dark:text-darkText font-sans text-base leading-relaxed">
            
            {/* Split section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="font-serif text-2xl font-bold text-brown dark:text-ivory mb-4">
                  Born from Tradition
                </h2>
                <p>
                  CozyKnots began as a small collection of crochet blankets created in a home kitchen. Inspired by the traditional techniques passed down through generations, our founder, Abigail, set out to create a modern brand that celebrates the raw beauty of hand-looped knitwear.
                </p>
                <p className="mt-3">
                  Each piece is designed to tell a story. Unlike mass-manufactured apparel, hand crochet cannot be replicated by machines. Every stitch represents a moment of focus, patience, and dedication.
                </p>
              </div>
              <div className="border border-beige dark:border-beige/25 p-2.5 rounded-[24px] bg-white dark:bg-darkSurface shadow-warm">
                <img
                  src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600"
                  alt="Crochet textures closeup"
                  className="w-full h-64 object-cover rounded-[16px]"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Principles */}
            <div className="mt-6 border-t border-beige/65 dark:border-beige/10 pt-10">
              <h2 className="font-serif text-2xl font-bold text-brown dark:text-ivory mb-6 text-center">
                Our Core Principles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-blush/25 text-brown rounded-full dark:bg-blush-deep/20 dark:text-blush">
                    <Heart className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-brown dark:text-ivory">100% Handcrafted</h3>
                  <p className="text-sm">Every loop is knit by hand in small batches to guarantee authentic, high-quality finishes.</p>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-sage/20 text-sage-deep rounded-full dark:bg-sage-deep/20 dark:text-sage">
                    <Compass className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-brown dark:text-ivory">Organic Materials</h3>
                  <p className="text-sm">We use premium organic cotton and ethically sourced bamboo/acrylic blends that are soft on skin.</p>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-beige/45 text-brown rounded-full dark:bg-darkSurface dark:text-darkText">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-brown dark:text-ivory">Sustainable Design</h3>
                  <p className="text-sm">Slow manufacturing reduces textile waste. We create items made to last as family heirlooms.</p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center max-w-xl mx-auto border-t border-beige/65 dark:border-beige/10 pt-10">
              <p className="italic font-serif text-lg text-brown dark:text-cream">
                "We believe that in a fast-paced world, there is a distinct power in slow, intentional crafting. Thank you for welcoming CozyKnots into your home."
              </p>
              <span className="block font-signature text-2xl text-brown dark:text-ivory mt-3">Abigail Miller</span>
            </div>

          </div>

        </div>
      </div>
    </>
  );
};

export default About;
