import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Scale } from 'lucide-react';

export const Terms = () => {
  return (
    <>
      <Helmet>
        <title>Terms & Conditions — CozyKnots</title>
        <meta name="description" content="Read our terms and conditions for transactions and studio visits at CozyKnots." />
      </Helmet>
      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/10 p-8 sm:p-12 rounded-[28px] shadow-warm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blush/20 text-brown rounded-full dark:bg-blush-deep/20 dark:text-blush">
              <Scale className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-brown dark:text-ivory">
              Terms & Conditions
            </h1>
          </div>
          <div className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed flex flex-col gap-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Usage & Licensing</h2>
              <p>Welcome to CozyKnots. By accessing our site and purchasing products, you agree to comply with our Terms of Service. All content, patterns, images, logos, and written descriptions are intellectual property of CozyKnots and may not be reproduced without written permission.</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Product Variation Note</h2>
              <p>Because each of our items is individually handcrafted by hand, minor variations in stitches, measurements, or color shading are natural characteristics of the production process and should not be considered defects. We try to display product images as accurately as possible.</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Limitation of Liability</h2>
              <p>CozyKnots is not liable for any direct, indirect, or incidental damages arising from the use or misuse of our products. In no event shall our liability exceed the purchase price of the specific product in question.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Terms;
