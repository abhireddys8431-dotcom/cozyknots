import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  SlidersHorizontal, Grid, List, X, Search, 
  ChevronLeft, ChevronRight, Star, Heart, ShoppingCart, Eye
} from 'lucide-react';
import { seedProducts } from '../data/seedProducts';
import { useUiStore } from '../store/uiStore';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { formatPrice } from '../lib/helpers';
import ProductCard from '../components/product/ProductCard';
import QuickView from '../components/product/QuickView';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const COLOR_OPTIONS = [
  { name: 'Cream & Ivory', values: ['cream', 'ivory', 'oatmeal', 'white'] },
  { name: 'Sage & Green', values: ['sage', 'green', 'mint', 'olive', 'emerald'] },
  { name: 'Yellow & Mustard', values: ['yellow', 'mustard'] },
  { name: 'Pink & Blush', values: ['pink', 'blush', 'rose'] },
  { name: 'Blue & Lilac', values: ['blue', 'lilac'] },
  { name: 'Brown & Terra Cotta', values: ['brown', 'terra cotta', 'earth'] },
  { name: 'Charcoal & Grey', values: ['charcoal', 'grey'] }
];

const COLOR_INDICATORS = {
  'Cream & Ivory': 'bg-[#FAF9F6] border border-charcoal/20',
  'Sage & Green': 'bg-[#8A9A86] border border-sage-deep/20',
  'Yellow & Mustard': 'bg-[#DCAE1D] border border-yellow-600/20',
  'Pink & Blush': 'bg-[#E8C5C8] border border-blush-deep/20',
  'Blue & Lilac': 'bg-[#9CAFBE] border border-blue-600/20',
  'Brown & Terra Cotta': 'bg-[#A08B7A] border border-brown-soft/20',
  'Charcoal & Grey': 'bg-[#36454F] border border-black/20'
};

