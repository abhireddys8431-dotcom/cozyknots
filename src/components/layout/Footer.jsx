import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, Send, Loader2 } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { supabase } from '../../lib/supabase';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const Footer = () => {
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
    <footer className="w-full bg-ivory dark:bg-darkSurface border-t border-beige/60 dark:border-beige/10 pt-16 pb-8 text-charcoal dark:text-darkText transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
        
        {/* Brand Column */}
        <div className="flex flex-col gap-4">
          <Link to="/" className="font-serif text-2xl font-bold tracking-tight text-brown dark:text-ivory">
            Cozy<span className="text-blush-deep dark:text-blush">Knots</span>
          </Link>
          <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
            Crafting warm, custom-made crochet garments, toys, and home decorations. Every piece is hand-looped with high-quality natural yarn and absolute devotion.
          </p>
          <div className="flex gap-4 items-center text-brown-soft dark:text-darkText mt-2">
            <a href="https://instagram.com/cozyknots" target="_blank" rel="noopener noreferrer" className="hover:text-blush-deep dark:hover:text-blush transition-colors" aria-label="Instagram">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
            </a>
            <a href="https://facebook.com/cozyknots" target="_blank" rel="noopener noreferrer" className="hover:text-blush-deep dark:hover:text-blush transition-colors" aria-label="Facebook">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a href="https://youtube.com/cozyknots" target="_blank" rel="noopener noreferrer" className="hover:text-blush-deep dark:hover:text-blush transition-colors" aria-label="YouTube">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.108C19.52 3.5 12 3.5 12 3.5s-7.52 0-9.388.555A3.002 3.002 0 00.502 6.163C0 8.07 0 12 0 12s0 3.93.502 5.837a3.002 3.002 0 002.11 2.108C4.48 20.5 12 20.5 12 20.5s7.52 0 9.388-.555a3.002 3.002 0 002.11-2.108C24 15.93 24 12 24 12s0-3.93-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-4">
          <h4 className="font-serif text-base font-bold text-brown dark:text-ivory uppercase tracking-wider">
            Quick Links
          </h4>
          <ul className="flex flex-col gap-2.5 font-sans text-sm text-brown-soft dark:text-darkText">
            <li><Link to="/shop" className="hover:text-brown dark:hover:text-cream transition-colors">Shop All</Link></li>
            <li><Link to="/custom-order" className="hover:text-brown dark:hover:text-cream transition-colors">Custom Request</Link></li>
            <li><Link to="/about" className="hover:text-brown dark:hover:text-cream transition-colors">Our Story</Link></li>
            <li><Link to="/contact" className="hover:text-brown dark:hover:text-cream transition-colors">Get in Touch</Link></li>
          </ul>
        </div>

        {/* Trust & Policy */}
        <div className="flex flex-col gap-4">
          <h4 className="font-serif text-base font-bold text-brown dark:text-ivory uppercase tracking-wider">
            Customer Care
          </h4>
          <ul className="flex flex-col gap-2.5 font-sans text-sm text-brown-soft dark:text-darkText">
            <li><Link to="/shipping" className="hover:text-brown dark:hover:text-cream transition-colors">Shipping Info</Link></li>
            <li><Link to="/returns" className="hover:text-brown dark:hover:text-cream transition-colors">Returns & Refunds</Link></li>
            <li><Link to="/privacy" className="hover:text-brown dark:hover:text-cream transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-brown dark:hover:text-cream transition-colors">Terms of Service</Link></li>
          </ul>
        </div>

        {/* Newsletter widget */}
        <div className="flex flex-col gap-4">
          <h4 className="font-serif text-base font-bold text-brown dark:text-ivory uppercase tracking-wider">
            Newsletter
          </h4>
          <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
            Subscribe to receive updates on new yarn drops, discount codes, and tutorials.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2 mt-2">
            <input
              type="email"
              required
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-grow px-4 py-2 bg-cream dark:bg-darkSurface border border-beige dark:border-beige/25 rounded-full font-sans text-xs text-charcoal dark:text-cream focus:outline-none focus:ring-1 focus:ring-blush focus:border-transparent min-h-[38px]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blush hover:bg-blush-deep text-charcoal text-xs font-semibold rounded-full flex items-center justify-center min-h-[38px] disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            </button>
          </form>
        </div>

      </div>

      {/* Bottom Row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 border-t border-beige/65 dark:border-beige/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Copyright */}
        <p className="font-sans text-xs text-brown-soft dark:text-darkText flex items-center gap-1">
          &copy; {new Date().getFullYear()} CozyKnots. Handmade with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> in small batches.
        </p>

        {/* Payment badges */}
        <div className="flex items-center gap-3 opacity-85 grayscale hover:grayscale-0 transition-all">
          <span className="px-2 py-0.5 bg-cream border border-beige text-[9px] font-sans font-bold tracking-widest text-brown rounded-md dark:bg-darkSurface dark:border-beige/20 dark:text-darkText">STRIPE</span>
          <span className="px-2 py-0.5 bg-cream border border-beige text-[9px] font-sans font-bold tracking-widest text-brown rounded-md dark:bg-darkSurface dark:border-beige/20 dark:text-darkText">VISA</span>
          <span className="px-2 py-0.5 bg-cream border border-beige text-[9px] font-sans font-bold tracking-widest text-brown rounded-md dark:bg-darkSurface dark:border-beige/20 dark:text-darkText">MC</span>
          <span className="px-2 py-0.5 bg-cream border border-beige text-[9px] font-sans font-bold tracking-widest text-brown rounded-md dark:bg-darkSurface dark:border-beige/20 dark:text-darkText">AMEX</span>
          <span className="px-2 py-0.5 bg-cream border border-beige text-[9px] font-sans font-bold tracking-widest text-brown rounded-md dark:bg-darkSurface dark:border-beige/20 dark:text-darkText">PAYPAL</span>
          <span className="px-2 py-0.5 bg-cream border border-beige text-[9px] font-sans font-bold tracking-widest text-brown rounded-md dark:bg-darkSurface dark:border-beige/20 dark:text-darkText">APPLE PAY</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
