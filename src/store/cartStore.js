import { create } from 'zustand';
import { useWishlistStore } from './wishlistStore';
import { supabase } from '../lib/supabase';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

const cachedCart = localStorage.getItem('cozyknots_cart');
const initialItems = cachedCart ? JSON.parse(cachedCart) : [];

export const useCartStore = create((set, get) => ({
  items: initialItems,
  coupon: null,
  couponError: null,
  couponSuccess: null,
  couponLoading: false,

  persist: (items) => {
    localStorage.setItem('cozyknots_cart', JSON.stringify(items));
    set({ items });
  },

  addItem: (product, color, quantity = 1) => {
    const { items } = get();
    const selectedColor = color || (product.colors && product.colors[0]) || 'Natural';
    const existingIndex = items.findIndex(
      (item) => item.id === product.id && item.color === selectedColor
    );

    let newItems = [...items];
    if (existingIndex > -1) {
      newItems[existingIndex].quantity = Math.min(
        newItems[existingIndex].quantity + quantity,
        product.stock || 10
      );
    } else {
      newItems.push({
        id: product.id,
        name: product.name,
        price: product.price,
        color: selectedColor,
        quantity: Math.min(quantity, product.stock || 10),
        image: product.images ? product.images[0] : '',
        stock: product.stock || 10,
        category: product.category || 'general'
      });
    }
    get().persist(newItems);
  },

  updateQuantity: (id, color, quantity) => {
    const { items } = get();
    const updated = items.map((item) => {
      if (item.id === id && item.color === color) {
        return { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) };
      }
      return item;
    });
    get().persist(updated);
  },

  removeItem: (id, color) => {
    const { items } = get();
    const filtered = items.filter((item) => !(item.id === id && item.color === color));
    get().persist(filtered);
  },

  saveForLater: (id, color) => {
    const { items } = get();
    const targetItem = items.find((item) => item.id === id && item.color === color);
    if (targetItem) {
      useWishlistStore.getState().addToWishlist(targetItem.id);
      get().removeItem(id, color);
    }
  },

  applyCoupon: async (code) => {
    if (!code) return;
    set({ couponLoading: true, couponError: null, couponSuccess: null });
    const uppercaseCode = code.toUpperCase().trim();

    if (isMockSupabase) {
      setTimeout(() => {
        if (uppercaseCode === 'COZY10') {
          const couponObj = { code: 'COZY10', type: 'percentage', value: 10 };
          set({ coupon: couponObj, couponSuccess: '10% discount applied!', couponLoading: false });
        } else if (uppercaseCode === 'COZY20') {
          const couponObj = { code: 'COZY20', type: 'percentage', value: 20 };
          set({ coupon: couponObj, couponSuccess: '20% discount applied!', couponLoading: false });
        } else if (uppercaseCode === 'WELCOME5') {
          const couponObj = { code: 'WELCOME5', type: 'flat', value: 5 };
          set({ coupon: couponObj, couponSuccess: '$5.00 discount applied!', couponLoading: false });
        } else {
          set({ coupon: null, couponError: 'Invalid coupon code', couponLoading: false });
        }
      }, 500);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', uppercaseCode)
        .single();

      if (error || !data) {
        set({ coupon: null, couponError: 'Invalid coupon code', couponLoading: false });
        return;
      }

      if (data.expiry_date && new Date(data.expiry_date) < new Date()) {
        set({ coupon: null, couponError: 'Coupon code has expired', couponLoading: false });
        return;
      }

      if (data.usage_limit !== undefined && data.used_count !== undefined && data.used_count >= data.usage_limit) {
        set({ coupon: null, couponError: 'Coupon usage limit reached', couponLoading: false });
        return;
      }

      const couponObj = {
        code: uppercaseCode,
        type: data.type,
        value: Number(data.value)
      };

      set({ 
        coupon: couponObj, 
        couponSuccess: data.type === 'percentage' ? `${data.value}% discount applied!` : `$${Number(data.value).toFixed(2)} discount applied!`, 
        couponLoading: false 
      });
    } catch (err) {
      set({ coupon: null, couponError: 'Error validating coupon', couponLoading: false });
    }
  },

  removeCoupon: () => {
    set({ coupon: null, couponSuccess: null, couponError: null });
  },

  clearCart: () => {
    get().persist([]);
    set({ coupon: null, couponSuccess: null, couponError: null });
  },

  getSubtotal: () => {
    return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
  },

  getDiscountAmount: () => {
    const subtotal = get().getSubtotal();
    const { coupon } = get();
    if (!coupon) return 0;
    if (coupon.type === 'percentage') {
      return (subtotal * coupon.value) / 100;
    } else if (coupon.type === 'flat') {
      return Math.min(coupon.value, subtotal);
    }
    return 0;
  },

  getShippingAmount: () => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal >= 75 ? 0 : 5.99; // Free shipping over $75
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscountAmount();
    const shipping = get().getShippingAmount();
    return Math.max(0, subtotal - discount + shipping);
  }
}));
