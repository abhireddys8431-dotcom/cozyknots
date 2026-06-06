import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Routes, Route, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  User, ShoppingBag, Heart, Sparkles, MapPin, LogOut, 
  ChevronRight, Calendar, Hash, Truck, Clock, Plus, Trash2, Edit2, CheckCircle2, Star, PlusCircle, CreditCard
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { formatPrice } from '../lib/helpers';
import { supabase } from '../lib/supabase';
import { seedProducts } from '../data/seedProducts';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const AccountDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, logout, updateUserProfile } = useAuthStore();
  const { currency, rates, addToast } = useUiStore();
  const { toggleWishlist } = useWishlistStore();

  const [orders, setOrders] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Address Modal States
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: ''
  });

  // Profile Edit State
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user && !useAuthStore.getState().loading) {
      navigate('/auth/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (profile) {
      setEditName(profile.name || '');
      setEditAvatar(profile.avatar_url || '');
    }
  }, [profile]);

  // Load orders and custom orders
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoadingData(true);
      if (isMockSupabase) {
        const allOrders = JSON.parse(localStorage.getItem('cozyknots_orders') || '[]');
        const userOrders = allOrders.filter(o => o.user_id === user.id);
        setOrders(userOrders);

        const allCustomOrders = JSON.parse(localStorage.getItem('cozyknots_custom_orders') || '[]');
        const userCustomOrders = allCustomOrders.filter(o => o.user_id === user.id);
        setCustomOrders(userCustomOrders);
        setLoadingData(false);
        return;
      }

      try {
        const { data: dbOrders, error: ordersError } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!ordersError) setOrders(dbOrders || []);

        const { data: dbCustom, error: customError } = await supabase
          .from('custom_orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!customError) setCustomOrders(dbCustom || []);

      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      addToast("Signed out successfully", "info");
      navigate('/');
    } catch (err) {
      addToast("Failed to sign out", "error");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return;

    setUpdatingProfile(true);
    try {
      await updateUserProfile({ name: editName, avatar_url: editAvatar });
      addToast("Profile updated successfully", "success");
    } catch (err) {
      addToast("Failed to update profile", "error");
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Address logic
  const handleOpenAddressModal = (index = null) => {
    if (index !== null && profile?.addresses && profile.addresses[index]) {
      setEditingAddressIndex(index);
      setAddressForm({ ...profile.addresses[index] });
    } else {
      setEditingAddressIndex(null);
      setAddressForm({
        label: 'Home',
        address: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        phone: ''
      });
    }
    setIsAddressModalOpen(true);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (!addressForm.address.trim() || !addressForm.city.trim() || !addressForm.postalCode.trim()) {
      addToast("Please fill in required address fields", "error");
      return;
    }

    const currentAddresses = profile?.addresses ? [...profile.addresses] : [];
    
    if (editingAddressIndex !== null) {
      currentAddresses[editingAddressIndex] = addressForm;
    } else {
      currentAddresses.push(addressForm);
    }

    try {
      await updateUserProfile({ addresses: currentAddresses });
      addToast(editingAddressIndex !== null ? "Address updated" : "Address added", "success");
      setIsAddressModalOpen(false);
    } catch (err) {
      addToast("Failed to save address", "error");
    }
  };

  const handleDeleteAddress = async (index) => {
    if (!profile?.addresses) return;
    const currentAddresses = profile.addresses.filter((_, i) => i !== index);
    try {
      await updateUserProfile({ addresses: currentAddresses });
      addToast("Address removed", "info");
    } catch (err) {
      addToast("Failed to remove address", "error");
    }
  };

  // Wishlist products
  const wishlistItems = useWishlistStore(state => state.items);
  const wishlistProducts = seedProducts.filter(p => wishlistItems.includes(p.id));

  const handleMoveToCart = (product) => {
    useCartStore.getState().addItem(product, product.colors[0], 1);
    toggleWishlist(product.id);
    addToast(`${product.name} moved to cart!`, 'success');
  };

  // Active Tab parsing
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/orders')) return 'orders';
    if (path.includes('/custom-orders')) return 'custom-orders';
    if (path.includes('/wishlist')) return 'wishlist';
    if (path.includes('/profile')) return 'profile';
    return 'overview';
  };

  const activeTab = getActiveTab();

  const sidebarTabs = [
    { id: 'overview', label: 'Overview', icon: User, path: '/account' },
    { id: 'orders', label: 'Order History', icon: ShoppingBag, path: '/account/orders', count: orders.length },
    { id: 'custom-orders', label: 'Custom Requests', icon: Sparkles, path: '/account/custom-orders', count: customOrders.length },
    { id: 'wishlist', label: 'Saved Wishlist', icon: Heart, path: '/account/wishlist', count: wishlistProducts.length },
    { id: 'profile', label: 'Profile & Settings', icon: MapPin, path: '/account/profile' }
  ];

  if (!user || !profile) return null;

  return (
    <>
      <Helmet>
        <title>My Account Dashboard — CozyKnots</title>
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-3 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-5 rounded-[24px] shadow-sm flex flex-col gap-6 w-full">
              
              {/* User Profile Card */}
              <div className="flex items-center gap-3 border-b border-beige/50 dark:border-beige/10 pb-5">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-cream dark:bg-darkBg flex-shrink-0 border border-beige/40 dark:border-beige/10">
                  <img 
                    src={profile.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} 
                    alt={profile.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-brown dark:text-ivory leading-tight truncate max-w-[150px]">
                    {profile.name}
                  </h3>
                  <span className="text-[10px] font-sans text-brown-soft dark:text-darkText/60 block mt-0.5 capitalize">
                    {profile.role} Member
                  </span>
                </div>
              </div>

              {/* Navigation Tabs (Desktop & Mobile Scroll) */}
              <nav className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none lg:overflow-x-visible">
                {sidebarTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <Link
                      key={tab.id}
                      to={tab.path}
                      className={`flex items-center gap-2.5 py-2.5 px-4 rounded-xl text-xs font-semibold font-sans tracking-wide transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-blush text-charcoal'
                          : 'text-brown-soft hover:bg-cream dark:text-darkText dark:hover:bg-darkBg'
                      }`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                      <span>{tab.label}</span>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span className={`ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          isActive ? 'bg-cream text-charcoal' : 'bg-beige/40 text-brown dark:bg-darkBg dark:text-darkText'
                        }`}>
                          {tab.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
                
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 py-2.5 px-4 rounded-xl text-xs font-semibold font-sans tracking-wide text-red-600 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-950/20 cursor-pointer border-none bg-transparent text-left w-full mt-2 lg:mt-6"
                >
                  <LogOut className="w-4.5 h-4.5" />
                  <span>Logout</span>
                </button>
              </nav>

            </aside>

            {/* Main Content Area */}
            <main className="lg:col-span-9 w-full bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm min-h-[500px]">
              
              {loadingData ? (
                <div className="flex flex-col gap-6 animate-pulse">
                  <div className="w-48 h-6 bg-beige dark:bg-darkBg rounded-full" />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="h-24 bg-beige dark:bg-darkBg rounded-2xl" />
                    <div className="h-24 bg-beige dark:bg-darkBg rounded-2xl" />
                    <div className="h-24 bg-beige dark:bg-darkBg rounded-2xl" />
                  </div>
                  <div className="w-full h-40 bg-beige dark:bg-darkBg rounded-2xl" />
                </div>
              ) : (
                <Routes>
                  {/* Overview tab */}
                  <Route path="/" element={
                    <div className="flex flex-col gap-8">
                      <div>
                        <h2 className="font-serif text-2xl font-semibold text-brown dark:text-ivory">
                          Hello, {profile.name}!
                        </h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">
                          Welcome to your Cozy Dashboard. Here you can track your handmade items and custom orders.
                        </p>
                      </div>

                      {/* Quick Stats Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        
                        <Link to="/account/orders" className="p-5 bg-cream hover:bg-ivory dark:bg-darkBg dark:hover:bg-darkBg/80 border border-beige/40 dark:border-beige/10 rounded-2xl transition-all shadow-sm">
                          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase tracking-widest block">Total Orders</span>
                          <span className="font-serif text-2xl font-bold text-brown dark:text-ivory block mt-1">{orders.length}</span>
                          <span className="text-[10px] font-sans text-blush-deep dark:text-blush hover:underline flex items-center gap-0.5 mt-2">
                            View details <ChevronRight className="w-3 h-3" />
                          </span>
                        </Link>

                        <Link to="/account/custom-orders" className="p-5 bg-cream hover:bg-ivory dark:bg-darkBg dark:hover:bg-darkBg/80 border border-beige/40 dark:border-beige/10 rounded-2xl transition-all shadow-sm">
                          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase tracking-widest block">Custom Designs</span>
                          <span className="font-serif text-2xl font-bold text-brown dark:text-ivory block mt-1">{customOrders.length}</span>
                          <span className="text-[10px] font-sans text-blush-deep dark:text-blush hover:underline flex items-center gap-0.5 mt-2">
                            View requests <ChevronRight className="w-3 h-3" />
                          </span>
                        </Link>

                        <Link to="/account/wishlist" className="p-5 bg-cream hover:bg-ivory dark:bg-darkBg dark:hover:bg-darkBg/80 border border-beige/40 dark:border-beige/10 rounded-2xl transition-all shadow-sm">
                          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase tracking-widest block">Saved Favorites</span>
                          <span className="font-serif text-2xl font-bold text-brown dark:text-ivory block mt-1">{wishlistProducts.length}</span>
                          <span className="text-[10px] font-sans text-blush-deep dark:text-blush hover:underline flex items-center gap-0.5 mt-2">
                            View wishlist <ChevronRight className="w-3 h-3" />
                          </span>
                        </Link>

                      </div>

                      {/* Recent Order Summary */}
                      <div className="flex flex-col gap-4 mt-2">
                        <h3 className="font-serif text-base font-semibold text-brown dark:text-ivory">Recent Activity</h3>
                        {orders.length === 0 ? (
                          <div className="p-6 bg-cream/30 dark:bg-darkBg/20 border border-dashed border-beige dark:border-beige/15 rounded-2xl text-center text-xs font-sans text-brown-soft dark:text-darkText">
                            You haven't made any purchases yet. Click{' '}
                            <Link to="/shop" className="underline font-bold hover:text-blush-deep dark:hover:text-blush">here</Link>{' '}
                            to browse the shop!
                          </div>
                        ) : (
                          <div className="border border-beige/40 dark:border-beige/10 p-5 rounded-2xl bg-cream/35 dark:bg-darkBg/10 flex flex-col gap-4">
                            <div className="flex justify-between items-center text-xs font-sans">
                              <span className="font-bold text-brown dark:text-ivory">Order #{orders[0].id}</span>
                              <span className="text-brown-soft dark:text-darkText/60">
                                {new Date(orders[0].created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <Truck className="w-4 h-4 text-sage-deep dark:text-sage" />
                                <span className="text-xs font-sans font-bold capitalize text-brown dark:text-ivory">
                                  Status: {orders[0].status}
                                </span>
                              </div>
                              <span className="font-sans font-bold text-sm text-brown dark:text-ivory">
                                {formatPrice(orders[0].total, currency, rates)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  } />

                  {/* Order History Tab */}
                  <Route path="/orders" element={
                    <div className="flex flex-col gap-6">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Order History</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Browse and track your past orders.</p>
                      </div>

                      {orders.length === 0 ? (
                        <div className="py-12 bg-cream/30 dark:bg-darkBg/20 border border-dashed border-beige dark:border-beige/15 rounded-2xl text-center text-xs font-sans text-brown-soft dark:text-darkText">
                          No orders recorded. Browse our catalog to buy products!
                        </div>
                      ) : (
                        <div className="flex flex-col gap-6">
                          {orders.map((o) => {
                            const steps = ['placed', 'processing', 'shipped', 'delivered'];
                            const currentStepIndex = steps.indexOf(o.status.toLowerCase());
                            return (
                              <div key={o.id} className="border border-beige/45 dark:border-beige/10 rounded-2xl bg-cream/20 dark:bg-darkBg/10 p-5 flex flex-col gap-4 shadow-sm">
                                
                                {/* Header info */}
                                <div className="flex flex-wrap justify-between items-center gap-3 border-b border-beige/40 dark:border-beige/10 pb-3 text-xs font-sans text-brown-soft dark:text-darkText/80">
                                  <div className="flex items-center gap-4">
                                    <span>Order ID: <span className="font-bold text-brown dark:text-ivory">{o.id}</span></span>
                                    <span>Date: <span className="font-semibold text-brown dark:text-ivory">{new Date(o.created_at).toLocaleDateString()}</span></span>
                                  </div>
                                  <span className="font-bold text-sm text-brown dark:text-ivory">{formatPrice(o.total, currency, rates)}</span>
                                </div>

                                {/* Items mini-list */}
                                <div className="flex flex-col gap-2">
                                  {o.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between text-xs font-sans text-brown-soft dark:text-darkText/80">
                                      <span>{item.name} ({item.color}) x{item.quantity}</span>
                                      <span>{formatPrice(item.price * item.quantity, currency, rates)}</span>
                                    </div>
                                  ))}
                                </div>

                                {/* Status tracker stepper */}
                                <div className="w-full flex justify-between items-center gap-2 mt-2 pt-2 border-t border-beige/35 dark:border-beige/5">
                                  {steps.map((stepName, sIdx) => {
                                    const isCompleted = sIdx <= currentStepIndex;
                                    const isActive = sIdx === currentStepIndex;
                                    return (
                                      <React.Fragment key={stepName}>
                                        <div className="flex flex-col items-center flex-grow text-center">
                                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-cream border transition-colors ${
                                            isCompleted 
                                              ? 'bg-sage-deep border-sage-deep dark:bg-sage dark:border-sage' 
                                              : 'bg-beige/40 border-beige dark:bg-darkBg dark:border-beige/15 text-brown-soft/50'
                                          }`}>
                                            {isCompleted ? '✓' : sIdx + 1}
                                          </div>
                                          <span className={`text-[8px] sm:text-[10px] font-sans font-bold capitalize mt-1 ${
                                            isActive 
                                              ? 'text-brown dark:text-ivory font-extrabold' 
                                              : 'text-brown-soft/60 dark:text-darkText/40'
                                          }`}>
                                            {stepName}
                                          </span>
                                        </div>
                                        {sIdx < steps.length - 1 && (
                                          <div className={`h-0.5 flex-grow max-w-[40px] sm:max-w-[80px] transition-colors ${
                                            sIdx < currentStepIndex ? 'bg-sage-deep dark:bg-sage' : 'bg-beige/50 dark:bg-beige/10'
                                          }`} />
                                        )}
                                      </React.Fragment>
                                    );
                                  })}
                                </div>

                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  } />

                  {/* Custom Requests Tab */}
                  <Route path="/custom-orders" element={
                    <div className="flex flex-col gap-6">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Custom Crochet Requests</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Track status and details of your custom orders.</p>
                      </div>

                      {customOrders.length === 0 ? (
                        <div className="py-12 bg-cream/30 dark:bg-darkBg/20 border border-dashed border-beige dark:border-beige/15 rounded-2xl text-center text-xs font-sans text-brown-soft dark:text-darkText">
                          No custom requests found. Submit a request{' '}
                          <Link to="/custom-order" className="underline font-bold hover:text-blush-deep dark:hover:text-blush">here</Link>{' '}
                          to collaborate with us!
                        </div>
                      ) : (
                        <div className="flex flex-col gap-6">
                          {customOrders.map((co) => {
                            const steps = ['new', 'in_progress', 'ready', 'delivered'];
                            const currentStepIndex = steps.indexOf(co.status.toLowerCase());
                            return (
                              <div key={co.id} className="border border-beige/45 dark:border-beige/10 rounded-2xl bg-cream/20 dark:bg-darkBg/10 p-5 flex flex-col gap-4 shadow-sm">
                                
                                <div className="flex flex-wrap justify-between items-center gap-3 border-b border-beige/40 dark:border-beige/10 pb-3 text-xs font-sans text-brown-soft dark:text-darkText/80">
                                  <div className="flex items-center gap-4">
                                    <span>Request ID: <span className="font-mono font-bold text-brown dark:text-ivory">{co.id}</span></span>
                                    <span>Date: <span className="font-semibold text-brown dark:text-ivory">{new Date(co.created_at).toLocaleDateString()}</span></span>
                                  </div>
                                  <span className="font-bold bg-blush/20 text-brown px-2 py-0.5 rounded-full capitalize text-[10px] tracking-wide font-sans">{co.category}</span>
                                </div>

                                <div className="text-xs font-sans text-brown-soft dark:text-darkText leading-relaxed">
                                  <p className="italic text-brown-soft/80 dark:text-darkText/60">"{co.description}"</p>
                                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 text-[10px] bg-cream dark:bg-darkBg p-3 rounded-xl">
                                    <span>Yarn: <span className="font-bold text-brown dark:text-ivory">{co.preferences.yarn}</span></span>
                                    <span>Colors: <span className="font-bold text-brown dark:text-ivory">{co.preferences.colors}</span></span>
                                    <span>Urgency: <span className="font-bold text-brown dark:text-ivory capitalize">{co.preferences.urgency}</span></span>
                                    <span>Budget: <span className="font-bold text-brown dark:text-ivory">{co.preferences.budget}</span></span>
                                  </div>
                                </div>

                                {/* Custom order status stepper */}
                                <div className="w-full flex justify-between items-center gap-2 mt-2 pt-2 border-t border-beige/35 dark:border-beige/5">
                                  {steps.map((stepName, sIdx) => {
                                    const isCompleted = sIdx <= currentStepIndex;
                                    const isActive = sIdx === currentStepIndex;
                                    return (
                                      <React.Fragment key={stepName}>
                                        <div className="flex flex-col items-center flex-grow text-center">
                                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-cream border transition-colors ${
                                            isCompleted 
                                              ? 'bg-sage-deep border-sage-deep dark:bg-sage dark:border-sage' 
                                              : 'bg-beige/40 border-beige dark:bg-darkBg dark:border-beige/15 text-brown-soft/50'
                                          }`}>
                                            {isCompleted ? '✓' : sIdx + 1}
                                          </div>
                                          <span className={`text-[8px] sm:text-[10px] font-sans font-bold capitalize mt-1 ${
                                            isActive 
                                              ? 'text-brown dark:text-ivory font-extrabold' 
                                              : 'text-brown-soft/60 dark:text-darkText/40'
                                          }`}>
                                            {stepName.replace('_', ' ')}
                                          </span>
                                        </div>
                                        {sIdx < steps.length - 1 && (
                                          <div className={`h-0.5 flex-grow max-w-[40px] sm:max-w-[80px] transition-colors ${
                                            sIdx < currentStepIndex ? 'bg-sage-deep dark:bg-sage' : 'bg-beige/50 dark:bg-beige/10'
                                          }`} />
                                        )}
                                      </React.Fragment>
                                    );
                                  })}
                                </div>

                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  } />

                  {/* Wishlist Tab */}
                  <Route path="/wishlist" element={
                    <div className="flex flex-col gap-6">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Saved Wishlist</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Handmade creations you've saved for later.</p>
                      </div>

                      {wishlistProducts.length === 0 ? (
                        <div className="py-12 bg-cream/30 dark:bg-darkBg/20 border border-dashed border-beige dark:border-beige/15 rounded-2xl text-center text-xs font-sans text-brown-soft dark:text-darkText">
                          Your wishlist is currently empty. Explore our{' '}
                          <Link to="/shop" className="underline font-bold hover:text-blush-deep dark:hover:text-blush">shop</Link>{' '}
                          to save items!
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {wishlistProducts.map((p) => (
                            <div key={p.id} className="flex gap-4 border border-beige/40 dark:border-beige/10 rounded-2xl p-4 bg-cream/20 dark:bg-darkBg/10">
                              <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream dark:bg-darkBg flex-shrink-0">
                                <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-grow flex flex-col justify-between py-0.5">
                                <div>
                                  <Link to={`/product/${p.id}`} className="block">
                                    <h4 className="font-serif text-sm font-semibold text-brown hover:text-blush-deep dark:text-ivory dark:hover:text-blush transition-colors line-clamp-1">{p.name}</h4>
                                  </Link>
                                  <span className="font-sans font-bold text-xs text-brown dark:text-ivory mt-0.5 block">{formatPrice(p.price, currency, rates)}</span>
                                </div>
                                <div className="flex gap-3 text-[10px] font-sans font-bold mt-2">
                                  <button
                                    onClick={() => handleMoveToCart(p)}
                                    className="text-sage-deep hover:text-sage dark:text-sage dark:hover:text-sage/80 cursor-pointer border-none bg-transparent p-0"
                                  >
                                    Add to Cart
                                  </button>
                                  <button
                                    onClick={() => {
                                      toggleWishlist(p.id);
                                      addToast("Removed from wishlist", "info");
                                    }}
                                    className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 cursor-pointer border-none bg-transparent p-0"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  } />

                  {/* Profile & Settings Tab */}
                  <Route path="/profile" element={
                    <div className="flex flex-col gap-8">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Profile & Shipping Settings</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Manage your profile details and saved shipping addresses.</p>
                      </div>

                      {/* Profile details form */}
                      <form onSubmit={handleSaveProfile} className="bg-cream/20 dark:bg-darkBg/10 border border-beige/40 dark:border-beige/10 p-5 sm:p-6 rounded-2xl flex flex-col gap-4">
                        <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider mb-1">
                          Account Profile
                        </h3>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Input
                            label="Profile Nickname"
                            required
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                          />
                          <Input
                            label="Avatar URL (Optional)"
                            value={editAvatar}
                            onChange={(e) => setEditAvatar(e.target.value)}
                            placeholder="https://example.com/avatar.jpg"
                          />
                        </div>

                        <div className="flex justify-between items-center border-t border-beige/45 dark:border-beige/10 pt-4 mt-2">
                          <span className="text-[10px] font-sans text-brown-soft dark:text-darkText/60">Registered email: {profile.email}</span>
                          <Button
                            type="submit"
                            isLoading={updatingProfile}
                            variant="primary"
                            className="py-2 px-6 text-xs font-bold shadow-sm"
                          >
                            Save Details
                          </Button>
                        </div>
                      </form>

                      {/* Addresses list */}
                      <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center border-b border-beige/50 dark:border-beige/10 pb-3">
                          <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider">
                            Saved Shipping Addresses
                          </h3>
                          <button
                            onClick={() => handleOpenAddressModal()}
                            className="flex items-center gap-1 text-xs font-sans font-bold text-sage-deep hover:text-sage dark:text-sage border-none bg-transparent cursor-pointer"
                          >
                            <PlusCircle className="w-4.5 h-4.5" /> Add New
                          </button>
                        </div>

                        {!profile.addresses || profile.addresses.length === 0 ? (
                          <div className="py-6 bg-cream/10 dark:bg-darkBg/5 border border-dashed border-beige/50 dark:border-beige/10 rounded-2xl text-center text-xs font-sans text-brown-soft/60 dark:text-darkText/40">
                            No shipping addresses saved yet. Click "Add New" to save address templates.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {profile.addresses.map((addr, idx) => (
                              <div key={idx} className="border border-beige/45 dark:border-beige/10 p-4 rounded-xl bg-cream/10 dark:bg-darkBg/5 flex flex-col justify-between shadow-sm min-h-[120px]">
                                <div>
                                  <div className="flex justify-between items-center mb-2">
                                    <span className="font-sans text-[10px] font-bold text-sage-deep dark:text-sage bg-sage/10 px-2 py-0.5 rounded uppercase tracking-wider">
                                      {addr.label}
                                    </span>
                                  </div>
                                  <p className="text-xs font-sans font-bold text-brown dark:text-ivory leading-tight">{addr.name}</p>
                                  <p className="text-[11px] font-sans text-brown-soft dark:text-darkText/80 mt-1 leading-relaxed">
                                    {addr.address}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                                  </p>
                                </div>
                                <div className="flex justify-end gap-3 text-[10px] font-sans font-bold mt-4 border-t border-beige/30 dark:border-beige/5 pt-2">
                                  <button
                                    onClick={() => handleOpenAddressModal(idx)}
                                    className="flex items-center gap-0.5 text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream cursor-pointer border-none bg-transparent p-0"
                                  >
                                    <Edit2 className="w-3 h-3" /> Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAddress(idx)}
                                    className="flex items-center gap-0.5 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 cursor-pointer border-none bg-transparent p-0"
                                  >
                                    <Trash2 className="w-3 h-3" /> Delete
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  } />
                </Routes>
              )}

            </main>

          </div>

        </div>
      </div>

      {/* Address Form modal */}
      <Modal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        title={editingAddressIndex !== null ? "Edit Address Details" : "Add New Shipping Address"}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddressSubmit} className="flex flex-col gap-4">
          <Input
            label="Address Label (e.g. Home, Office)"
            required
            value={addressForm.label}
            onChange={(e) => setAddressForm(prev => ({ ...prev, label: e.target.value }))}
            placeholder="e.g. Home"
          />
          <Input
            label="Full Recipient Name"
            required
            value={addressForm.name || ''}
            onChange={(e) => setAddressForm(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g. Eleanor Vance"
          />
          <Input
            label="Street Address"
            required
            value={addressForm.address}
            onChange={(e) => setAddressForm(prev => ({ ...prev, address: e.target.value }))}
            placeholder="e.g. 123 Cozy Lane"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City"
              required
              value={addressForm.city}
              onChange={(e) => setAddressForm(prev => ({ ...prev, city: e.target.value }))}
              placeholder="e.g. Seattle"
            />
            <Input
              label="State / Region"
              required
              value={addressForm.state || ''}
              onChange={(e) => setAddressForm(prev => ({ ...prev, state: e.target.value }))}
              placeholder="WA"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Postal Code"
              required
              value={addressForm.postalCode}
              onChange={(e) => setAddressForm(prev => ({ ...prev, postalCode: e.target.value }))}
              placeholder="98101"
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-sans font-medium text-brown dark:text-darkText">
                Country
              </label>
              <select
                value={addressForm.country}
                onChange={(e) => setAddressForm(prev => ({ ...prev, country: e.target.value }))}
                className="w-full px-3 py-2 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-xl font-sans text-xs text-charcoal dark:text-cream focus:outline-none"
              >
                <option>United States</option>
                <option>Canada</option>
                <option>United Kingdom</option>
                <option>Spain</option>
                <option>India</option>
              </select>
            </div>
          </div>
          <Input
            label="Phone Number"
            required
            value={addressForm.phone || ''}
            onChange={(e) => setAddressForm(prev => ({ ...prev, phone: e.target.value }))}
            placeholder="206-555-0199"
          />

          <div className="flex gap-3 justify-end mt-4 border-t border-beige/40 dark:border-beige/10 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddressModalOpen(false)}
              className="py-2 px-4 text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="py-2 px-6 text-xs font-bold shadow-sm"
            >
              Save Address
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default AccountDashboard;
