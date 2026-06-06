import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ShoppingBag, Heart, Sun, Moon, Menu, User, Globe
} from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { useAuthStore } from '../../store/authStore';

export const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { 
    darkMode, toggleDarkMode, language, setLanguage, 
    currency, setCurrency, setCartOpen, setMobileMenuOpen
  } = useUiStore();
  
  const cartItemsCount = useCartStore((state) => 
    state.items.reduce((acc, item) => acc + item.quantity, 0)
  );
  
  const wishlistItemsCount = useWishlistStore((state) => state.items.length);
  const { user, isAdmin } = useAuthStore();
  
  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    setLanguage(lang);
  };

  const handleCurrencyChange = (e) => {
    setCurrency(e.target.value);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-beige/60 bg-cream/90 backdrop-blur-md transition-colors duration-300 dark:border-beige/10 dark:bg-darkBg/90">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left Side: Hamburger (Mobile) & Brand Logo */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-brown hover:bg-ivory transition-colors dark:text-darkText dark:hover:bg-darkSurface md:hidden cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <Link to="/" className="flex items-center gap-1">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-brown dark:text-ivory">
              Cozy<span className="text-blush-deep dark:text-blush">Knots</span>
            </span>
          </Link>
        </div>

        {/* Center: Main Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-8">
          <NavLink 
            to="/" 
            className={({ isActive }) => 
              `font-sans text-sm font-medium tracking-wide transition-colors duration-200 ${
                isActive ? 'text-blush-deep dark:text-blush' : 'text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream'
              }`
            }
          >
            Home
          </NavLink>
          <NavLink 
            to="/shop" 
            className={({ isActive }) => 
              `font-sans text-sm font-medium tracking-wide transition-colors duration-200 ${
                isActive ? 'text-blush-deep dark:text-blush' : 'text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream'
              }`
            }
          >
            {t('nav.shop')}
          </NavLink>
          <NavLink 
            to="/custom-order" 
            className={({ isActive }) => 
              `font-sans text-sm font-medium tracking-wide transition-colors duration-200 ${
                isActive ? 'text-blush-deep dark:text-blush' : 'text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream'
              }`
            }
          >
            {t('nav.customOrder')}
          </NavLink>
          <NavLink 
            to="/about" 
            className={({ isActive }) => 
              `font-sans text-sm font-medium tracking-wide transition-colors duration-200 ${
                isActive ? 'text-blush-deep dark:text-blush' : 'text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream'
              }`
            }
          >
            {t('nav.about')}
          </NavLink>
          <NavLink 
            to="/contact" 
            className={({ isActive }) => 
              `font-sans text-sm font-medium tracking-wide transition-colors duration-200 ${
                isActive ? 'text-blush-deep dark:text-blush' : 'text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream'
              }`
            }
          >
            {t('nav.contact')}
          </NavLink>
          {isAdmin && (
            <NavLink 
              to="/admin" 
              className="font-sans text-sm font-semibold text-sage-deep hover:text-sage dark:text-sage transition-colors duration-200"
            >
              Admin
            </NavLink>
          )}
        </nav>

        {/* Right Side: Global Tools & Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          
          {/* Language Selector (Desktop) */}
          <div className="hidden lg:flex items-center gap-1 text-brown-soft dark:text-darkText">
            <Globe className="w-4 h-4" />
            <select
              value={language}
              onChange={handleLanguageChange}
              className="bg-transparent text-xs font-sans font-medium focus:outline-none border-none py-1 cursor-pointer text-brown dark:text-darkText"
              aria-label="Language selection"
            >
              <option value="en" className="dark:bg-darkSurface dark:text-darkText">EN</option>
              <option value="es" className="dark:bg-darkSurface dark:text-darkText">ES</option>
            </select>
          </div>

          {/* Currency Selector (Desktop) */}
          <div className="hidden lg:flex items-center text-brown-soft dark:text-darkText">
            <select
              value={currency}
              onChange={handleCurrencyChange}
              className="bg-transparent text-xs font-sans font-medium focus:outline-none border-none py-1 cursor-pointer text-brown dark:text-darkText"
              aria-label="Currency selection"
            >
              <option value="USD" className="dark:bg-darkSurface dark:text-darkText">USD ($)</option>
              <option value="EUR" className="dark:bg-darkSurface dark:text-darkText">EUR (€)</option>
              <option value="GBP" className="dark:bg-darkSurface dark:text-darkText">GBP (£)</option>
              <option value="INR" className="dark:bg-darkSurface dark:text-darkText">INR (₹)</option>
            </select>
          </div>

          {/* Dark Mode Button */}
          <button
            onClick={toggleDarkMode}
            className="flex h-11 w-11 items-center justify-center rounded-full text-brown-soft hover:bg-ivory dark:hover:bg-darkSurface dark:text-darkText transition-colors cursor-pointer"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-5 h-5 text-yellow-500 animate-spin-slow" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Wishlist Link */}
          <Link
            to="/account/wishlist"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-brown-soft hover:bg-ivory dark:hover:bg-darkSurface dark:text-darkText transition-colors"
            aria-label="View Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlistItemsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sage px-1 text-[10px] font-bold text-white leading-none">
                {wishlistItemsCount}
              </span>
            )}
          </Link>

          {/* Cart Icon Drawer Trigger */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-brown-soft hover:bg-ivory dark:hover:bg-darkSurface dark:text-darkText transition-colors cursor-pointer"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartItemsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blush-deep px-1 text-[10px] font-bold text-cream leading-none animate-bounce">
                {cartItemsCount}
              </span>
            )}
          </button>

          {/* Profile link */}
          <Link
            to={user ? "/account" : "/auth/login"}
            className="flex h-11 w-11 items-center justify-center rounded-full text-brown-soft hover:bg-ivory dark:hover:bg-darkSurface dark:text-darkText transition-colors"
            aria-label="User Account"
          >
            <User className="w-5 h-5" />
          </Link>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
