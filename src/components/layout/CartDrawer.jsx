import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, Heart, Tag, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUiStore } from '../../store/uiStore';
import { useCartStore } from '../../store/cartStore';
import { formatPrice } from '../../lib/helpers';

export const CartDrawer = () => {
  const navigate = useNavigate();
  const { cartOpen, setCartOpen, currency, rates } = useUiStore();
  const { 
    items, updateQuantity, removeItem, saveForLater,
    coupon, couponLoading, couponError, couponSuccess, applyCoupon, removeCoupon,
    getSubtotal, getDiscountAmount, getShippingAmount, getTotal
  } = useCartStore();

  const [couponCode, setCouponCode] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    applyCoupon(couponCode);
  };

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm dark:bg-black/60 cursor-pointer"
          />

          {/* Drawer content */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="relative flex w-full max-w-md flex-col bg-cream dark:bg-darkSurface shadow-2xl border-l border-beige/40 dark:border-beige/10 h-full overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-beige/60 dark:border-beige/10">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brown dark:text-ivory" />
                <span className="font-serif text-lg font-semibold text-brown dark:text-ivory">
                  Your Cozy Cart
                </span>
                <span className="text-xs font-sans font-semibold bg-blush/20 text-brown px-2 py-0.5 rounded-full dark:bg-blush-deep/20 dark:text-blush">
                  {items.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-1 rounded-full text-brown-soft hover:bg-ivory dark:hover:bg-darkBg min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                aria-label="Close cart drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                  <div className="p-4 bg-ivory dark:bg-darkBg rounded-full text-brown-soft">
                    <ShoppingBag className="w-10 h-10" />
                  </div>
                  <p className="font-sans font-medium text-brown-soft dark:text-darkText">
                    Your cart is currently empty.
                  </p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/shop');
                    }}
                    className="text-sm font-sans font-semibold text-blush-deep dark:text-blush hover:underline cursor-pointer"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div 
                    key={`${item.id}-${item.color}`}
                    className="flex gap-4 p-3 bg-ivory dark:bg-darkBg border border-beige/40 dark:border-beige/10 rounded-2xl"
                  >
                    {/* Item Image */}
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-20 h-20 object-cover rounded-xl bg-cream flex-shrink-0"
                      loading="lazy"
                    />

                    {/* Details */}
                    <div className="flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-1">
                          <h4 className="font-sans font-semibold text-sm text-brown dark:text-ivory line-clamp-1">
                            {item.name}
                          </h4>
                          <span className="font-sans font-semibold text-sm text-brown dark:text-ivory">
                            {formatPrice(item.price * item.quantity, currency, rates)}
                          </span>
                        </div>
                        <p className="text-xs font-sans text-brown-soft dark:text-darkText mt-0.5">
                          Color: {item.color}
                        </p>
                      </div>

                      {/* Stepper and Actions */}
                      <div className="flex items-center justify-between mt-2">
                        {/* Stepper */}
                        <div className="flex items-center border border-beige dark:border-beige/20 rounded-full bg-cream dark:bg-darkSurface overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                            className="p-1 hover:bg-ivory dark:hover:bg-darkBg text-brown-soft cursor-pointer min-w-[28px] flex items-center justify-center"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-sans font-bold px-2 text-brown dark:text-ivory">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                            className="p-1 hover:bg-ivory dark:hover:bg-darkBg text-brown-soft cursor-pointer min-w-[28px] flex items-center justify-center"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => saveForLater(item.id, item.color)}
                            className="p-1.5 rounded-full text-brown-soft hover:bg-cream dark:hover:bg-darkSurface hover:text-blush-deep transition-all cursor-pointer"
                            title="Save for later"
                          >
                            <Heart className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => removeItem(item.id, item.color)}
                            className="p-1.5 rounded-full text-brown-soft hover:bg-cream dark:hover:bg-darkSurface hover:text-red-500 transition-all cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer summary */}
            {items.length > 0 && (
              <div className="p-6 border-t border-beige/65 dark:border-beige/10 bg-ivory/40 dark:bg-darkBg/30 flex flex-col gap-4">
                
                {/* Coupon Code Row */}
                {!coupon ? (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative flex-grow">
                      <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-soft/60" />
                      <input
                        type="text"
                        placeholder="Coupon code (COZY10)"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-cream dark:bg-darkSurface border border-beige dark:border-beige/25 rounded-full font-sans text-xs text-charcoal dark:text-cream focus:outline-none focus:ring-1 focus:ring-blush focus:border-transparent min-h-[38px]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="px-4 py-2 bg-sage hover:bg-sage-deep text-white text-xs font-semibold rounded-full flex items-center justify-center min-h-[38px] disabled:opacity-50 cursor-pointer"
                    >
                      {couponLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Apply'}
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between p-2.5 bg-sage/15 border border-sage/35 rounded-2xl">
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-sage-deep" />
                      <span className="text-xs font-semibold font-sans text-sage-deep dark:text-sage">
                        Active: {coupon.code}
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {couponError && (
                  <span className="text-[11px] text-red-500 font-sans font-medium">
                    {couponError}
                  </span>
                )}
                {couponSuccess && (
                  <span className="text-[11px] text-sage-deep dark:text-sage font-sans font-medium">
                    {couponSuccess}
                  </span>
                )}

                {/* Summary Lines */}
                <div className="flex flex-col gap-1.5 text-sm font-sans text-brown dark:text-darkText">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatPrice(getSubtotal(), currency, rates)}</span>
                  </div>
                  {coupon && (
                    <div className="flex justify-between text-sage-deep dark:text-sage">
                      <span>Discount</span>
                      <span>-{formatPrice(getDiscountAmount(), currency, rates)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      {getShippingAmount() === 0 
                        ? 'Free' 
                        : formatPrice(getShippingAmount(), currency, rates)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base border-t border-beige/65 dark:border-beige/10 pt-2.5 mt-1">
                    <span>Total</span>
                    <span>{formatPrice(getTotal(), currency, rates)}</span>
                  </div>
                </div>

                {/* Proceed Checkout */}
                <button
                  onClick={handleCheckout}
                  className="w-full py-3.5 bg-blush text-charcoal hover:bg-blush-deep rounded-full font-sans font-bold text-sm tracking-wider flex items-center justify-center transition-all duration-300 shadow-sm cursor-pointer active:scale-[0.98] min-h-[48px]"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
