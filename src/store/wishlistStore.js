import { create } from 'zustand';

const cachedWishlist = localStorage.getItem('cozyknots_wishlist');
const initialWishlist = cachedWishlist ? JSON.parse(cachedWishlist) : [];

export const useWishlistStore = create((set, get) => ({
  items: initialWishlist, // Array of product IDs saved to wishlist

  persist: (items) => {
    localStorage.setItem('cozyknots_wishlist', JSON.stringify(items));
    set({ items });
  },

  toggleWishlist: (productId) => {
    const { items } = get();
    let newItems;
    if (items.includes(productId)) {
      newItems = items.filter((id) => id !== productId);
    } else {
      newItems = [...items, productId];
    }
    get().persist(newItems);
  },

  addToWishlist: (productId) => {
    const { items } = get();
    if (!items.includes(productId)) {
      get().persist([...items, productId]);
    }
  },

  removeFromWishlist: (productId) => {
    const { items } = get();
    get().persist(items.filter((id) => id !== productId));
  },

  isInWishlist: (productId) => {
    return get().items.includes(productId);
  },

  clearWishlist: () => {
    get().persist([]);
  }
}));
