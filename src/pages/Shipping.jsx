import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Truck } from 'lucide-react';

export const Shipping = () => {
  return (
    <>
      <Helmet>
        <title>Shipping Information — CozyKnots</title>
        <meta name="description" content="View domestic and international shipping rates and free shipping thresholds at CozyKnots." />
      </Helmet>
      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/10 p-8 sm:p-12 rounded-[28px] shadow-warm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-sage/20 text-sage-deep rounded-full dark:bg-sage-deep/20 dark:text-sage">
              <Truck className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-brown dark:text-ivory">
              Shipping & Delivery
            </h1>
          </div>
          <div className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed flex flex-col gap-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Domestic Shipping (US)</h2>
              <p>We offer standard shipping (5-7 business days) and express shipping (2-3 business days) across the United States. All standard shipments are shipped via USPS Ground Advantage or UPS. Standard shipping costs a flat rate of $5.99, or is <strong>Free for orders over $75.00</strong>.</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">International Shipping</h2>
              <p>We ship worldwide. International shipping rates are calculated at checkout based on package weight and destination country. Delivery times vary between 14-21 business days. Customs duties and taxes are the responsibility of the recipient.</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Handmade Production Note</h2>
              <p>Please note that because our products are handmade, there is a standard processing window of 1-3 days before shipping to finalize quality checks. For custom orders, the creation period is specified on your order receipt (usually 2-3 weeks) before shipment.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Shipping;
