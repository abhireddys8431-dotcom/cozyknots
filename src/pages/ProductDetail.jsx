import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Minus, Plus, ShoppingBag, ArrowLeft, Star, Heart, Flame, Sparkles } from 'lucide-react';
import { seedProducts } from '../data/seedProducts';
import { useCartStore } from '../store/cartStore';
import { useUiStore } from '../store/uiStore';
import { useWishlistStore } from '../store/wishlistStore';
import { formatPrice } from '../lib/helpers';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ImageGallery from '../components/product/ImageGallery';
import Accordion from '../components/ui/Accordion';
import ReviewsSection from '../components/product/ReviewsSection';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { currency, rates, addToast } = useUiStore();
  
  // Load and merge local storage inventory overrides
  const inventoryOverrides = JSON.parse(localStorage.getItem('cozyknots_inventory') || '{}');
  const productsList = seedProducts.map(p => inventoryOverrides[p.id] ? { ...p, ...inventoryOverrides[p.id] } : p);
  
  const product = productsList.find((p) => p.id === id);

  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [stock, setStock] = useState(product?.stock || 0);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // Reset state when product changes
  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]);
      setQuantity(1);
      setStock(product.stock);
    }
  }, [product]);

  // Real-time stock listener: listen for new orders and adjust stock locally
  useEffect(() => {
    if (!product) return;

    if (isMockSupabase) return;

    const channel = supabase
      .channel(`realtime-stock-${product.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          try {
            const items = payload.new?.items;
            if (Array.isArray(items)) {
              const matched = items.find(item => item.id === product.id);
              if (matched) {
                setStock(prev => Math.max(0, prev - matched.quantity));
              }
            }
          } catch (e) {
            console.warn("Failed to parse realtime stock update payload:", e);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [product]);

  // Recently Viewed Caching
  useEffect(() => {
    if (!product) return;
    const viewed = JSON.parse(localStorage.getItem('cozyknots_recently_viewed') || '[]');
    const updated = [product.id, ...viewed.filter(uid => uid !== product.id)].slice(0, 6);
    localStorage.setItem('cozyknots_recently_viewed', JSON.stringify(updated));
    
    // Fetch products to display (excluding current product)
    const list = productsList.filter(p => updated.includes(p.id) && p.id !== product.id);
    setRecentlyViewed(list);
  }, [product]);

  if (!product) {
    return (
      <div className="py-20 text-center font-serif text-2xl text-brown dark:text-ivory">
        Product not found
        <div className="mt-4">
          <Link to="/shop" className="text-sm font-sans font-semibold text-blush-deep dark:text-blush hover:underline">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const isFavorite = isInWishlist(product.id);
  const isLowStock = stock > 0 && stock <= 5;
  const isOutOfStock = stock === 0;

  const handleAddToCart = () => {
    addItem(product, selectedColor, quantity);
    addToast(`${quantity}x ${product.name} (${selectedColor}) added to cart!`, 'success');
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product.id);
    const msg = isFavorite ? 'Removed from wishlist' : 'Added to wishlist';
    addToast(msg, 'success');
  };

  const handleDecrease = () => setQuantity((prev) => Math.max(1, prev - 1));
  const handleIncrease = () => setQuantity((prev) => Math.min(stock || 10, prev + 1));

  // Frequently Bought Together Bundle setup
  const bundleProducts = productsList.filter(p => 
    product.frequentlyBoughtWith?.includes(p.id)
  );
  
  const hasBundle = bundleProducts.length > 0;
  const bundleTotalPrice = product.price + bundleProducts.reduce((sum, bp) => sum + bp.price, 0);

  const handleAddBundleToCart = () => {
    addItem(product, selectedColor, 1);
    bundleProducts.forEach(bp => {
      addItem(bp, bp.colors[0], 1);
    });
    addToast("Cozy bundle added to cart!", "success");
  };

  // Specs Accordion items
  const getCareInstructions = (category) => {
    switch (category.toLowerCase()) {
      case 'bags':
        return "Handcrafted from 100% premium mercerized cotton yarn. Hand wash in cool water with mild detergent, lay flat to dry, and avoid wringing to maintain its shape.";
      case 'blankets':
        return "Woven with ultra-soft organic bamboo-acrylic blend. Machine wash on a gentle cycle in a mesh laundry bag, tumble dry on low heat, and do not bleach.";
      case 'toys':
        return "Hand-crocheted with soft chenille yarn and hypoallergenic polyfill. Spot clean with a damp cloth or hand wash gently in cold water with mild baby soap, then air dry completely.";
      case 'accessories':
        return "Hand-knit using luxurious merino wool and alpaca blend. Hand wash only in lukewarm water with wool-safe wash, reshape while damp, and dry flat on a clean towel.";
      case 'home decor':
      default:
        return "100% premium cotton yarn. Machine wash cold on gentle cycle, lay flat to dry, and iron on medium heat if needed. Keep away from prolonged dampness.";
    }
  };

  const getDimensions = (category) => {
    switch (category.toLowerCase()) {
      case 'bags':
        return "Main body measures approximately 14in x 16in. Dual shoulder straps feature a comfortable 11in drop.";
      case 'blankets':
        return "Measures approximately 32in x 40in (standard nursery and stroller coverage sizing).";
      case 'toys':
        return "Stands approximately 10 inches tall from ears to toes (seated height is around 8 inches).";
      case 'accessories':
        return "One size fits most teens and adults with natural elastic stretch (Strap width: ~3.5 inches).";
      case 'home decor':
      default:
        return "Garlands measure 6 feet length with 9 blossoms. Cushion covers fit standard 18x18 inch inserts. Coasters are 5 inches in diameter.";
    }
  };

  const specItems = [
    {
      title: "Description",
      content: product.description
    },
    {
      title: "Materials & Care",
      content: (
        <div className="flex flex-col gap-2">
          <p>{getCareInstructions(product.category)}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cream-soft border border-beige/40 text-brown dark:bg-darkSurface dark:border-beige/10 dark:text-darkText text-[10px] font-bold font-sans">
              100% Handcrafted
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-cream-soft border border-beige/40 text-brown dark:bg-darkSurface dark:border-beige/10 dark:text-darkText text-[10px] font-bold font-sans">
              Premium Yarn
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-cream-soft border border-beige/40 text-brown dark:bg-darkSurface dark:border-beige/10 dark:text-darkText text-[10px] font-bold font-sans">
              Eco-Friendly
            </span>
          </div>
        </div>
      )
    },
    {
      title: "Dimensions",
      content: getDimensions(product.category)
    },
    {
      title: "Shipping & Returns",
      content: "All pieces are hand-knit or crocheted to order. Standard items ship within 3-5 business days. Free shipping is automatically applied on orders over $50. Unused items can be returned within 14 days of delivery (excluding custom items)."
    }
  ];

  // FAQ Accordion items
  const faqItems = [
    {
      title: "How do I care for my handmade crochet items?",
      content: "For best results, we recommend hand washing in cool water with a mild detergent. Reshape while damp and lay flat to dry. Do not wring or tumble dry unless specified on the care label."
    },
    {
      title: "Are the safety eyes on toys safe for babies?",
      content: "Yes, we use secure plastic safety eyes that are locked in place with a back washer on the inside of the toy. However, as with all toys, we recommend adult supervision for children under 3 years old."
    },
    {
      title: "Can I request a custom color or size for an item?",
      content: "Absolutely! We love custom requests. You can submit a request through our Custom Order page, and we will collaborate with you on yarn type, colors, and sizing."
    },
    {
      title: "How long does shipping take for handmade items?",
      content: "Since each item is hand-stitched with care, ready-to-ship items go out in 1-2 business days. Made-to-order items typically ship in 3-5 business days. You will receive a tracking number as soon as it ships."
    },
    {
      title: "What is your return policy?",
      content: "We take pride in our craftsmanship. If you are not satisfied with your purchase, you can return regular items within 14 days of delivery. Custom orders are non-refundable unless defective."
    }
  ];

  const relatedProducts = productsList
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <Helmet>
        <title>{`${product.name} — CozyKnots Handmade Crochet`}</title>
        <meta name="description" content={product.description.slice(0, 150)} />
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm font-sans font-semibold text-brown-soft hover:text-brown dark:text-darkText dark:hover:text-cream mb-8 cursor-pointer border-none bg-transparent"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {/* Grid Layout (Gallery & Info) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            
            {/* Gallery (Left Column) */}
            <ImageGallery images={product.images} alt={product.name} />

            {/* Info details right (Right Column) */}
            <div className="flex flex-col">
              
              {/* Category */}
              <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
                {product.category}
              </span>

              {/* Name */}
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory leading-tight mt-2">
                {product.name}
              </h1>

              {/* Rating & Stock Indicator Row */}
              <div className="flex flex-wrap items-center gap-4 mt-3">
                <div className="flex items-center gap-1">
                  <div className="flex items-center text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  <span className="text-sm font-sans font-bold text-brown dark:text-ivory">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-xs font-sans text-brown-soft dark:text-darkText/60">
                    ({product.reviewsCount} reviews)
                  </span>
                </div>

                {isLowStock && (
                  <div className="flex items-center gap-1 bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full text-xs font-bold animate-pulse">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    Only {stock} items left!
                  </div>
                )}
                {isOutOfStock && (
                  <span className="text-xs font-bold text-charcoal bg-beige/40 dark:bg-darkSurface dark:text-darkText px-2.5 py-1 rounded-full">
                    Sold Out
                  </span>
                )}
              </div>

              {/* Price */}
              <span className="font-sans font-bold text-2xl sm:text-3xl text-brown dark:text-ivory mt-4 block">
                {formatPrice(product.price, currency, rates)}
              </span>

              {/* Divider */}
              <div className="w-full h-px bg-beige/65 dark:bg-beige/10 my-6" />

              {/* Colors */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider">
                  Color: <span className="text-brown-soft dark:text-darkText font-normal">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold font-sans border transition-all cursor-pointer ${
                        selectedColor === color
                          ? 'bg-blush border-blush text-charcoal'
                          : 'border-beige text-brown hover:bg-ivory dark:border-beige/25 dark:text-darkText dark:hover:bg-darkSurface bg-transparent'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex flex-col gap-2 mt-6">
                <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider">
                  Quantity
                </span>
                <div className="flex items-center border border-beige dark:border-beige/20 rounded-full bg-cream dark:bg-darkSurface overflow-hidden w-fit">
                  <button
                    onClick={handleDecrease}
                    disabled={isOutOfStock}
                    className="p-2.5 hover:bg-ivory dark:hover:bg-darkBg text-brown-soft cursor-pointer min-w-[40px] flex items-center justify-center border-none bg-transparent disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-sans font-bold px-4 text-brown dark:text-ivory">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrease}
                    disabled={isOutOfStock || quantity >= stock}
                    className="p-2.5 hover:bg-ivory dark:hover:bg-darkBg text-brown-soft cursor-pointer min-w-[40px] flex items-center justify-center border-none bg-transparent disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <Button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  variant="primary"
                  className="flex-grow flex items-center justify-center gap-2 py-3.5 shadow-sm"
                >
                  <ShoppingBag className="w-4.5 h-4.5" />
                  {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
                </Button>
                
                <button
                  onClick={handleWishlistToggle}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer shadow-sm flex items-center justify-center ${
                    isFavorite 
                      ? 'bg-blush border-blush text-blush-deep dark:bg-blush-deep dark:text-cream' 
                      : 'bg-white text-brown border-beige/60 hover:bg-ivory dark:bg-darkSurface dark:text-darkText dark:border-beige/15 dark:hover:bg-darkBg'
                  }`}
                  aria-label="Add to wishlist"
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Specifications Accordion (Directly under options) */}
              <div className="mt-8">
                <Accordion items={specItems} />
              </div>

            </div>

          </div>

          {/* Frequently Bought Together Section */}
          {hasBundle && (
            <div className="mt-16 bg-ivory/50 dark:bg-darkSurface/30 border border-beige/45 dark:border-beige/10 p-6 sm:p-8 rounded-[24px]">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-5 h-5 text-blush-deep dark:text-blush" />
                <h3 className="font-serif text-xl font-semibold text-brown dark:text-ivory">
                  Frequently Bought Together
                </h3>
              </div>
              
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                
                {/* Images Chain */}
                <div className="flex items-center gap-3 sm:gap-6 flex-wrap justify-center md:justify-start">
                  
                  {/* Active Product */}
                  <div className="flex flex-col items-center">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-ivory border border-beige/40 dark:border-beige/10">
                      <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[10px] font-sans font-bold text-brown dark:text-ivory mt-1 max-w-[80px] text-center truncate">{product.name}</span>
                  </div>

                  {bundleProducts.map((bp) => (
                    <React.Fragment key={bp.id}>
                      <span className="text-xl font-sans text-brown-soft font-bold dark:text-darkText">+</span>
                      <div className="flex flex-col items-center">
                        <Link to={`/product/${bp.id}`} className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-ivory border border-beige/40 dark:border-beige/10 block hover:scale-105 transition-transform">
                          <img src={bp.images[0]} alt={bp.name} className="w-full h-full object-cover" />
                        </Link>
                        <span className="text-[10px] font-sans font-bold text-brown dark:text-ivory mt-1 max-w-[80px] text-center truncate">{bp.name}</span>
                      </div>
                    </React.Fragment>
                  ))}

                </div>

                {/* Bundle Checkout Box */}
                <div className="bg-cream dark:bg-darkBg border border-beige/40 dark:border-beige/10 p-5 rounded-2xl flex flex-col gap-3 min-w-[240px] text-center md:text-left shadow-sm">
                  <div>
                    <span className="text-xs font-sans text-brown-soft dark:text-darkText/60 block">Bundle Price</span>
                    <span className="font-sans font-bold text-2xl text-brown dark:text-ivory">
                      {formatPrice(bundleTotalPrice, currency, rates)}
                    </span>
                  </div>
                  <Button
                    onClick={handleAddBundleToCart}
                    variant="primary"
                    className="w-full py-2.5 text-xs font-bold"
                  >
                    Add Bundle to Cart
                  </Button>
                </div>

              </div>
            </div>
          )}

          {/* Related Products Section */}
          {relatedProducts.length > 0 && (
            <div className="mt-20 border-t border-beige/65 dark:border-beige/10 pt-16">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-brown dark:text-ivory mb-8">
                Related Creations
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {relatedProducts.map((p) => (
                  <Link key={p.id} to={`/product/${p.id}`} className="block">
                    <div className="group relative flex flex-col bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 rounded-2xl p-4 transition-all duration-300 shadow-sm hover:shadow-warm hover:scale-[1.01]">
                      <div className="w-full h-48 rounded-xl overflow-hidden bg-cream dark:bg-darkBg">
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103" />
                      </div>
                      <h3 className="font-serif text-sm font-semibold text-brown dark:text-ivory mt-3 line-clamp-1">{p.name}</h3>
                      <span className="font-sans font-bold text-xs text-brown dark:text-ivory mt-1">{formatPrice(p.price, currency, rates)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* FAQ Accordion Section */}
          <div className="mt-16 border-t border-beige/65 dark:border-beige/10 pt-16">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-brown dark:text-ivory mb-6 text-center">
              Care & Handcraft FAQs
            </h2>
            <div className="max-w-3xl mx-auto">
              <Accordion items={faqItems} />
            </div>
          </div>

          {/* Recently Viewed Carousel Section */}
          {recentlyViewed.length > 0 && (
            <div className="mt-16 border-t border-beige/65 dark:border-beige/10 pt-16">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-brown dark:text-ivory mb-8">
                Recently Viewed
              </h2>
              <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin">
                {recentlyViewed.map((p) => (
                  <Link key={p.id} to={`/product/${p.id}`} className="block w-48 flex-shrink-0 group">
                    <div className="flex flex-col bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/10 rounded-2xl p-3 shadow-sm transition-all hover:scale-[1.01]">
                      <div className="w-full h-32 rounded-xl overflow-hidden bg-cream dark:bg-darkBg mb-3">
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <h4 className="font-serif text-xs font-bold text-brown dark:text-ivory truncate group-hover:text-blush-deep dark:group-hover:text-blush transition-colors">{p.name}</h4>
                      <span className="font-sans text-xs font-bold text-brown dark:text-ivory mt-1">{formatPrice(p.price, currency, rates)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <ReviewsSection productId={product.id} />

        </div>
      </div>
    </>
  );
};

export default ProductDetail;
