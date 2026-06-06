import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Link } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// Layouts
import Navbar from './components/layout/Navbar';
import MobileMenu from './components/layout/MobileMenu';
import CartDrawer from './components/layout/CartDrawer';
import Footer from './components/layout/Footer';
import ToastContainer from './components/ui/Toast';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import Returns from './pages/Returns';
import Shipping from './pages/Shipping';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import CustomOrder from './pages/CustomOrder';
import Login from './pages/Login';
import Register from './pages/Register';
import AccountDashboard from './pages/AccountDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Stores
import { useAuthStore } from './store/authStore';
import { useUiStore } from './store/uiStore';

// Scroll to top on navigation helper
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Premium fallback page for parts of the app implemented in later phases
const PhaseStub = ({ title, phaseName }) => (
  <div className="mx-auto max-w-xl px-4 py-24 text-center flex flex-col items-center gap-6">
    <h1 className="font-serif text-3xl font-bold text-brown dark:text-ivory">{title}</h1>
    <p className="font-sans text-sm text-brown-soft dark:text-darkText max-w-sm leading-relaxed">
      This section of the CozyKnots platform is being integrated. Please head back to our collections page to browse our live catalog.
    </p>
    <Link 
      to="/shop" 
      className="px-6 py-2.5 bg-blush hover:bg-blush-deep text-charcoal text-sm font-semibold rounded-full shadow-sm transition-all"
    >
      Continue Shopping
    </Link>
  </div>
);

function App() {
  const initializeAuth = useAuthStore((state) => state.initialize);
  const initDarkMode = useUiStore((state) => state.initDarkMode);
  const fetchRates = useUiStore((state) => state.fetchRates);

  useEffect(() => {
    initializeAuth();
    initDarkMode();
    fetchRates();
  }, [initializeAuth, initDarkMode, fetchRates]);

  return (
    <HelmetProvider>
      <Router>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen bg-cream dark:bg-darkBg text-charcoal dark:text-darkText transition-colors duration-300">
          <Navbar />
          <MobileMenu />
          <CartDrawer />
          <ToastContainer />
          
          <main className="flex-grow">
            <Routes>
              {/* Completed routes */}
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/returns" element={<Returns />} />
              <Route path="/shipping" element={<Shipping />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/success/:orderId" element={<OrderSuccess />} />
              <Route path="/custom-order" element={<CustomOrder />} />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/register" element={<Register />} />
              <Route path="/account/*" element={<AccountDashboard />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              <Route path="*" element={<PhaseStub title="Page Not Found" phaseName="404" />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </Router>
    </HelmetProvider>
  );
}

export default App;
