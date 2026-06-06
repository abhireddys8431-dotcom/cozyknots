import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Sparkles, Calendar, Heart, FileText, CheckCircle2, ChevronRight, MessageSquare, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const CustomOrder = () => {
  const { user } = useAuthStore();
  const { addToast } = useUiStore();
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);

  // Form states
  const [category, setCategory] = useState('bags');
  const [description, setDescription] = useState('');
  const [yarn, setYarn] = useState('Cotton');
  const [colors, setColors] = useState('');
  const [urgency, setUrgency] = useState('normal');
  const [budget, setBudget] = useState('$50 - $100');
  const [errors, setErrors] = useState({});

  const categories = [
    { id: 'bags', label: 'Bags & Totes', desc: 'Market totes, crossbodies, purses' },
    { id: 'blankets', label: 'Baby Blankets', desc: 'Nursery accents, throw blankets' },
    { id: 'toys', label: 'Plush Toys', desc: 'Amigurumi animals, baby dolls' },
    { id: 'home decor', label: 'Home Decor', desc: 'Coasters, cushion covers, garlands' },
    { id: 'accessories', label: 'Accessories', desc: 'Headbands, scrunchies, shawls' }
  ];

  const handleCategorySelect = (id) => {
    setCategory(id);
  };

  const handleDescriptionChange = (e) => {
    setDescription(e.target.value);
    if (errors.description) {
      setErrors(prev => ({ ...prev, description: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!description.trim()) errs.description = 'Please describe your request in detail';
    if (description.trim().length < 20) errs.description = 'Please provide a more detailed description (minimum 20 characters)';
    if (!colors.trim()) errs.colors = 'Please enter your preferred colors';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    
    // Generate custom order ID (Format: CK-CUST-XXXXXX)
    const customId = `CK-CUST-${Math.floor(100000 + Math.random() * 900000)}`;

    const preferences = {
      yarn,
      colors: colors.trim(),
      urgency,
      budget
    };

    const orderData = {
      id: customId,
      user_id: user?.id || null,
      category,
      description: description.trim(),
      preferences: preferences,
      status: 'new',
      created_at: new Date().toISOString()
    };

    if (isMockSupabase) {
      setTimeout(() => {
        // Save mock custom order in local storage
        const currentCustomOrders = JSON.parse(localStorage.getItem('cozyknots_custom_orders') || '[]');
        localStorage.setItem('cozyknots_custom_orders', JSON.stringify([orderData, ...currentCustomOrders]));
        
        addToast("Custom order request submitted!", "success");
        setSubmittedId(customId);
        setSubmitting(false);
      }, 1200);
      return;
    }

    try {
      const { error } = await supabase
        .from('custom_orders')
        .insert([orderData]);

      if (error) throw error;

      addToast("Custom order request submitted!", "success");
      setSubmittedId(customId);
    } catch (err) {
      console.error(err);
      addToast("Failed to submit request", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="w-full bg-cream dark:bg-darkBg py-20 px-4">
        <div className="max-w-md mx-auto text-center flex flex-col items-center gap-6 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-8 sm:p-12 rounded-[32px] shadow-sm">
          <div className="p-4 bg-sage/10 text-sage-deep dark:bg-sage-deep/15 dark:text-sage rounded-full">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-brown dark:text-ivory">
            Request Submitted!
          </h1>
          <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
            Thank you for requesting a custom creation. Our artisans will review your details and respond with a quote within 24–48 hours at your account email.
          </p>
          
          <div className="bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 py-3.5 px-6 rounded-2xl w-full text-center">
            <span className="block text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase">Request Reference ID</span>
            <span className="font-mono font-bold text-base text-brown dark:text-ivory">{submittedId}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
            <Link to="/shop" className="w-full">
              <Button variant="primary" className="w-full py-2.5 text-xs font-bold shadow-sm">
                Shop Collection
              </Button>
            </Link>
            {user ? (
              <Link to="/account/custom-orders" className="w-full">
                <Button variant="outline" className="w-full py-2.5 text-xs font-bold">
                  Track Requests
                </Button>
              </Link>
            ) : (
              <Link to="/auth/login" className="w-full">
                <Button variant="outline" className="w-full py-2.5 text-xs font-bold">
                  Login to Track
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Request Custom Crochet Design — CozyKnots</title>
        <meta name="description" content="Collaborate with our crochet artisans to design custom-made crochet market bags, blankets, plush amigurumi toys, and accessories." />
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center mb-12 max-w-xl mx-auto">
            <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
              Bespoke Designs
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory mt-2">
              Request a Custom Crochet Creation
            </h1>
            <div className="w-24 h-1 bg-blush mx-auto mt-4 rounded-full" />
            <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed mt-4">
              Can't find exactly what you're looking for? Let our artisans spin your vision into reality. Submit the form below, and we'll send you a custom design quote.
            </p>
          </div>

          {!user && (
            <div className="max-w-4xl mx-auto mb-8 bg-blush/20 border border-blush/50 dark:bg-blush-deep/10 dark:border-blush-deep/20 p-4 rounded-2xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-blush-deep dark:text-blush flex-shrink-0" />
              <p className="text-xs font-sans text-brown dark:text-darkText leading-normal">
                You are submitting as a guest. We highly recommend <Link to="/auth/login" className="font-bold underline hover:text-blush-deep dark:hover:text-blush">logging in</Link> first so you can easily track and manage this request in your customer dashboard.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-5xl mx-auto items-start">
            
            {/* Left Side: Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-8 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm flex flex-col gap-6 w-full">
              
              {/* Category selector */}
              <div>
                <label className="text-sm font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider block mb-3">
                  1. Choose Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategorySelect(cat.id)}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center transition-all cursor-pointer bg-cream dark:bg-darkBg min-h-[96px] ${
                        category === cat.id
                          ? 'border-blush-deep ring-2 ring-blush-deep/20 dark:border-blush dark:ring-blush/20'
                          : 'border-beige hover:border-beige/80 dark:border-beige/15 dark:hover:border-beige/30'
                      }`}
                    >
                      <span className="text-xs font-serif font-bold text-brown dark:text-ivory">{cat.label}</span>
                      <span className="text-[9px] font-sans text-brown-soft dark:text-darkText/60 mt-1 leading-normal">{cat.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Description details */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider block">
                  2. Design Details & Requirements
                </label>
                <textarea
                  required
                  rows={5}
                  value={description}
                  onChange={handleDescriptionChange}
                  placeholder="Describe your vision (sizing details, care needs, particular design elements, custom requests)..."
                  className={`w-full px-4 py-3 bg-cream dark:bg-darkBg border rounded-2xl font-sans text-sm text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all duration-300 min-h-[120px] ${
                    errors.description ? 'border-red-500' : 'border-beige dark:border-beige/20'
                  }`}
                />
                {errors.description && (
                  <span className="text-[10px] font-sans font-bold text-red-500">{errors.description}</span>
                )}
              </div>

              {/* Preferences Fields */}
              <div>
                <label className="text-sm font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider block mb-4">
                  3. Color & Material Preferences
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Colors */}
                  <Input
                    label="Color Theme"
                    required
                    value={colors}
                    onChange={(e) => {
                      setColors(e.target.value);
                      if (errors.colors) setErrors(prev => ({ ...prev, colors: '' }));
                    }}
                    error={errors.colors}
                    placeholder="e.g. Sage Green & Oatmeal"
                  />

                  {/* Yarn Select */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-sans font-medium text-brown dark:text-darkText">
                      Preferred Yarn Material
                    </label>
                    <select
                      value={yarn}
                      onChange={(e) => setYarn(e.target.value)}
                      className="w-full px-4 py-2.5 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-2xl font-sans text-sm text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all"
                    >
                      <option>Cotton (Structured, durable, holds details)</option>
                      <option>Chenille (Velvet-soft, plush, bulky)</option>
                      <option>Wool/Alpaca (Classic, warm, fuzzy)</option>
                      <option>Acrylic (Soft, versatile, easy care)</option>
                      <option>Surprise Me (Let the artisan choose)</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* Timeline & Budget */}
              <div>
                <label className="text-sm font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider block mb-4">
                  4. Urgency & Estimated Budget
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Urgency */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-sans font-medium text-brown dark:text-darkText">
                      Production Timeline
                    </label>
                    <select
                      value={urgency}
                      onChange={(e) => setUrgency(e.target.value)}
                      className="w-full px-4 py-2.5 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-2xl font-sans text-sm text-charcoal dark:text-cream focus:outline-none"
                    >
                      <option value="normal">Normal (2–3 weeks handcrafting time)</option>
                      <option value="express">Express (1 week - +20% rush fee applies)</option>
                    </select>
                  </div>

                  {/* Budget */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-sans font-medium text-brown dark:text-darkText">
                      Estimated Budget Range
                    </label>
                    <select
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-4 py-2.5 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-2xl font-sans text-sm text-charcoal dark:text-cream focus:outline-none"
                    >
                      <option>Under $30</option>
                      <option>$30 - $50</option>
                      <option>$50 - $100</option>
                      <option>$100 - $200</option>
                      <option>$200 +</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                isLoading={submitting}
                variant="primary"
                className="w-full py-3.5 flex justify-center items-center gap-1.5 text-sm font-bold shadow-sm mt-2"
              >
                <Sparkles className="w-4 h-4 fill-current" /> Submit Custom Design Request
              </Button>

            </form>

            {/* Right Side: Informational Steps Card */}
            <div className="lg:col-span-4 w-full bg-ivory/50 dark:bg-darkSurface/30 border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm flex flex-col gap-6">
              
              <h3 className="font-serif text-lg font-bold text-brown dark:text-ivory border-b border-beige/50 dark:border-beige/10 pb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blush-deep dark:text-blush" /> Request Workflow
              </h3>

              {/* Stepper details */}
              <div className="flex flex-col gap-5 text-xs font-sans text-brown-soft dark:text-darkText">
                
                <div className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-sage text-cream flex items-center justify-center flex-shrink-0 text-[10px] font-bold">1</span>
                  <div>
                    <span className="block font-bold text-brown dark:text-ivory mb-0.5">Submit Request</span>
                    <span>Detail your color preferences, shapes, and category.</span>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-sage text-cream flex items-center justify-center flex-shrink-0 text-[10px] font-bold">2</span>
                  <div>
                    <span className="block font-bold text-brown dark:text-ivory mb-0.5">Receive Quote</span>
                    <span>We respond within 48 hours to confirm options and price quotes.</span>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-sage text-cream flex items-center justify-center flex-shrink-0 text-[10px] font-bold">3</span>
                  <div>
                    <span className="block font-bold text-brown dark:text-ivory mb-0.5">Collab & Selection</span>
                    <span>We send high-res photos of chosen yarn lots for approval.</span>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-sage text-cream flex items-center justify-center flex-shrink-0 text-[10px] font-bold">4</span>
                  <div>
                    <span className="block font-bold text-brown dark:text-ivory mb-0.5">Handcraft & Sync</span>
                    <span>Artisans start knitting/crocheting. Progress updates will be logged.</span>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-sage text-cream flex items-center justify-center flex-shrink-0 text-[10px] font-bold">5</span>
                  <div>
                    <span className="block font-bold text-brown dark:text-ivory mb-0.5">Delivery</span>
                    <span>Safe packaging and tracked shipping direct to your door!</span>
                  </div>
                </div>

              </div>

              <div className="w-full h-px bg-beige/65 dark:bg-beige/10" />

              <div className="flex items-start gap-2.5 text-[11px] font-sans text-brown-soft/80 dark:text-darkText/60 leading-normal">
                <MessageSquare className="w-4 h-4 text-blush-deep dark:text-blush flex-shrink-0 mt-0.5" />
                <span>
                  Have custom design images or templates? You can upload and attach references when we reply to your email query.
                </span>
              </div>

            </div>

          </div>

        </div>
      </div>
    </>
  );
};

export default CustomOrder;
