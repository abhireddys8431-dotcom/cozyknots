import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Trash2, Heart, ShoppingBag, Plus, Minus, Tag, X, ChevronRight, Truck } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useUiStore } from '../store/uiStore';
import { formatPrice } from '../lib/helpers';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export const Cart = () => {
  const navigate = useNavigate();
  const { 
    items, 
    updateQuantity, 
    removeItem, 
    saveForLater, 
    coupon, 
    couponError, 
    couponSuccess, 
    couponLoading, 
    applyCoupon, 
    removeCoupon,
    getSubtotal, 
    getDiscountAmount, 
    getShippingAmount, 
    getTotal 
  } = useCartStore();

  const { currency, rates, addToast } = useUiStore();
  const [couponCode, setCouponCode] = useState('');

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const shipping = getShippingAmount();
  const total = getTotal();

  const freeShippingThreshold = 75;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    await applyCoupon(couponCode);
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponCode('');
    addToast("Coupon removed", "success");
  };

  const handleSaveForLater = (id, color, name) => {
    saveForLater(id, color);
    addToast(`${name} saved to wishlist!`, 'success');
  };

  const handleRemoveItem = (id, color, name) => {
    removeItem(id, color);
    addToast(`${name} removed from cart`, 'info');
  };

  if (items.length === 0) {
    return (
      <>
        <Helmet>
          <title>Your Cozy Cart — CozyKnots</title>
        </Helmet>
        <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-24 px-4">
          <div className="max-w-md mx-auto text-center flex flex-col items-center gap-6 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-8 sm:p-12 rounded-[32px] shadow-sm">
            <div className="p-4 bg-blush/20 text-blush-deep dark:bg-blush-deep/20 dark:text-blush rounded-full">
              <ShoppingBag className="w-12 h-12" />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-brown dark:text-ivory">
              Your cart is empty
            </h1>
            <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
              Looks like you haven't added any handcrafted cozy knots to your cart yet. Explore our unique collections to find your perfect match.
            </p>
            <Link to="/shop" className="w-full">
              <Button variant="primary" className="w-full py-3">
                Explore Collection
              </Button>
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Your Cozy Cart — CozyKnots</title>
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory mb-8">
            Your Cozy Cart
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Items List & Free Shipping Progress */}
            <div className="lg:col-span-8 flex flex-col gap-6 w-full">
              
              {/* Shipping Target Meter */}
              <div className="bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-5 rounded-2xl shadow-sm flex flex-col gap-3">
                <div className="flex items-center gap-2 text-brown dark:text-ivory">
                  <Truck className="w-5 h-5 text-sage-deep dark:text-sage" />
                  <span className="font-sans text-sm font-bold">
                    {subtotal >= freeShippingThreshold ? (
                      <span className="text-sage-deep dark:text-sage">Congratulations! You've unlocked FREE SHIPPING!</span>
                    ) : (
                      <>
                        You are only <span className="text-blush-deep dark:text-blush">${amountToFreeShipping.toFixed(2)}</span> away from <span className="font-bold">FREE SHIPPING</span>!
                      </>
                    )}
                  </span>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full h-2 bg-cream dark:bg-darkBg rounded-full overflow-hidden border border-beige/20 dark:border-beige/5">
                  <div 
                    className="bg-sage h-full rounded-full transition-all duration-500"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
                {subtotal < freeShippingThreshold && (
                  <Link 
                    to="/shop" 
                    className="text-xs font-sans font-bold text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream underline self-start"
                  >
                    Add more items to unlock
                  </Link>
                )}
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-4">
                {items.map((item) => {
                  const itemSubtotal = item.price * item.quantity;
                  return (
                    <div 
                      key={`${item.id}-${item.color}`}
                      className="flex flex-col sm:flex-row items-center gap-4 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-4 rounded-2xl shadow-sm w-full"
                    >
                      {/* Image */}
                      <div className="w-24 h-24 rounded-xl overflow-hidden bg-cream dark:bg-darkBg flex-shrink-0">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-grow w-full flex flex-col justify-between py-1">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                          <div>
                            <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
                              {item.category}
                            </span>
                            <Link to={`/product/${item.id}`} className="block">
                              <h3 className="font-serif text-base font-semibold text-brown hover:text-blush-deep dark:text-ivory dark:hover:text-blush transition-colors line-clamp-1">
                                {item.name}
                              </h3>
                            </Link>
                            <span className="text-xs font-sans text-brown-soft dark:text-darkText/80 block mt-0.5">
                              Color: <span className="font-semibold text-brown dark:text-ivory">{item.color}</span>
                            </span>
                          </div>
                          <span className="font-sans font-bold text-sm text-brown dark:text-ivory sm:text-right">
                            {formatPrice(item.price, currency, rates)}
                          </span>
                        </div>

                        {/* Bottom Actions Row */}
                        <div className="flex justify-between items-center mt-4 pt-3 border-t border-beige/35 dark:border-beige/5">
                          {/* Quantity Selector */}
                          <div className="flex items-center border border-beige dark:border-beige/20 rounded-full bg-cream dark:bg-darkBg overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                              className="p-1.5 hover:bg-ivory dark:hover:bg-darkSurface text-brown-soft cursor-pointer min-w-[32px] flex items-center justify-center border-none bg-transparent"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-sans font-bold px-2.5 text-brown dark:text-ivory">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                              className="p-1.5 hover:bg-ivory dark:hover:bg-darkSurface text-brown-soft cursor-pointer min-w-[32px] flex items-center justify-center border-none bg-transparent"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Quick buttons */}
                          <div className="flex gap-3 text-xs font-sans font-bold">
                            <button
                              onClick={() => handleSaveForLater(item.id, item.color, item.name)}
                              className="flex items-center gap-1 text-brown-soft hover:text-blush-deep dark:text-darkText dark:hover:text-blush cursor-pointer border-none bg-transparent p-0"
                            >
                              <Heart className="w-4 h-4" /> Save
                            </button>
                            <button
                              onClick={() => handleRemoveItem(item.id, item.color, item.name)}
                              className="flex items-center gap-1 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 cursor-pointer border-none bg-transparent p-0"
                            >
                              <Trash2 className="w-4 h-4" /> Remove
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-4 w-full">
              <div className="bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm flex flex-col gap-6">
                <h2 className="font-serif text-lg font-semibold text-brown dark:text-ivory">
                  Order Summary
                </h2>

                {/* Pricing summary list */}
                <div className="flex flex-col gap-3 text-sm font-sans">
                  <div className="flex justify-between text-brown-soft dark:text-darkText">
                    <span>Subtotal</span>
                    <span className="font-semibold text-brown dark:text-ivory">
                      {formatPrice(subtotal, currency, rates)}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-sage-deep dark:text-sage font-medium">
                      <span className="flex items-center gap-1">
                        <Tag className="w-4 h-4" /> Coupon ({coupon?.code})
                      </span>
                      <span>
                        -{formatPrice(discount, currency, rates)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-brown-soft dark:text-darkText">
                    <span>Shipping</span>
                    <span className="font-semibold text-brown dark:text-ivory">
                      {shipping === 0 ? 'FREE' : formatPrice(shipping, currency, rates)}
                    </span>
                  </div>

                  <div className="w-full h-px bg-beige/65 dark:bg-beige/10 my-2" />

                  <div className="flex justify-between text-base font-bold text-brown dark:text-ivory">
                    <span>Total</span>
                    <span>
                      {formatPrice(total, currency, rates)}
                    </span>
                  </div>
                </div>

                {/* Coupon input */}
                <form onSubmit={handleApplyCoupon} className="flex flex-col gap-2">
                  <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider">
                    Coupon Code
                  </span>
                  
                  {coupon ? (
                    <div className="flex items-center justify-between bg-sage/10 dark:bg-sage-deep/10 border border-sage/35 text-sage-deep dark:text-sage px-3 py-2.5 rounded-xl text-xs font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-4 h-4" /> Code {coupon.code} Applied
                      </span>
                      <button 
                        type="button" 
                        onClick={handleRemoveCoupon}
                        className="p-0.5 rounded-full hover:bg-sage/20 dark:hover:bg-sage-deep/20 cursor-pointer border-none bg-transparent"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. COZY10"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="flex-grow px-3 py-2 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-xl font-sans text-xs text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all"
                      />
                      <Button
                        type="submit"
                        isLoading={couponLoading}
                        variant="secondary"
                        className="text-xs py-2 px-4 whitespace-nowrap font-bold"
                      >
                        Apply
                      </Button>
                    </div>
                  )}

                  {couponError && (
                    <span className="text-[10px] font-sans font-semibold text-red-500 mt-1">
                      {couponError}
                    </span>
                  )}
                  {couponSuccess && (
                    <span className="text-[10px] font-sans font-semibold text-sage-deep dark:text-sage mt-1">
                      {couponSuccess}
                    </span>
                  )}
                </form>

                {/* Checkout Button */}
                <Button
                  onClick={() => navigate('/checkout')}
                  variant="primary"
                  className="w-full py-3.5 flex items-center justify-center gap-2 mt-2 shadow-sm font-semibold"
                >
                  Proceed to Checkout <ChevronRight className="w-4 h-4" />
                </Button>

                <div className="text-[10px] font-sans text-brown-soft/60 dark:text-darkText/40 text-center leading-relaxed mt-2">
                  Free shipping over $75. Taxes calculated at checkout. Security guaranteed.
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </>
  );
};

export default Cart;
