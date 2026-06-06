import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useUiStore } from '../../store/uiStore';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const Newsletter = () => {
  const { t } = useTranslation();
  const { addToast } = useUiStore();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      if (isMockSupabase) {
        await new Promise((resolve) => setTimeout(resolve, 800));
      } else {
        const { error } = await supabase
          .from('subscribers')
          .insert([{ email, subscribed_at: new Date().toISOString() }]);
        if (error) throw error;
      }
      addToast(t('newsletter.success'), 'success');
      setEmail('');
    } catch (err) {
      console.error(err);
      addToast(t('newsletter.error'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16 border-t border-beige/40 dark:border-beige/10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/15 rounded-[32px] p-8 sm:p-12 shadow-warm text-center relative overflow-hidden">
        
        {/* Decorative backdrop shapes */}
        <div className="absolute -top-16 -left-16 w-40 h-40 bg-blush/20 rounded-full blur-3xl pointer-events-none dark:bg-blush-deep/5" />
        <div className="absolute -bottom-16 -right-16 w-40 h-40 bg-sage/20 rounded-full blur-3xl pointer-events-none dark:bg-sage-deep/5" />

        <div className="relative z-10 flex flex-col items-center gap-4">
          <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
            {t('sections.newsletter')}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory">
            Join the CozyKnots Family
          </h2>
          <p className="font-sans text-sm sm:text-base text-brown-soft dark:text-darkText max-w-lg leading-relaxed">
            {t('newsletter.subtext')}
          </p>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 mt-6 w-full max-w-md">
            <input
              type="email"
              required
              placeholder={t('newsletter.placeholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-grow px-5 py-3 bg-cream dark:bg-darkBg border border-beige dark:border-beige/25 rounded-full font-sans text-sm text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all duration-300 min-h-[44px]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blush text-charcoal hover:bg-blush-deep rounded-full font-sans font-bold text-sm tracking-wider flex items-center justify-center transition-all duration-300 shadow-sm cursor-pointer active:scale-[0.98] min-h-[44px] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-current" />
              ) : (
                <span className="flex items-center gap-1.5">
                  {t('newsletter.cta')} <Send className="w-4 h-4" />
                </span>
              )}
            </button>
          </form>
        </div>

      </div>
    </section>
  );
};

export default Newsletter;
