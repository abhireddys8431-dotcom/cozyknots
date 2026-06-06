import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, CreditCard, ShieldCheck, ShoppingBag, Truck, Lock, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useUiStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { formatPrice } from '../lib/helpers';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { currency, rates, addToast } = useUiStore();
  const { 
    items, 
    clearCart, 
    getSubtotal, 
    getDiscountAmount, 
    getShippingAmount, 
    getTotal 
  } = useCartStore();

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const shipping = getShippingAmount();
  const total = getTotal();

  // Redirect if cart is empty
  React.useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [items, navigate]);

  const [step, setStep] = useState(1); // 1 = Shipping, 2 = Payment
  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // default to razorpay
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [shippingDetails, setShippingDetails] = useState({
    name: user?.user_metadata?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: ''
  });

  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvc: ''
  });

  const [formErrors, setFormErrors] = useState({});

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setShippingDetails(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePaymentChange = (e) => {
    let { name, value } = e.target;
    
    // Format card number with spaces (1234 5678 1234 5678)
    if (name === 'cardNumber') {
      value = value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
      if (value.length > 19) return; // limit to 16 digits + 3 spaces
    }

    // Format expiry date (MM/YY)
    if (name === 'cardExpiry') {
      value = value.replace(/\D/g, '');
      if (value.length > 2) {
        value = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
      }
      if (value.length > 5) return;
    }

    // Format CVC
    if (name === 'cardCvc') {
      value = value.replace(/\D/g, '');
      if (value.length > 4) return;
    }

    setPaymentDetails(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateShipping = () => {
    const errors = {};
    if (!shippingDetails.name.trim()) errors.name = 'Full name is required';
    if (!shippingDetails.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(shippingDetails.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!shippingDetails.address.trim()) errors.address = 'Street address is required';
    if (!shippingDetails.city.trim()) errors.city = 'City is required';
    if (!shippingDetails.state.trim()) errors.state = 'State/Region is required';
    if (!shippingDetails.postalCode.trim()) errors.postalCode = 'Postal code is required';
    if (!shippingDetails.phone.trim()) errors.phone = 'Phone number is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePayment = () => {
    if (paymentMethod === 'cod' || paymentMethod === 'razorpay') return true;
    const errors = {};
    const cleanCard = paymentDetails.cardNumber.replace(/\s/g, '');
    if (cleanCard.length < 15) errors.cardNumber = 'Enter a valid card number';
    if (!paymentDetails.cardName.trim()) errors.cardName = 'Cardholder name is required';
    if (paymentDetails.cardExpiry.length < 5) errors.cardExpiry = 'Enter expiry date MM/YY';
    if (paymentDetails.cardCvc.length < 3) errors.cardCvc = 'Enter valid CVC';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (validateShipping()) {
      setStep(2);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!validatePayment()) return;

    setSubmitting(true);
    
    // Generate order document (id is omitted for live database insertions to let Supabase autogenerate UUID)
    const orderData = {
      user_id: user?.id || null,
      email: shippingDetails.email,
      items: items,
      subtotal: subtotal,
      discount: discount,
      shipping: shipping,
      total: total,
      address: shippingDetails,
      status: 'placed',
      created_at: new Date().toISOString()
    };

    if (paymentMethod === 'razorpay') {
      const loaded = await loadRazorpay();
      if (!loaded) {
        addToast("Failed to load Razorpay Checkout SDK. Please check your internet connection.", "error");
        setSubmitting(false);
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_mockKey12345',
        amount: Math.round(total * 83.25 * 100), // Convert total USD to paise/cents equivalent (since base store total is stored in base currency units). Wait, let's calculate amount correctly. If total is already converted or if it is base total, wait, formatPrice expects base USD total and rates. If rates are used, the actual local price in INR is total * (rates['INR'] || 83.25). Let's convert correctly:
        // Wait, if currency === 'INR', let's use:
        // amount: Math.round(total * (rates['INR'] || 83.25) * 100) if base total is USD, or if total is already localized?
        // Wait, total is in base USD. Yes, cartStore calculates getSubtotal() in base currency (USD).
        // So the amount in INR paise should be: Math.round(total * (rates['INR'] || 83.25) * 100).
        // Let's use that! It makes it perfectly match the displayed INR price.
        amount: Math.round(total * (rates['INR'] || 83.25) * 100),
        currency: 'INR',
        name: "CozyKnots",
        description: "Handcrafted Crochet Order",
        image: "https://images.unsplash.com/photo-1584992772348-8ec94cd1a73e?w=100",
        prefill: {
          name: shippingDetails.name,
          email: shippingDetails.email,
          contact: shippingDetails.phone,
        },
        theme: {
          color: "#e29578",
        },
        handler: async function (response) {
          const paymentId = response.razorpay_payment_id;
          const finalizedOrder = { ...orderData, payment_id: paymentId };

          if (isMockSupabase) {
            const orderId = `CK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
            const mockOrderData = { id: orderId, ...finalizedOrder };
            const currentOrders = JSON.parse(localStorage.getItem('cozyknots_orders') || '[]');
            localStorage.setItem('cozyknots_orders', JSON.stringify([mockOrderData, ...currentOrders]));
            
            clearCart();
            addToast("Payment successful! Order placed.", "success");
            setSubmitting(false);
            navigate(`/checkout/success/${orderId}`);
            return;
          }

          try {
            const { data, error } = await supabase
              .from('orders')
              .insert([finalizedOrder])
              .select('id')
              .single();

            if (error) throw error;

            clearCart();
            addToast("Payment successful! Order placed.", "success");
            navigate(`/checkout/success/${data.id}`);
          } catch (err) {
            console.error(err);
            addToast("Failed to record order in database. Contact support.", "error");
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: function () {
            addToast("Payment window closed.", "info");
            setSubmitting(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      return;
    }

    if (isMockSupabase) {
      const orderId = `CK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
      const mockOrderData = { id: orderId, ...orderData };
      const currentOrders = JSON.parse(localStorage.getItem('cozyknots_orders') || '[]');
      localStorage.setItem('cozyknots_orders', JSON.stringify([mockOrderData, ...currentOrders]));
      
      clearCart();
      addToast("Order placed successfully!", "success");
      setSubmitting(false);
      navigate(`/checkout/success/${orderId}`);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('orders')
        .insert([orderData])
        .select('id')
        .single();

      if (error) throw error;

      clearCart();
      addToast("Order placed successfully!", "success");
      navigate(`/checkout/success/${data.id}`);
    } catch (err) {
      console.error(err);
      addToast("Failed to record order in database. Contact support.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Identify Card Brand for visual appeal
  const getCardBrand = () => {
    const num = paymentDetails.cardNumber.replace(/\s/g, '');
    if (num.startsWith('4')) return 'Visa';
    if (num.startsWith('5')) return 'Mastercard';
    if (num.startsWith('3')) return 'Amex';
    return 'Generic';
  };

  if (items.length === 0) return null;

  return (
    <>
      <Helmet>
        <title>Secure Checkout — CozyKnots</title>
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Back button */}
          <Link
            to="/cart"
            className="flex items-center gap-1.5 text-sm font-sans font-semibold text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream mb-8 cursor-pointer underline"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Cart
          </Link>

          {/* Steps Indicator */}
          <div className="flex items-center gap-4 border-b border-beige/60 dark:border-beige/10 pb-6 mb-10 max-w-lg">
            <button 
              onClick={() => step === 2 && setStep(1)}
              className={`flex items-center gap-2 font-serif text-base font-bold cursor-pointer border-none bg-transparent ${
                step === 1 ? 'text-blush-deep dark:text-blush' : 'text-brown-soft dark:text-darkText/60'
              }`}
            >
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-cream border ${
                step === 1 ? 'bg-blush-deep border-blush-deep' : 'bg-beige/60 border-beige dark:bg-darkSurface dark:border-beige/15'
              }`}>1</span>
              Shipping
            </button>
            <div className="w-12 h-px bg-beige dark:bg-beige/20" />
            <div className={`flex items-center gap-2 font-serif text-base font-bold ${
              step === 2 ? 'text-blush-deep dark:text-blush' : 'text-brown-soft dark:text-darkText/60'
            }`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-cream border ${
                step === 2 ? 'bg-blush-deep border-blush-deep' : 'bg-beige/60 border-beige dark:bg-darkSurface dark:border-beige/15'
              }`}>2</span>
              Payment
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Left Column: Flow Screens */}
            <div className="lg:col-span-7 w-full bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm">
              
              {step === 1 ? (
                /* Step 1: Shipping Details Form */
                <form onSubmit={handleShippingSubmit} className="flex flex-col gap-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Truck className="w-5 h-5 text-brown dark:text-ivory" />
                    <h2 className="font-serif text-lg font-semibold text-brown dark:text-ivory">
                      Shipping Information
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      name="name"
                      required
                      value={shippingDetails.name}
                      onChange={handleShippingChange}
                      error={formErrors.name}
                      placeholder="e.g. Eleanor Vance"
                    />
                    <Input
                      label="Email Address"
                      name="email"
                      type="email"
                      required
                      value={shippingDetails.email}
                      onChange={handleShippingChange}
                      error={formErrors.email}
                      placeholder="e.g. eleanor@example.com"
                    />
                  </div>

                  <Input
                    label="Street Address"
                    name="address"
                    required
                    value={shippingDetails.address}
                    onChange={handleShippingChange}
                    error={formErrors.address}
                    placeholder="e.g. 123 Cozy Lane, Apt 4B"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="City"
                      name="city"
                      required
                      value={shippingDetails.city}
                      onChange={handleShippingChange}
                      error={formErrors.city}
                      placeholder="e.g. Seattle"
                    />
                    <Input
                      label="State / Region"
                      name="state"
                      required
                      value={shippingDetails.state}
                      onChange={handleShippingChange}
                      error={formErrors.state}
                      placeholder="e.g. WA"
                    />
                    <Input
                      label="Postal Code"
                      name="postalCode"
                      required
                      value={shippingDetails.postalCode}
                      onChange={handleShippingChange}
                      error={formErrors.postalCode}
                      placeholder="98101"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-sans font-medium text-brown dark:text-darkText">
                        Country
                      </label>
                      <select
                        name="country"
                        value={shippingDetails.country}
                        onChange={handleShippingChange}
                        className="w-full px-4 py-2.5 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-2xl font-sans text-sm text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all duration-300"
                      >
                        <option>United States</option>
                        <option>Canada</option>
                        <option>United Kingdom</option>
                        <option>Spain</option>
                        <option>India</option>
                      </select>
                    </div>

                    <Input
                      label="Phone Number"
                      name="phone"
                      required
                      value={shippingDetails.phone}
                      onChange={handleShippingChange}
                      error={formErrors.phone}
                      placeholder="206-555-0199"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    className="py-3 mt-4 flex items-center justify-center gap-1.5"
                  >
                    Continue to Payment <ArrowLeft className="w-4 h-4 rotate-180" />
                  </Button>
                </form>
              ) : (
                /* Step 2: Payment Details Form */
                <form onSubmit={handlePaymentSubmit} className="flex flex-col gap-5">
                  
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-brown dark:text-ivory" />
                      <h2 className="font-serif text-lg font-semibold text-brown dark:text-ivory">
                        Payment Selection
                      </h2>
                    </div>
                    <span className="flex items-center gap-1 text-[10px] font-sans font-bold text-sage-deep dark:text-sage uppercase tracking-wider bg-sage/10 px-2 py-0.5 rounded-md">
                      <Lock className="w-3 h-3" /> Secure
                    </span>
                  </div>

                  {/* Payment selector tabs */}
                  <div className="flex gap-2 mb-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => { setPaymentMethod('card'); setFormErrors({}); }}
                      className={`flex-1 py-2.5 rounded-2xl text-[10px] sm:text-xs font-bold font-sans border transition-all cursor-pointer ${
                        paymentMethod === 'card' 
                          ? 'bg-blush border-blush text-charcoal' 
                          : 'border-beige text-brown hover:bg-cream dark:text-darkText dark:border-beige/15 dark:hover:bg-darkBg bg-transparent'
                      }`}
                    >
                      Credit Card
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPaymentMethod('razorpay'); setFormErrors({}); }}
                      className={`flex-1 py-2.5 rounded-2xl text-[10px] sm:text-xs font-bold font-sans border transition-all cursor-pointer ${
                        paymentMethod === 'razorpay' 
                          ? 'bg-blush border-blush text-charcoal' 
                          : 'border-beige text-brown hover:bg-cream dark:text-darkText dark:border-beige/15 dark:hover:bg-darkBg bg-transparent'
                      }`}
                    >
                      Razorpay (UPI)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPaymentMethod('cod'); setFormErrors({}); }}
                      className={`flex-1 py-2.5 rounded-2xl text-[10px] sm:text-xs font-bold font-sans border transition-all cursor-pointer ${
                        paymentMethod === 'cod' 
                          ? 'bg-blush border-blush text-charcoal' 
                          : 'border-beige text-brown hover:bg-cream dark:text-darkText dark:border-beige/15 dark:hover:bg-darkBg bg-transparent'
                      }`}
                    >
                      Cash on Delivery (COD)
                    </button>
                  </div>

                  {paymentMethod === 'card' ? (
                    <>
                      {/* Credit Card Graphic Mockup */}
                      <div className="relative w-full h-44 rounded-2xl bg-gradient-to-br from-brown to-[#5C4033] dark:from-[#3E2723] dark:to-charcoal text-cream p-6 flex flex-col justify-between shadow-md overflow-hidden border border-white/10">
                        <div className="flex justify-between items-start">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-sans text-white/60 tracking-widest uppercase">COZYKNOTS CLUB</span>
                            <span className="font-serif text-base font-bold italic mt-0.5">Handcrafted Card</span>
                          </div>
                          
                          {/* Chip / Brand Indicator */}
                          <span className="font-sans text-xs font-bold bg-white/20 px-2.5 py-1 rounded-md">
                            {getCardBrand()}
                          </span>
                        </div>

                        <div>
                          {/* Card number display */}
                          <span className="font-mono text-lg tracking-widest block text-white/95">
                            {paymentDetails.cardNumber || '•••• •••• •••• ••••'}
                          </span>
                        </div>

                        <div className="flex justify-between items-end text-xs">
                          <div className="flex flex-col">
                            <span className="text-[8px] text-white/50 uppercase tracking-wider">Cardholder</span>
                            <span className="font-sans font-semibold truncate max-w-[150px]">
                              {paymentDetails.cardName || 'YOUR FULL NAME'}
                            </span>
                          </div>
                          <div className="flex gap-4">
                            <div className="flex flex-col">
                              <span className="text-[8px] text-white/50 uppercase tracking-wider">Expires</span>
                              <span className="font-mono font-semibold">
                                {paymentDetails.cardExpiry || 'MM/YY'}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[8px] text-white/50 uppercase tracking-wider">CVC</span>
                              <span className="font-mono font-semibold">
                                {paymentDetails.cardCvc || '•••'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Inputs */}
                      <Input
                        label="Card Number"
                        name="cardNumber"
                        required
                        value={paymentDetails.cardNumber}
                        onChange={handlePaymentChange}
                        error={formErrors.cardNumber}
                        placeholder="4242 4242 4242 4242"
                      />

                      <Input
                        label="Cardholder Name"
                        name="cardName"
                        required
                        value={paymentDetails.cardName}
                        onChange={handlePaymentChange}
                        error={formErrors.cardName}
                        placeholder="e.g. Eleanor Vance"
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          label="Expiry Date (MM/YY)"
                          name="cardExpiry"
                          required
                          value={paymentDetails.cardExpiry}
                          onChange={handlePaymentChange}
                          error={formErrors.cardExpiry}
                          placeholder="12/28"
                        />
                        <Input
                          label="Security Code (CVC)"
                          name="cardCvc"
                          type="password"
                          required
                          value={paymentDetails.cardCvc}
                          onChange={handlePaymentChange}
                          error={formErrors.cardCvc}
                          placeholder="123"
                        />
                      </div>

                      <div className="flex items-start gap-2 text-xs font-sans text-brown-soft dark:text-darkText/60 leading-normal mt-2">
                        <ShieldCheck className="w-5 h-5 text-sage-deep dark:text-sage flex-shrink-0" />
                        <span>
                          Your transaction is securely encrypted. Card information is never saved on our servers. You can use standard Stripe test cards like <span className="font-bold">4242 4242 4242 4242</span>.
                        </span>
                      </div>
                    </>
                  ) : paymentMethod === 'razorpay' ? (
                    <div className="bg-[#0b1426] border border-blue-500/20 p-6 rounded-2xl flex flex-col gap-4 text-left text-[#f1f3f6]">
                      <div className="flex justify-between items-center border-b border-white/10 pb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-base">R</div>
                          <div>
                            <h3 className="font-serif text-sm font-bold text-white">Razorpay Secure</h3>
                            <span className="text-[9px] font-sans text-white/50 block">UPI, Netbanking, Wallets</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-sans font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-md">Sandbox Mode</span>
                      </div>
                      
                      <div className="text-sm font-sans text-white/95 font-semibold py-1 flex items-center gap-1.5">
                        ⚡ Direct App Redirection
                      </div>
                      <div className="text-[11px] font-sans text-white/70 leading-relaxed">
                        You will be redirected directly to your preferred UPI app (Google Pay, PhonePe, Paytm, etc.) to authorize this payment. No manual UPI ID required!
                      </div>
                      
                      <div className="text-[10px] font-sans text-white/45 leading-relaxed border-t border-white/5 pt-3">
                        No real payment cards or funds are required. Click Place Order to initiate the Razorpay Sandbox redirection simulation.
                      </div>
                    </div>
                  ) : (
                    <div className="bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 p-6 rounded-2xl flex flex-col gap-4 text-center">
                      <div className="p-3 bg-sage/10 text-sage-deep dark:bg-sage-deep/15 dark:text-sage rounded-full w-fit mx-auto">
                        <Truck className="w-8 h-8" />
                      </div>
                      <h3 className="font-serif text-base font-semibold text-brown dark:text-ivory">Pay Cash on Delivery</h3>
                      <p className="font-sans text-xs text-brown-soft dark:text-darkText leading-relaxed">
                        No credit card required. You will pay our courier partner in cash when your handmade crochet package arrives at your shipping address.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 mt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(1)}
                      className="py-3 px-6 text-xs font-bold"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      isLoading={submitting}
                      variant="primary"
                      className="flex-grow py-3 text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Lock className="w-3.5 h-3.5" /> Place Order ({formatPrice(total, currency, rates)})
                    </Button>
                  </div>

                </form>
              )}

            </div>

            {/* Right Column: Order Summary Review */}
            <div className="lg:col-span-5 w-full bg-ivory/50 dark:bg-darkSurface/30 border border-beige/40 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm flex flex-col gap-6">
              <h2 className="font-serif text-lg font-semibold text-brown dark:text-ivory flex items-center gap-1.5 border-b border-beige/50 dark:border-beige/10 pb-4">
                <ShoppingBag className="w-4.5 h-4.5" /> Order Summary
              </h2>

              {/* Items List */}
              <div className="flex flex-col gap-3.5 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={`${item.id}-${item.color}`} className="flex justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-cream dark:bg-darkBg flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-serif text-xs font-semibold text-brown dark:text-ivory line-clamp-1">{item.name}</h4>
                        <span className="text-[10px] font-sans text-brown-soft dark:text-darkText/60 block mt-0.5">
                          Color: {item.color} • Qty: {item.quantity}
                        </span>
                      </div>
                    </div>
                    <span className="font-sans font-bold text-xs text-brown dark:text-ivory">
                      {formatPrice(item.price * item.quantity, currency, rates)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="w-full h-px bg-beige/65 dark:bg-beige/10" />

              {/* Totals */}
              <div className="flex flex-col gap-2.5 text-xs font-sans">
                <div className="flex justify-between text-brown-soft dark:text-darkText">
                  <span>Subtotal</span>
                  <span className="font-semibold text-brown dark:text-ivory">{formatPrice(subtotal, currency, rates)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sage-deep dark:text-sage font-medium">
                    <span>Discount</span>
                    <span>-{formatPrice(discount, currency, rates)}</span>
                  </div>
                )}
                <div className="flex justify-between text-brown-soft dark:text-darkText">
                  <span>Shipping</span>
                  <span className="font-semibold text-brown dark:text-ivory">{shipping === 0 ? 'FREE' : formatPrice(shipping, currency, rates)}</span>
                </div>
                
                <div className="w-full h-px bg-beige/40 dark:bg-beige/5 my-1" />

                <div className="flex justify-between text-sm font-bold text-brown dark:text-ivory">
                  <span>Total</span>
                  <span>{formatPrice(total, currency, rates)}</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </>
  );
};

export default Checkout;
