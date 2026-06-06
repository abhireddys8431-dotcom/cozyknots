import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { formatPrice } from '../../lib/helpers';
import Badge from '../ui/Badge';

export const ProductCard = ({ product, onQuickView }) => {
  const { currency, rates } = useUiStore();
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const isFavorite = isInWishlist(product.id);
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, product.colors[0], 1);
    useUiStore.getState().addToast(`${product.name} added to cart!`, 'success');
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    const msg = isFavorite ? 'Removed from wishlist' : 'Added to wishlist';
    useUiStore.getState().addToast(msg, 'success');
  };

  const handleImageClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    }
  };

  return (
    <div className="group relative flex flex-col w-full bg-cream dark:bg-darkSurface border border-beige/40 dark:border-beige/10 rounded-2xl p-4 transition-all duration-300 shadow-warm hover:shadow-warm-hover active:scale-[0.99] overflow-hidden">
      
      {/* Product Image and Overlay Controls */}
      <div className="relative w-full h-56 rounded-xl overflow-hidden bg-ivory dark:bg-darkBg">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105 cursor-pointer"
          loading="lazy"
          onClick={handleImageClick}
        />

        {/* Badge Overlay */}
        {product.badge && (
          <Badge 
            variant={product.badge === 'Bestseller' ? 'primary' : product.badge === 'New' ? 'secondary' : 'neutral'}
            className="absolute top-3.5 left-3.5 z-10 pointer-events-none"
          >
            {product.badge}
          </Badge>
        )}

        {/* Low Stock Warning */}
        {isLowStock && (
          <Badge variant="danger" className="absolute bottom-3.5 left-3.5 z-10 pointer-events-none">
            Only {product.stock} left!
          </Badge>
        )}

        {/* Out of Stock Warning */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px] flex items-center justify-center z-10 pointer-events-none">
            <Badge variant="neutral" className="bg-charcoal text-cream dark:bg-darkBg">
              Sold Out
            </Badge>
          </div>
        )}

        {/* Wishlist Toggle Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-3.5 right-3.5 p-2 rounded-full backdrop-blur-md transition-all duration-300 z-10 cursor-pointer shadow-sm hover:scale-110 active:scale-95 ${
            isFavorite 
              ? 'bg-blush text-blush-deep dark:bg-blush-deep dark:text-cream' 
              : 'bg-white/80 text-brown hover:bg-white dark:bg-darkSurface/80 dark:text-darkText'
          }`}
          aria-label="Add to wishlist"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Product Content Details */}
      <div className="flex flex-col flex-grow mt-4">
        {/* Category */}
        <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
          {product.category}
        </span>

        {/* Title Link */}
        <Link to={`/product/${product.id}`} className="mt-1 flex-grow">
          <h3 className="font-serif text-base font-semibold text-brown hover:text-blush-deep dark:text-ivory dark:hover:text-blush transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        {/* Star Rating */}
        <div className="flex items-center gap-1 mt-1">
          <div className="flex items-center text-yellow-500">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <span className="text-xs font-sans font-semibold text-brown dark:text-darkText">
            {product.rating.toFixed(1)}
          </span>
          <span className="text-[10px] font-sans text-brown-soft dark:text-darkText/60">
            ({product.reviewsCount})
          </span>
        </div>

        {/* Price & Add to Cart Action */}
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-beige/35 dark:border-beige/5">
          <span className="font-sans font-bold text-base text-brown dark:text-ivory">
            {formatPrice(product.price, currency, rates)}
          </span>
          
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="p-2 rounded-full bg-sage hover:bg-sage-deep text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer hover:scale-110 active:scale-95 flex items-center justify-center min-w-[40px] min-h-[40px]"
            aria-label="Add to cart"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
