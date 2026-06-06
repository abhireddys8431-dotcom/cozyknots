import { create } from 'zustand';

export const useUiStore = create((set, get) => ({
  darkMode: localStorage.getItem('cozyknots_dark_mode') === 'true',
  language: localStorage.getItem('cozyknots_language') || 'en',
  currency: localStorage.getItem('cozyknots_currency') || 'INR',
  rates: { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.25 }, // robust fallback rates
  cartOpen: false,
  mobileMenuOpen: false,
  toasts: [], // Array of toast notifications: { id, message, type }

  toggleDarkMode: () => {
    const nextDark = !get().darkMode;
    localStorage.setItem('cozyknots_dark_mode', String(nextDark));
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ darkMode: nextDark });
  },

  initDarkMode: () => {
    const isDark = get().darkMode;
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  setLanguage: (lang) => {
    localStorage.setItem('cozyknots_language', lang);
    set({ language: lang });
  },

  setCurrency: (curr) => {
    localStorage.setItem('cozyknots_currency', curr);
    set({ currency: curr });
  },

  setCartOpen: (open) => set({ cartOpen: open }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

  fetchRates: async () => {
    const apiKey = import.meta.env.VITE_EXCHANGERATE_API_KEY;
    if (!apiKey || apiKey.includes('mock')) return;
    try {
      const res = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/USD`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.conversion_rates) {
          // Extract only the required rates to save memory
          const baseRates = data.conversion_rates;
          set({
            rates: {
              USD: baseRates.USD || 1,
              EUR: baseRates.EUR || 0.92,
              GBP: baseRates.GBP || 0.79,
              INR: baseRates.INR || 83.25
            }
          });
        }
      }
    } catch (err) {
      console.warn("Could not retrieve exchange rates, falling back to local dataset", err);
    }
  },

  addToast: (message, type = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
export const showToast = (message, type = 'success') => useUiStore.getState().addToast(message, type);
