import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { CheckCircle2, ShoppingBag, Truck, Calendar, Hash, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useUiStore } from '../store/uiStore';
import { formatPrice } from '../lib/helpers';
import Skeleton from '../components/ui/Skeleton';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const OrderSuccess = () => {
  const { orderId } = useParams();
  const { currency, rates } = useUiStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      if (isMockSupabase) {
        // Find in local storage
        const currentOrders = JSON.parse(localStorage.getItem('cozyknots_orders') || '[]');
        const matched = currentOrders.find(o => o.id === orderId);
        
        if (matched) {
          setOrder(matched);
        } else {
          // Create a mock fallback so page doesn't crash if refreshed
          const fallbackOrder = {
            id: orderId,
            email: 'customer@example.com',
            items: [
              { id: '1', name: 'Sunflower Market Tote', price: 32.00, color: 'Warm Yellow', quantity: 1, image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600', category: 'bags' }
            ],
            subtotal: 32.00,
            discount: 0,
            shipping: 5.99,
            total: 37.99,
            address: {
              name: 'Eleanor Vance',
              address: '123 Cozy Lane, Apt 4B',
              city: 'Seattle',
              state: 'WA',
              postalCode: '98101',
              country: 'United States',
              phone: '206-555-0199'
            },
            created_at: new Date().toISOString()
          };
          setOrder(fallbackOrder);
        }
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('id', orderId)
          .single();

        if (error) throw error;
        setOrder(data);
      } catch (err) {
        console.error("Failed to fetch order:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="w-full bg-cream dark:bg-darkBg py-24">
        <div className="max-w-2xl mx-auto px-4 flex flex-col gap-6">
          <Skeleton className="w-16 h-16 rounded-full mx-auto" />
          <Skeleton className="w-64 h-8 mx-auto" />
          <Skeleton className="w-full h-40 rounded-2xl" />
          <Skeleton className="w-full h-60 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="w-full bg-cream dark:bg-darkBg py-24 text-center">
        <h2 className="font-serif text-2xl font-bold text-brown dark:text-ivory">Order not found</h2>
        <Link to="/shop" className="text-sm font-sans font-bold text-blush-deep dark:text-blush underline mt-4 block">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Order Confirmed — CozyKnots</title>
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16 px-4">
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-8">
          
          {/* Status Header */}
          <div className="text-center flex flex-col items-center gap-4">
            <div className="p-3 bg-sage/10 dark:bg-sage-deep/15 text-sage-deep dark:text-sage rounded-full animate-bounce">
              <CheckCircle2 className="w-14 h-14" />
            </div>
            <span className="text-[10px] font-sans font-bold text-sage-deep dark:text-sage uppercase tracking-widest bg-sage/10 px-3 py-1 rounded-full">
              Success
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory">
              Thank You For Your Order!
            </h1>
            <p className="font-sans text-sm text-brown-soft dark:text-darkText max-w-md leading-relaxed">
              Your order has been placed successfully. A receipt summary has been sent to <span className="font-bold text-brown dark:text-ivory">{order.email}</span>. We will start handcrafting your items shortly.
            </p>
          </div>

          {/* Quick Stats Panel */}
          <div className="grid grid-cols-2 gap-4 w-full bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-5 rounded-2xl shadow-sm text-xs font-sans text-brown-soft dark:text-darkText/80">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-brown-soft dark:text-darkText/40" />
              <div>
                <span className="block font-bold text-[10px] text-brown-soft/50 uppercase">Order ID</span>
                <span className="font-bold text-brown dark:text-ivory">{order.id}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brown-soft dark:text-darkText/40" />
              <div>
                <span className="block font-bold text-[10px] text-brown-soft/50 uppercase">Order Date</span>
                <span className="font-semibold text-brown dark:text-ivory">
                  {new Date(order.created_at).toLocaleDateString(undefined, { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Detailed Summary Container */}
          <div className="w-full bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm flex flex-col gap-6">
            
            {/* Delivery address */}
            <div>
              <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Truck className="w-4.5 h-4.5" /> Shipping Address
              </h3>
              <div className="text-xs font-sans text-brown-soft dark:text-darkText leading-relaxed">
                <p className="font-bold text-brown dark:text-ivory">{order.address.name}</p>
                <p>{order.address.address}</p>
                <p>{order.address.city}, {order.address.state} {order.address.postalCode}</p>
                <p>{order.address.country}</p>
                <p className="mt-1 opacity-70">Phone: {order.address.phone}</p>
              </div>
            </div>

            <div className="w-full h-px bg-beige/65 dark:bg-beige/10" />

            {/* Items Purchased */}
            <div>
              <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <ShoppingBag className="w-4.5 h-4.5" /> Purchased Items
              </h3>
              <div className="flex flex-col gap-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center gap-3">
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
            </div>

            <div className="w-full h-px bg-beige/65 dark:bg-beige/10" />

            {/* Totals */}
            <div className="flex flex-col gap-2.5 text-xs font-sans text-brown-soft dark:text-darkText">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-brown dark:text-ivory">{formatPrice(order.subtotal, currency, rates)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sage-deep dark:text-sage font-medium">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount, currency, rates)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-brown dark:text-ivory">{order.shipping === 0 ? 'FREE' : formatPrice(order.shipping, currency, rates)}</span>
              </div>
              
              <div className="w-full h-px bg-beige/40 dark:bg-beige/5 my-1" />

              <div className="flex justify-between text-sm font-bold text-brown dark:text-ivory">
                <span>Total Paid</span>
                <span>{formatPrice(order.total, currency, rates)}</span>
              </div>
            </div>

          </div>

          {/* Action Links */}
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-2">
            <Link to="/shop" className="w-full sm:w-auto">
              <Button variant="primary" className="w-full py-3 px-8 flex items-center justify-center gap-1.5 text-xs font-bold shadow-sm">
                Continue Shopping <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            
            <Link to="/account" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full py-3 px-8 text-xs font-bold">
                View Order History
              </Button>
            </Link>
          </div>

        </div>
      </div>
    </>
  );
};

export default OrderSuccess;
