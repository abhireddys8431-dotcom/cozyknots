import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X, Globe, DollarSign, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUiStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';

export const MobileMenu = () => {
  const { t, i18n } = useTranslation();
  const { 
    mobileMenuOpen, setMobileMenuOpen, language, setLanguage, 
    currency, setCurrency, darkMode, toggleDarkMode 
  } = useUiStore();
  const { isAdmin } = useAuthStore();

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    setLanguage(lang);
  };

  const handleCurrencyChange = (curr) => {
    setCurrency(curr);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: t('nav.shop') },
    { to: '/custom-order', label: t('nav.customOrder') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];

  return (
    <AnimatePresence>
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm dark:bg-black/60 cursor-pointer"
          />

          {/* Drawer content */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="relative flex w-full max-w-[280px] flex-col bg-cream dark:bg-darkSurface p-6 shadow-xl border-r border-beige/40 dark:border-beige/10 h-full overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-6 border-b border-beige/60 dark:border-beige/10">
              <span className="font-serif text-lg font-bold text-brown dark:text-ivory">
                Cozy<span className="text-blush-deep dark:text-blush">Knots</span>
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-full text-brown-soft hover:bg-ivory dark:hover:bg-darkBg min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Links List */}
            <nav className="flex flex-col gap-4 py-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `font-sans text-base font-medium tracking-wide py-2 transition-colors duration-200 ${
                      isActive ? 'text-blush-deep dark:text-blush' : 'text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-sans text-base font-semibold text-sage-deep dark:text-sage py-2"
                >
                  {t('nav.admin')}
                </NavLink>
              )}
            </nav>

            {/* Settings at the bottom */}
            <div className="mt-auto border-t border-beige/60 dark:border-beige/10 pt-6 flex flex-col gap-4">
              {/* Language Selector */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> Language
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleLanguageChange('en')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold font-sans border transition-all cursor-pointer ${
                      language === 'en'
                        ? 'bg-blush border-blush text-charcoal'
                        : 'border-beige text-brown hover:bg-ivory dark:border-beige/20 dark:text-darkText dark:hover:bg-darkBg'
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => handleLanguageChange('es')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold font-sans border transition-all cursor-pointer ${
                      language === 'es'
                        ? 'bg-blush border-blush text-charcoal'
                        : 'border-beige text-brown hover:bg-ivory dark:border-beige/20 dark:text-darkText dark:hover:bg-darkBg'
                    }`}
                  >
                    Español
                  </button>
                </div>
              </div>

              {/* Currency Selector */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" /> Currency
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {['USD', 'EUR', 'GBP', 'INR'].map((curr) => (
                    <button
                      key={curr}
                      onClick={() => handleCurrencyChange(curr)}
                      className={`px-2 py-1 rounded-full text-xs font-semibold font-sans border transition-all cursor-pointer ${
                        currency === curr
                          ? 'bg-sage border-sage text-cream'
                          : 'border-beige text-brown hover:bg-ivory dark:border-beige/20 dark:text-darkText dark:hover:bg-darkBg'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dark mode switcher */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider flex items-center gap-1.5">
                  {darkMode ? <Sun className="w-3.5 h-3.5 text-yellow-500" /> : <Moon className="w-3.5 h-3.5" />} Mode
                </span>
                <button
                  onClick={toggleDarkMode}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold font-sans border border-beige text-brown dark:border-beige/20 dark:text-darkText hover:bg-ivory dark:hover:bg-darkBg transition-all cursor-pointer"
                >
                  {darkMode ? 'Light' : 'Dark'}
                </button>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MobileMenu;
