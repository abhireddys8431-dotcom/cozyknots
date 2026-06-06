import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck } from 'lucide-react';

export const Privacy = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy — CozyKnots</title>
        <meta name="description" content="View our GDPR-compliant privacy policy at CozyKnots." />
      </Helmet>
      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/10 p-8 sm:p-12 rounded-[28px] shadow-warm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-beige/45 text-brown rounded-full dark:bg-darkSurface dark:text-darkText">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-brown dark:text-ivory">
              Privacy Policy
            </h1>
          </div>
          <div className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed flex flex-col gap-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">GDPR & Data Protection</h2>
              <p>At CozyKnots, we are committed to protecting your personal data. We gather and use your personal information (such as name, email address, mailing address, and transaction history) strictly to process your orders, offer customer support, and, with your permission, send newsletter updates.</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Information Sharing</h2>
              <p>We do not sell, rent, or trade your personal information. We only share your details with trusted service providers necessary to fulfill your transactions, such as payment gateways (Stripe) and shipping carriers (UPS, USPS).</p>
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory mb-2">Your Rights</h2>
              <p>You have the right to access, edit, or delete any personal information we hold about you. If you wish to withdraw your subscription from our mailing lists, you may do so at any time by clicking the unsubscribe links in our communications or emailing privacy@cozyknots.com.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Privacy;
