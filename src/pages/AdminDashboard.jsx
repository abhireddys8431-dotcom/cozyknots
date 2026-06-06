import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Routes, Route, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  ShieldAlert, BarChart3, ShoppingBag, Sparkles, Box, 
  ChevronRight, Calendar, Hash, Truck, AlertCircle, Edit, Save, DollarSign, ArrowLeft
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import { formatPrice } from '../lib/helpers';
import { supabase } from '../lib/supabase';
import { seedProducts } from '../data/seedProducts';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, loading: authLoading } = useAuthStore();
  const { currency, rates, addToast } = useUiStore();

  const [orders, setOrders] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Inventory overrides state
  const [inventory, setInventory] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editFields, setEditFields] = useState({ price: '', stock: '' });

  // Access check
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth/login');
    }
  }, [user, authLoading, navigate]);

  // Load Admin Data
  useEffect(() => {
    if (!user || !isAdmin) return;

    const loadAdminData = async () => {
      setLoadingData(true);
      
      // Load Inventory (merged with overrides)
      const overrides = JSON.parse(localStorage.getItem('cozyknots_inventory') || '{}');
      const mergedInventory = seedProducts.map(p => {
        if (overrides[p.id]) {
          return { ...p, ...overrides[p.id] };
        }
        return p;
      });
      setInventory(mergedInventory);

      if (isMockSupabase) {
        // Load orders and custom orders from localStorage
        const allOrders = JSON.parse(localStorage.getItem('cozyknots_orders') || '[]');
        setOrders(allOrders);

        const allCustomOrders = JSON.parse(localStorage.getItem('cozyknots_custom_orders') || '[]');
        setCustomOrders(allCustomOrders);
        setLoadingData(false);
        return;
      }

      try {
        // Fetch all orders
        const { data: dbOrders, error: ordersError } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (!ordersError) setOrders(dbOrders || []);

        // Fetch all custom orders
        const { data: dbCustom, error: customError } = await supabase
          .from('custom_orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (!customError) setCustomOrders(dbCustom || []);

      } catch (err) {
        console.error("Failed to load admin dashboard statistics:", err);
      } finally {
        setLoadingData(false);
      }
    };

    loadAdminData();
  }, [user, isAdmin]);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    if (isMockSupabase) {
      const allOrders = JSON.parse(localStorage.getItem('cozyknots_orders') || '[]');
      const updated = allOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
      localStorage.setItem('cozyknots_orders', JSON.stringify(updated));
      setOrders(updated);
      addToast(`Order ${orderId} status updated to ${newStatus}`, "success");
      return;
    }

    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      addToast(`Order ${orderId} status updated to ${newStatus}`, "success");
    } catch (err) {
      console.error(err);
      addToast("Failed to update order status", "error");
    }
  };

  const handleUpdateCustomStatus = async (customId, newStatus) => {
    if (isMockSupabase) {
      const allCustom = JSON.parse(localStorage.getItem('cozyknots_custom_orders') || '[]');
      const updated = allCustom.map(co => co.id === customId ? { ...co, status: newStatus } : co);
      localStorage.setItem('cozyknots_custom_orders', JSON.stringify(updated));
      setCustomOrders(updated);
      addToast(`Custom order status updated to ${newStatus}`, "success");
      return;
    }

    try {
      const { error } = await supabase
        .from('custom_orders')
        .update({ status: newStatus })
        .eq('id', customId);

      if (error) throw error;

      setCustomOrders(prev => prev.map(co => co.id === customId ? { ...co, status: newStatus } : co));
      addToast(`Custom order status updated to ${newStatus}`, "success");
    } catch (err) {
      console.error(err);
      addToast("Failed to update custom order status", "error");
    }
  };

  // Inventory inline edits
  const handleEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setEditFields({ price: prod.price, stock: prod.stock });
  };

  const handleSaveProduct = (prodId) => {
    const parsedPrice = parseFloat(editFields.price);
    const parsedStock = parseInt(editFields.stock);

    if (isNaN(parsedPrice) || isNaN(parsedStock)) {
      addToast("Please input valid price and stock numbers", "error");
      return;
    }

    const overrides = JSON.parse(localStorage.getItem('cozyknots_inventory') || '{}');
    overrides[prodId] = { price: parsedPrice, stock: parsedStock };
    localStorage.setItem('cozyknots_inventory', JSON.stringify(overrides));

    setInventory(prev => prev.map(p => p.id === prodId ? { ...p, price: parsedPrice, stock: parsedStock } : p));
    setEditingProductId(null);
    addToast("Inventory values updated successfully", "success");
  };

  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/orders')) return 'orders';
    if (path.includes('/custom-orders')) return 'custom-orders';
    if (path.includes('/inventory')) return 'inventory';
    return 'overview';
  };

  const activeTab = getActiveTab();

  const sidebarTabs = [
    { id: 'overview', label: 'Dashboard Stats', icon: BarChart3, path: '/admin' },
    { id: 'orders', label: 'Dispatch Orders', icon: ShoppingBag, path: '/admin/orders', count: orders.length },
    { id: 'custom-orders', label: 'Custom Requests', icon: Sparkles, path: '/admin/custom-orders', count: customOrders.filter(co => co.status === 'new').length },
    { id: 'inventory', label: 'Inventory Stock', icon: Box, path: '/admin/inventory' }
  ];

  // Access Guard Screen
  if (authLoading) {
    return (
      <div className="w-full bg-cream dark:bg-darkBg py-24 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-beige dark:bg-darkBg rounded-full" />
          <div className="w-40 h-5 bg-beige dark:bg-darkBg rounded-full" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <>
        <Helmet>
          <title>Access Denied — Admin Console</title>
        </Helmet>
        <div className="w-full bg-cream dark:bg-darkBg py-24 px-4">
          <div className="max-w-md mx-auto text-center flex flex-col items-center gap-6 bg-ivory dark:bg-darkSurface border border-red-500/20 p-8 sm:p-12 rounded-[32px] shadow-sm">
            <div className="p-4 bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 rounded-full">
              <ShieldAlert className="w-12 h-12" />
            </div>
            <h1 className="font-serif text-2xl font-semibold text-brown dark:text-ivory">
              Access Denied
            </h1>
            <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
              You do not have administrative privileges to access this console. Please log out and sign in using your admin credentials.
            </p>
            <div className="bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 p-3.5 rounded-2xl text-[10px] text-left text-brown-soft leading-normal w-full">
              <span className="font-bold block text-brown dark:text-ivory mb-0.5">Admin Demo Login:</span>
              Email: <span className="font-bold">admin@cozyknots.com</span><br />
              Password: <span className="font-bold">admin123</span>
            </div>
            <div className="flex gap-3 w-full">
              <Link to="/auth/login" className="w-full">
                <Button variant="primary" className="w-full py-2.5 text-xs font-bold shadow-sm">
                  Go to Login
                </Button>
              </Link>
              <Link to="/" className="w-full">
                <Button variant="outline" className="w-full py-2.5 text-xs font-bold">
                  Back Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Calculate stats
  const totalSalesRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
  const pendingCustomRequestsCount = customOrders.filter(co => co.status === 'new').length;
  const outOfStockCount = inventory.filter(p => p.stock <= 0).length;

  return (
    <>
      <Helmet>
        <title>Admin Dashboard Console — CozyKnots</title>
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="flex items-center gap-3 mb-8">
            <Link to="/account" className="flex h-9 w-9 items-center justify-center rounded-full border border-beige bg-ivory text-brown hover:bg-cream dark:border-beige/15 dark:bg-darkSurface dark:text-darkText cursor-pointer">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="font-serif text-3xl font-semibold text-brown dark:text-ivory">
              Admin Console
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Sidebar Tabs */}
            <aside className="lg:col-span-3 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-5 rounded-[24px] shadow-sm flex flex-col gap-6 w-full">
              <span className="text-[10px] font-sans font-bold text-brown-soft/60 dark:text-darkText/40 uppercase tracking-widest block border-b border-beige/50 dark:border-beige/10 pb-2">Console Controls</span>
              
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
              </nav>
            </aside>

            {/* Main Content Pane */}
            <main className="lg:col-span-9 w-full bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm min-h-[500px]">
              
              {loadingData ? (
                <div className="flex flex-col gap-6 animate-pulse">
                  <div className="w-48 h-6 bg-beige dark:bg-darkBg rounded-full" />
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-20 bg-beige dark:bg-darkBg rounded-2xl" />
                    ))}
                  </div>
                  <div className="w-full h-60 bg-beige dark:bg-darkBg rounded-2xl" />
                </div>
              ) : (
                <Routes>
                  {/* Overview Tab */}
                  <Route path="/" element={
                    <div className="flex flex-col gap-8">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Dashboard Overview</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Real-time statistics of store activity.</p>
                      </div>

                      {/* Metrics Cards */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="p-4 bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 rounded-2xl shadow-sm">
                          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase tracking-widest block">Gross Revenue</span>
                          <span className="font-serif text-xl font-bold text-brown dark:text-ivory mt-1 flex items-center gap-0.5"><DollarSign className="w-4.5 h-4.5 text-sage-deep" /> {totalSalesRevenue.toFixed(2)}</span>
                        </div>
                        <div className="p-4 bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 rounded-2xl shadow-sm">
                          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase tracking-widest block">Total Orders</span>
                          <span className="font-serif text-xl font-bold text-brown dark:text-ivory block mt-1">{orders.length}</span>
                        </div>
                        <div className="p-4 bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 rounded-2xl shadow-sm">
                          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase tracking-widest block">Pending Requests</span>
                          <span className="font-serif text-xl font-bold text-brown dark:text-ivory block mt-1 text-blush-deep dark:text-blush">{pendingCustomRequestsCount}</span>
                        </div>
                        <div className="p-4 bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 rounded-2xl shadow-sm">
                          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/50 uppercase tracking-widest block">Out of Stock</span>
                          <span className={`font-serif text-xl font-bold block mt-1 ${outOfStockCount > 0 ? 'text-red-500' : 'text-brown dark:text-ivory'}`}>{outOfStockCount}</span>
                        </div>
                      </div>

                      {/* Recent orders */}
                      <div className="flex flex-col gap-4">
                        <h3 className="font-serif text-base font-semibold text-brown dark:text-ivory">Recent Orders</h3>
                        {orders.length === 0 ? (
                          <div className="p-8 border border-dashed border-beige dark:border-beige/15 rounded-2xl text-center text-xs font-sans text-brown-soft dark:text-darkText">
                            No orders placed yet.
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3">
                            {orders.slice(0, 5).map(o => (
                              <div key={o.id} className="flex justify-between items-center bg-cream/45 dark:bg-darkBg/10 border border-beige/40 dark:border-beige/10 p-4 rounded-xl text-xs font-sans">
                                <div>
                                  <span className="font-bold block text-brown dark:text-ivory">Order #{o.id}</span>
                                  <span className="text-[10px] text-brown-soft dark:text-darkText/60 block mt-0.5">Email: {o.email}</span>
                                </div>
                                <div className="text-right">
                                  <span className="font-bold block text-brown dark:text-ivory">{formatPrice(o.total, currency, rates)}</span>
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-sage-deep dark:text-sage block mt-0.5">{o.status}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  } />

                  {/* Dispatch Orders Tab */}
                  <Route path="/orders" element={
                    <div className="flex flex-col gap-6">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Dispatch Orders</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Review orders and trigger shipment dispatches.</p>
                      </div>

                      {orders.length === 0 ? (
                        <div className="py-12 border border-dashed border-beige dark:border-beige/15 rounded-2xl text-center text-xs font-sans text-brown-soft">
                          No orders placed yet.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-6">
                          {orders.map(o => (
                            <div key={o.id} className="border border-beige/45 dark:border-beige/10 rounded-2xl bg-cream/20 dark:bg-darkBg/10 p-5 flex flex-col gap-4">
                              <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-beige/40 dark:border-beige/10 text-xs font-sans text-brown-soft dark:text-darkText">
                                <div>
                                  <span>ID: <span className="font-bold text-brown dark:text-ivory">{o.id}</span></span>
                                  <span className="ml-4">Customer: <span className="font-semibold text-brown dark:text-ivory">{o.email}</span></span>
                                </div>
                                <span className="font-bold text-brown dark:text-ivory">{formatPrice(o.total, currency, rates)}</span>
                              </div>

                              <div className="text-xs font-sans text-brown-soft dark:text-darkText leading-relaxed">
                                <p className="font-bold text-brown dark:text-ivory">Ship to: {o.address.name}</p>
                                <p>{o.address.address}, {o.address.city}, {o.address.state} {o.address.postalCode}, {o.address.country}</p>
                              </div>

                              {/* Items list */}
                              <div className="text-[11px] font-sans text-brown-soft dark:text-darkText/80 flex flex-col gap-1.5 bg-cream dark:bg-darkBg p-3 rounded-xl">
                                {o.items.map((item, idx) => (
                                  <div key={idx} className="flex justify-between">
                                    <span>{item.name} ({item.color}) x{item.quantity}</span>
                                    <span>{formatPrice(item.price * item.quantity, currency, rates)}</span>
                                  </div>
                                ))}
                              </div>

                              {/* Dispatch controls */}
                              <div className="flex items-center justify-between border-t border-beige/35 dark:border-beige/5 pt-3 mt-1">
                                <span className="text-xs font-sans text-brown-soft dark:text-darkText/60">Update Shipment status:</span>
                                <select
                                  value={o.status}
                                  onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                                  className="px-2 py-1.5 bg-cream dark:bg-darkBg border border-beige dark:border-beige/25 rounded-xl font-sans text-xs text-brown dark:text-darkText focus:outline-none cursor-pointer"
                                >
                                  <option value="placed">Placed</option>
                                  <option value="processing">Processing</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                </select>
                              </div>

                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  } />

                  {/* Custom Requests Tab */}
                  <Route path="/custom-orders" element={
                    <div className="flex flex-col gap-6">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Custom Crochet Requests</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Review customer custom requests and update collaboration status.</p>
                      </div>

                      {customOrders.length === 0 ? (
                        <div className="py-12 border border-dashed border-beige dark:border-beige/15 rounded-2xl text-center text-xs font-sans text-brown-soft">
                          No custom order requests submitted.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-6">
                          {customOrders.map(co => (
                            <div key={co.id} className="border border-beige/45 dark:border-beige/10 rounded-2xl bg-cream/20 dark:bg-darkBg/10 p-5 flex flex-col gap-4">
                              
                              <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-beige/40 dark:border-beige/10 text-xs font-sans text-brown-soft dark:text-darkText">
                                <div>
                                  <span>ID: <span className="font-mono font-bold text-brown dark:text-ivory">{co.id}</span></span>
                                  <span className="ml-4">Category: <span className="font-bold text-blush-deep dark:text-blush capitalize">{co.category}</span></span>
                                </div>
                                <span className="text-[10px] text-brown-soft dark:text-darkText/60">
                                  Date: {new Date(co.created_at).toLocaleDateString()}
                                </span>
                              </div>

                              <div className="text-xs font-sans text-brown-soft dark:text-darkText leading-relaxed">
                                <p className="font-bold text-brown dark:text-ivory">Description:</p>
                                <p className="italic mt-0.5">"{co.description}"</p>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 text-[10px] bg-cream dark:bg-darkBg p-3 rounded-xl">
                                  <span>Yarn: <span className="font-bold text-brown dark:text-ivory">{co.preferences.yarn}</span></span>
                                  <span>Colors: <span className="font-bold text-brown dark:text-ivory">{co.preferences.colors}</span></span>
                                  <span>Urgency: <span className="font-bold text-brown dark:text-ivory capitalize">{co.preferences.urgency}</span></span>
                                  <span>Budget: <span className="font-bold text-brown dark:text-ivory">{co.preferences.budget}</span></span>
                                </div>
                              </div>

                              {/* Status update controls */}
                              <div className="flex items-center justify-between border-t border-beige/35 dark:border-beige/5 pt-3 mt-1">
                                <span className="text-xs font-sans text-brown-soft dark:text-darkText/60">Update Collaboration status:</span>
                                <select
                                  value={co.status}
                                  onChange={(e) => handleUpdateCustomStatus(co.id, e.target.value)}
                                  className="px-2 py-1.5 bg-cream dark:bg-darkBg border border-beige dark:border-beige/25 rounded-xl font-sans text-xs text-brown dark:text-darkText focus:outline-none cursor-pointer"
                                >
                                  <option value="new">New</option>
                                  <option value="in_progress">In Progress</option>
                                  <option value="ready">Ready</option>
                                  <option value="delivered">Delivered</option>
                                </select>
                              </div>

                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  } />

                  {/* Inventory Tab */}
                  <Route path="/inventory" element={
                    <div className="flex flex-col gap-6">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-brown dark:text-ivory">Manage Catalog Inventory</h2>
                        <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">Edit product prices and stock levels instantly.</p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs font-sans text-brown-soft dark:text-darkText/80 text-left border-collapse">
                          <thead>
                            <tr className="border-b border-beige dark:border-beige/10 font-bold text-brown dark:text-ivory">
                              <th className="py-3 px-2">Creations</th>
                              <th className="py-3 px-2">Category</th>
                              <th className="py-3 px-2">Price</th>
                              <th className="py-3 px-2">Stock Level</th>
                              <th className="py-3 px-2 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {inventory.map((prod) => {
                              const isEditing = editingProductId === prod.id;
                              return (
                                <tr key={prod.id} className="border-b border-beige/40 dark:border-beige/5 hover:bg-cream/20 dark:hover:bg-darkBg/10">
                                  <td className="py-3.5 px-2 font-serif font-bold text-brown dark:text-ivory">{prod.name}</td>
                                  <td className="py-3.5 px-2 capitalize">{prod.category}</td>
                                  
                                  {/* Price cell */}
                                  <td className="py-3.5 px-2">
                                    {isEditing ? (
                                      <input
                                        type="text"
                                        value={editFields.price}
                                        onChange={(e) => setEditFields(prev => ({ ...prev, price: e.target.value }))}
                                        className="w-16 px-2 py-1 bg-cream dark:bg-darkBg border border-beige dark:border-beige/25 rounded-md font-sans text-xs text-brown dark:text-darkText focus:outline-none"
                                      />
                                    ) : (
                                      <span>{formatPrice(prod.price, currency, rates)}</span>
                                    )}
                                  </td>

                                  {/* Stock cell */}
                                  <td className="py-3.5 px-2">
                                    {isEditing ? (
                                      <input
                                        type="number"
                                        value={editFields.stock}
                                        onChange={(e) => setEditFields(prev => ({ ...prev, stock: e.target.value }))}
                                        className="w-14 px-2 py-1 bg-cream dark:bg-darkBg border border-beige dark:border-beige/25 rounded-md font-sans text-xs text-brown dark:text-darkText focus:outline-none"
                                      />
                                    ) : (
                                      <span className={`font-bold ${prod.stock === 0 ? 'text-red-500' : 'text-brown dark:text-ivory'}`}>
                                        {prod.stock === 0 ? 'Out of stock' : prod.stock}
                                      </span>
                                    )}
                                  </td>

                                  {/* Actions */}
                                  <td className="py-3.5 px-2 text-right">
                                    {isEditing ? (
                                      <button
                                        onClick={() => handleSaveProduct(prod.id)}
                                        className="inline-flex items-center gap-1 px-3 py-1 bg-sage text-cream hover:bg-sage-deep rounded-md font-bold transition-all cursor-pointer border-none"
                                      >
                                        <Save className="w-3.5 h-3.5" /> Save
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => handleEditProduct(prod)}
                                        className="inline-flex items-center gap-1 px-3 py-1 border border-beige hover:bg-cream dark:border-beige/20 dark:hover:bg-darkBg rounded-md font-bold transition-all cursor-pointer bg-transparent text-brown dark:text-darkText"
                                      >
                                        <Edit className="w-3.5 h-3.5" /> Edit
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                    </div>
                  } />
                </Routes>
              )}

            </main>

          </div>

        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