const ProductListCard = ({ product, onQuickView }) => {
  const { currency, rates } = useUiStore();
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const isFavorite = isInWishlist(product.id);
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product, product.colors[0], 1);
    useUiStore.getState().addToast(`${product.name} added to cart!`, 'success');
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    toggleWishlist(product.id);
    const msg = isFavorite ? 'Removed from wishlist' : 'Added to wishlist';
    useUiStore.getState().addToast(msg, 'success');
  };

  return (
    <div className="group relative flex flex-col sm:flex-row w-full bg-cream dark:bg-darkSurface border border-beige/40 dark:border-beige/10 rounded-2xl p-4 transition-all duration-300 shadow-warm hover:shadow-warm-hover active:scale-[0.995] overflow-hidden gap-6">
      {/* Image (Left) */}
      <div className="relative w-full sm:w-52 h-52 rounded-xl overflow-hidden bg-ivory dark:bg-darkBg flex-shrink-0">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105 cursor-pointer"
          loading="lazy"
          onClick={() => onQuickView(product)}
        />
        {product.badge && (
          <Badge 
            variant={product.badge === 'Bestseller' ? 'primary' : product.badge === 'New' ? 'secondary' : 'neutral'}
            className="absolute top-3.5 left-3.5 z-10 pointer-events-none"
          >
            {product.badge}
          </Badge>
        )}
        {isLowStock && (
          <Badge variant="danger" className="absolute bottom-3.5 left-3.5 z-10 pointer-events-none">
            Only {product.stock} left!
          </Badge>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px] flex items-center justify-center z-10 pointer-events-none">
            <Badge variant="neutral" className="bg-charcoal text-cream dark:bg-darkBg">
              Sold Out
            </Badge>
          </div>
        )}
      </div>

      {/* Info (Right) */}
      <div className="flex flex-col flex-grow justify-between py-1">
        <div>
          <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
            {product.category}
          </span>
          <Link to={`/product/${product.id}`} className="block mt-1">
            <h3 className="font-serif text-xl font-semibold text-brown hover:text-blush-deep dark:text-ivory dark:hover:text-blush transition-colors">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1 mt-1">
            <div className="flex items-center text-yellow-500">
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="text-xs font-sans font-semibold text-brown dark:text-darkText">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[10px] font-sans text-brown-soft dark:text-darkText/60">
              ({product.reviewsCount} reviews)
            </span>
          </div>
          <p className="font-sans text-sm text-brown-soft dark:text-darkText mt-3 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
          {/* Colors */}
          <div className="flex gap-1.5 mt-3 flex-wrap">
            {product.colors.map(col => (
              <span key={col} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-ivory border border-beige/40 text-brown-soft dark:bg-darkBg dark:border-beige/10 dark:text-darkText">
                {col}
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-beige/35 dark:border-beige/5">
          <span className="font-sans font-bold text-xl text-brown dark:text-ivory">
            {formatPrice(product.price, currency, rates)}
          </span>
          
          <div className="flex gap-2">
            <button
              onClick={handleWishlistToggle}
              className={`p-2.5 rounded-full border transition-all cursor-pointer shadow-sm ${
                isFavorite 
                  ? 'bg-blush border-blush text-blush-deep dark:bg-blush-deep dark:text-cream' 
                  : 'bg-white text-brown border-beige/50 hover:bg-ivory dark:bg-darkSurface dark:text-darkText dark:border-beige/15 dark:hover:bg-darkBg'
              }`}
              aria-label="Add to wishlist"
            >
              <Heart className="w-4.5 h-4.5" />
            </button>
            <button
              onClick={() => onQuickView(product)}
              className="p-2.5 rounded-full border border-beige/50 bg-white hover:bg-ivory text-brown transition-all shadow-sm cursor-pointer dark:bg-darkSurface dark:text-darkText dark:border-beige/15 dark:hover:bg-darkBg"
              aria-label="Quick View"
            >
              <Eye className="w-4.5 h-4.5" />
            </button>
            <Button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              variant="primary"
              className="flex items-center gap-1.5 py-2 px-4 text-xs font-semibold"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Parse filters from URL
  const category = searchParams.get('category') || 'all';
  const maxPrice = Number(searchParams.get('maxPrice')) || 100;
  const rating = Number(searchParams.get('rating')) || 0;
  const selectedColors = searchParams.getAll('color');
  const sort = searchParams.get('sort') || 'default';
  const view = searchParams.get('view') || 'grid';
  const page = Number(searchParams.get('page')) || 1;
  const searchQuery = searchParams.get('q') || '';

  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const updateFilters = (newFilters) => {
    const current = Object.fromEntries(searchParams.entries());
    
    // We need to special handle selected colors array
    // To support multiple colors, we need to extract all 'color' values from searchParams first, 
    // unless 'color' is being explicitly updated.
    let updatedColors = [...selectedColors];
    if (newFilters.color !== undefined) {
      updatedColors = newFilters.color;
      delete newFilters.color;
    }

    const updated = { ...current, ...newFilters };
    
    // Clean up defaults or empty values
    Object.keys(updated).forEach(key => {
      if (
        updated[key] === undefined || 
        updated[key] === null || 
        updated[key] === '' || 
        (key === 'category' && updated[key] === 'all') ||
        (key === 'maxPrice' && Number(updated[key]) === 100) ||
        (key === 'rating' && Number(updated[key]) === 0) ||
        (key === 'sort' && updated[key] === 'default') ||
        (key === 'view' && updated[key] === 'grid') ||
        (key === 'page' && Number(updated[key]) === 1) ||
        key === 'color' // will be handled separately
      ) {
        delete updated[key];
      }
    });

    // Reconstruct URLSearchParams to properly handle multiple color keys
    const finalParams = new URLSearchParams();
    Object.entries(updated).forEach(([k, v]) => {
      finalParams.append(k, v);
    });
    
    updatedColors.forEach(col => {
      finalParams.append('color', col);
    });
    
    setSearchParams(finalParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilters({ q: localSearch, page: 1 });
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setLocalSearch('');
  };

  const handleCategorySelect = (cat) => {
    updateFilters({ category: cat, page: 1 });
  };

  const handlePriceChange = (e) => {
    updateFilters({ maxPrice: e.target.value, page: 1 });
  };

  const handleRatingSelect = (rate) => {
    updateFilters({ rating: rate, page: 1 });
  };

  const handleColorToggle = (colorName) => {
    let updatedColors = [...selectedColors];
    if (updatedColors.includes(colorName)) {
      updatedColors = updatedColors.filter(c => c !== colorName);
    } else {
      updatedColors.push(colorName);
    }
    updateFilters({ color: updatedColors, page: 1 });
  };

  const handleSortChange = (e) => {
    updateFilters({ sort: e.target.value, page: 1 });
  };

  const handleViewToggle = (viewMode) => {
    updateFilters({ view: viewMode });
  };

  const handlePageChange = (pageNum) => {
    updateFilters({ page: pageNum });
  };

  // Load and merge local storage inventory overrides
  const inventoryOverrides = JSON.parse(localStorage.getItem('cozyknots_inventory') || '{}');
  const productsList = seedProducts.map(p => inventoryOverrides[p.id] ? { ...p, ...inventoryOverrides[p.id] } : p);

  // Filter products engine
  const filteredProducts = productsList.filter((product) => {
    // 1. Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = product.name.toLowerCase().includes(q);
      const matchDesc = product.description.toLowerCase().includes(q);
      const matchCat = product.category.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchCat) return false;
    }

    // 2. Category
    if (category !== 'all' && product.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }

    // 3. Max Price
    if (product.price > maxPrice) {
      return false;
    }

    // 4. Rating
    if (product.rating < rating) {
      return false;
    }

    // 5. Colors
    if (selectedColors.length > 0) {
      const matchColor = product.colors.some(pc => {
        const pcLower = pc.toLowerCase();
        return selectedColors.some(groupName => {
          const group = COLOR_OPTIONS.find(c => c.name === groupName);
          if (!group) return false;
          return group.values.some(v => pcLower.includes(v));
        });
      });
      if (!matchColor) return false;
    }

    return true;
  });

  // Sort products engine
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sort === 'price_asc') {
      return a.price - b.price;
    }
    if (sort === 'price_desc') {
      return b.price - a.price;
    }
    if (sort === 'newest') {
      const aNew = a.badge === 'New' ? 1 : 0;
      const bNew = b.badge === 'New' ? 1 : 0;
      if (bNew !== aNew) return bNew - aNew;
      return Number(b.id) - Number(a.id);
    }
    if (sort === 'popularity') {
      return b.reviewsCount - a.reviewsCount;
    }
    return 0;
  });

  // Pagination calculation
  const ITEMS_PER_PAGE = 8;
  const totalItems = sortedProducts.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const currentPage = Math.min(Math.max(1, page), totalPages || 1);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const hasActiveFilters = category !== 'all' || maxPrice !== 100 || rating !== 0 || selectedColors.length > 0 || searchQuery !== '';

  const categories = ['all', 'bags', 'blankets', 'toys', 'home decor', 'accessories'];

  const openQuickView = (product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };

  const closeQuickView = () => {
    setSelectedProduct(null);
    setIsQuickViewOpen(false);
  };

  // Render Filters inside a component to reuse in Mobile Drawer and Desktop Sidebar
  const FiltersContent = () => (
    <div className="flex flex-col gap-8">
      {/* Search Bar */}
      <div>
        <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider mb-3">
          Search
        </h3>
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <input
            type="text"
            placeholder="Search cozy knots..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full pl-4 pr-10 py-2.5 bg-cream dark:bg-darkBg border border-beige dark:border-beige/25 rounded-2xl font-sans text-xs text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all duration-300"
          />
          <button 
            type="submit" 
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brown-soft dark:text-darkText hover:text-brown dark:hover:text-cream cursor-pointer border-none bg-transparent"
            aria-label="Search button"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider mb-3">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`w-full flex justify-between items-center text-left py-1.5 px-3 rounded-lg text-xs font-semibold font-sans uppercase tracking-wider transition-all cursor-pointer border-none ${
                category === cat
                  ? 'bg-blush text-charcoal'
                  : 'text-brown hover:bg-cream dark:text-darkText dark:hover:bg-darkSurface bg-transparent'
              }`}
            >
              <span>{cat}</span>
              <span className="text-[10px] font-normal opacity-60">
                ({seedProducts.filter(p => cat === 'all' ? true : p.category.toLowerCase() === cat.toLowerCase()).length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Slider */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider">
            Max Price
          </h3>
          <span className="text-xs font-sans font-bold text-blush-deep dark:text-blush">
            Up to ${maxPrice}
          </span>
        </div>
        <input
          type="range"
          min="10"
          max="100"
          step="5"
          value={maxPrice}
          onChange={handlePriceChange}
          className="w-full h-1.5 bg-beige/55 dark:bg-beige/10 rounded-lg appearance-none cursor-pointer accent-blush-deep dark:accent-blush"
        />
        <div className="flex justify-between text-[10px] font-sans text-brown-soft dark:text-darkText/60 mt-1">
          <span>$10</span>
          <span>$100</span>
        </div>
      </div>

      {/* Color swatches */}
      <div>
        <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider mb-3">
          Colors
        </h3>
        <div className="flex flex-col gap-2">
          {COLOR_OPTIONS.map((col) => {
            const isChecked = selectedColors.includes(col.name);
            return (
              <button
                key={col.name}
                onClick={() => handleColorToggle(col.name)}
                className="flex items-center gap-2.5 text-left cursor-pointer border-none bg-transparent w-full group py-0.5"
              >
                <div 
                  className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${COLOR_INDICATORS[col.name] || 'bg-beige'} ${
                    isChecked ? 'ring-2 ring-blush-deep dark:ring-blush ring-offset-2 dark:ring-offset-darkBg' : 'group-hover:scale-105'
                  }`}
                />
                <span className={`text-xs font-sans transition-colors ${
                  isChecked ? 'font-bold text-brown dark:text-ivory' : 'text-brown-soft group-hover:text-brown dark:text-darkText dark:group-hover:text-cream'
                }`}>
                  {col.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ratings Filter */}
      <div>
        <h3 className="font-serif text-sm font-bold text-brown dark:text-ivory uppercase tracking-wider mb-3">
          Minimum Rating
        </h3>
        <div className="flex flex-col gap-1.5">
          {[4.5, 4.0, 3.5, 0].map((rate) => (
            <button
              key={rate}
              onClick={() => handleRatingSelect(rate)}
              className={`w-full flex items-center gap-2 py-1.5 px-3 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer border-none ${
                rating === rate
                  ? 'bg-blush text-charcoal'
                  : 'text-brown hover:bg-cream dark:text-darkText dark:hover:bg-darkSurface bg-transparent'
              }`}
            >
              {rate === 0 ? (
                <span>All Ratings</span>
              ) : (
                <>
                  <div className="flex gap-0.5 text-yellow-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-3.5 h-3.5 ${i < Math.floor(rate) ? 'fill-current' : 'text-beige dark:text-beige/25'}`} 
                      />
                    ))}
                  </div>
                  <span>{rate.toFixed(1)} & Up</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <Button
          onClick={clearAllFilters}
          variant="outline"
          className="w-full text-xs font-bold py-2.5 flex items-center justify-center gap-1.5"
        >
          <X className="w-3.5 h-3.5" /> Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Shop Cozy Crochet Collection — CozyKnots</title>
        <meta name="description" content="Browse our complete collection of handmade crochet market bags, baby blankets, plush toys, accessories, and home decor." />
        <link rel="canonical" href="https://cozyknots.netlify.app/shop" />
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center mb-10">
            <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
              Our Collection
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown dark:text-ivory mt-2">
              Shop Handmade Crochet
            </h1>
            <div className="w-24 h-1 bg-blush mx-auto mt-4 rounded-full" />
          </div>

          <div className="flex flex-col lg:flex-row gap-8 items-start relative">
            
            {/* Desktop Sidebar (Left) */}
            <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-6 rounded-[24px] shadow-sm">
              <FiltersContent />
            </aside>

            {/* Main Catalog View (Right) */}
            <div className="flex-grow w-full">
              
              {/* Utility Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-4 rounded-2xl mb-8 w-full shadow-sm">
                
                {/* Result count / active tags summary */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans text-brown-soft dark:text-darkText">
                    Showing <span className="font-bold text-brown dark:text-ivory">{totalItems === 0 ? 0 : startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, totalItems)}</span> of <span className="font-bold text-brown dark:text-ivory">{totalItems}</span> creations
                  </span>
                  {hasActiveFilters && (
                    <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold bg-blush/35 text-brown">
                      Filters Active
                    </span>
                  )}
                </div>

                {/* Controls (Sort, View Mode, Mobile Filter Toggle) */}
                <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                  
                  {/* Mobile Filters Toggle Button */}
                  <button
                    onClick={() => setMobileFiltersOpen(true)}
                    className="flex lg:hidden items-center gap-1.5 px-3 py-2 bg-cream hover:bg-ivory border border-beige dark:bg-darkBg dark:border-beige/20 dark:text-darkText rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" /> Filters
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Sort Selector */}
                    <select
                      value={sort}
                      onChange={handleSortChange}
                      className="px-3 py-2 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-xl font-sans text-xs text-brown dark:text-darkText focus:outline-none cursor-pointer"
                      aria-label="Sort products"
                    >
                      <option value="default">Sort by: Popularity</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="newest">Sort by: Newest</option>
                      <option value="popularity">Sort by: Reviews Count</option>
                    </select>

                    {/* Grid/List View Toggles */}
                    <div className="flex border border-beige dark:border-beige/20 rounded-xl overflow-hidden bg-cream dark:bg-darkBg">
                      <button
                        onClick={() => handleViewToggle('grid')}
                        className={`p-2 cursor-pointer transition-colors ${
                          view === 'grid' 
                            ? 'bg-blush text-charcoal' 
                            : 'text-brown-soft hover:bg-ivory dark:text-darkText dark:hover:bg-darkSurface'
                        }`}
                        aria-label="Grid view"
                      >
                        <Grid className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewToggle('list')}
                        className={`p-2 cursor-pointer transition-colors ${
                          view === 'list' 
                            ? 'bg-blush text-charcoal' 
                            : 'text-brown-soft hover:bg-ivory dark:text-darkText dark:hover:bg-darkSurface'
                        }`}
                        aria-label="List view"
                      >
                        <List className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>

              </div>

              {/* Active Filters Summary Pills */}
              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 mb-6 items-center">
                  <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText/60 uppercase tracking-wider">
                    Active:
                  </span>
                  {category !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-ivory dark:bg-darkSurface border border-beige dark:border-beige/25 text-brown dark:text-ivory font-medium">
                      Category: {category}
                      <button onClick={() => handleCategorySelect('all')} className="hover:text-blush-deep dark:hover:text-blush cursor-pointer border-none bg-transparent p-0">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {maxPrice !== 100 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-ivory dark:bg-darkSurface border border-beige dark:border-beige/25 text-brown dark:text-ivory font-medium">
                      Max Price: ${maxPrice}
                      <button onClick={() => updateFilters({ maxPrice: 100 })} className="hover:text-blush-deep dark:hover:text-blush cursor-pointer border-none bg-transparent p-0">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {rating !== 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-ivory dark:bg-darkSurface border border-beige dark:border-beige/25 text-brown dark:text-ivory font-medium">
                      Rating: {rating}+ ⭐
                      <button onClick={() => handleRatingSelect(0)} className="hover:text-blush-deep dark:hover:text-blush cursor-pointer border-none bg-transparent p-0">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedColors.map(col => (
                    <span key={col} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-ivory dark:bg-darkSurface border border-beige dark:border-beige/25 text-brown dark:text-ivory font-medium">
                      Color: {col}
                      <button onClick={() => handleColorToggle(col)} className="hover:text-blush-deep dark:hover:text-blush cursor-pointer border-none bg-transparent p-0">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {searchQuery !== '' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-ivory dark:bg-darkSurface border border-beige dark:border-beige/25 text-brown dark:text-ivory font-medium">
                      Search: "{searchQuery}"
                      <button onClick={() => updateFilters({ q: '' })} className="hover:text-blush-deep dark:hover:text-blush cursor-pointer border-none bg-transparent p-0">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  <button
                    onClick={clearAllFilters}
                    className="text-[10px] font-sans font-bold text-blush-deep dark:text-blush hover:underline cursor-pointer border-none bg-transparent"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Product Grid / List */}
              {paginatedProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-ivory dark:bg-darkSurface border border-dashed border-beige dark:border-beige/15 rounded-3xl text-center p-6">
                  <SlidersHorizontal className="w-10 h-10 text-brown-soft/40 mb-3" />
                  <h3 className="font-serif text-lg font-semibold text-brown dark:text-ivory mb-1">
                    No creations found
                  </h3>
                  <p className="font-sans text-sm text-brown-soft dark:text-darkText max-w-sm mb-4 leading-relaxed">
                    We couldn't find any crochet pieces matching your selected filters. Try broadening your criteria.
                  </p>
                  <Button onClick={clearAllFilters} variant="primary" className="py-2.5 px-6">
                    Clear Filters
                  </Button>
                </div>
              ) : (
                <div className={
                  view === 'grid' 
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' 
                    : 'flex flex-col gap-6'
                }>
                  {paginatedProducts.map((product) => (
                    view === 'grid' ? (
                      <ProductCard key={product.id} product={product} onQuickView={openQuickView} />
                    ) : (
                      <ProductListCard key={product.id} product={product} onQuickView={openQuickView} />
                    )
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-12 pt-8 border-t border-beige/35 dark:border-beige/5">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2.5 rounded-full border border-beige hover:bg-ivory dark:border-beige/25 dark:text-darkText dark:hover:bg-darkSurface disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center min-w-[40px] min-h-[40px] bg-transparent"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4.5 h-4.5" />
                  </button>
                  
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-full font-sans text-xs font-bold cursor-pointer transition-all border ${
                          currentPage === pageNum
                            ? 'bg-blush border-blush text-charcoal'
                            : 'border-beige hover:bg-ivory text-brown dark:border-beige/25 dark:text-darkText dark:hover:bg-darkSurface bg-transparent'
                        }`}
                        aria-label={`Page ${pageNum}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2.5 rounded-full border border-beige hover:bg-ivory dark:border-beige/25 dark:text-darkText dark:hover:bg-darkSurface disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center min-w-[40px] min-h-[40px] bg-transparent"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4.5 h-4.5" />
                  </button>
                </div>
              )}

            </div>

          </div>

          {/* QuickView Modal */}
          <QuickView
            isOpen={isQuickViewOpen}
            onClose={closeQuickView}
            product={selectedProduct}
          />
        </div>
      </div>

      {/* Mobile Drawer Slide-over Filter Panel */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-charcoal/50 backdrop-blur-sm transition-opacity duration-300">
          <div className="relative flex flex-col w-full max-w-xs bg-ivory dark:bg-darkSurface p-6 overflow-y-auto shadow-2xl h-full border-r border-beige/40 dark:border-beige/15">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-serif text-lg font-bold text-brown dark:text-ivory">
                Filter Creations
              </h2>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded-full text-brown-soft dark:text-darkText hover:bg-cream dark:hover:bg-darkBg cursor-pointer border-none bg-transparent"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <FiltersContent />
          </div>
        </div>
      )}
    </>
  );
};

export default Shop;
