import React from 'react';
import { Helmet } from 'react-helmet-async';
import { RefreshCw } from 'lucide-react';

export const Returns = () => {
  return (
    <>
      <Helmet>
        <title>Returns Policy — CozyKnots</title>
        <meta name="description" content="Read our 30-day return policy for handmade crochet items at CozyKnots." />
      </Helmet>
      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/10 p-8 sm:p-12 rounded-[28px] shadow-warm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blush/20 text-brown rounded-full dark:bg-blush-deep/20 dark:text-blush">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-brown dark:text-ivory">
              Returns & Exchange Policy
            </h1>
          </div>
          <div className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed flex flex-col gap-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">30-Day Window</h2>
              <p>We want you to be completely delighted with your handmade purchase. If you are not satisfied, you may return non-custom items within 30 days of delivery for a full refund or exchange. Items must be in their original, unused condition.</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Handmade Item Exceptions</h2>
              <p>Because each custom or personalized order is crafted specifically to your preferences (including specific color patterns, monogrammed items, or customized dimensions), we cannot accept returns or exchanges on custom orders unless they arrive damaged or defective.</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">How to Start a Return</h2>
              <p>Please contact us at returns@cozyknots.com with your order number and the reason for the return. We will provide a pre-paid return shipping label. Return shipping costs are deducted from the refund amount unless the item was defective.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Returns;
