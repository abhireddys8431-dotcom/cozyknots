import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useCartStore } from '../../store/cartStore';
import { useUiStore } from '../../store/uiStore';
import { formatPrice } from '../../lib/helpers';
import { Minus, Plus, ShoppingBag } from 'lucide-react';

export const QuickView = ({ isOpen, onClose, product }) => {
  const { addItem } = useCartStore();
  const { currency, rates, addToast } = useUiStore();
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Reset states when product changes
  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]);
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const handleAddToCart = () => {
    addItem(product, selectedColor, quantity);
    addToast(`${quantity}x ${product.name} (${selectedColor}) added to cart!`, 'success');
    onClose();
  };

  const handleDecrease = () => setQuantity((prev) => Math.max(1, prev - 1));
  const handleIncrease = () => setQuantity((prev) => Math.min(product.stock || 10, prev + 1));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Quick Shop" maxWidth="max-w-3xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Column: Main Image */}
        <div className="w-full h-72 sm:h-96 rounded-2xl overflow-hidden bg-ivory dark:bg-darkBg border border-beige/40 dark:border-beige/10">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Right Column: Details */}
        <div className="flex flex-col justify-between">
          <div className="flex flex-col gap-3">
            {/* Category */}
            <span className="text-[10px] font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
              {product.category}
            </span>

            {/* Name */}
            <h3 className="font-serif text-2xl font-semibold text-brown dark:text-ivory">
              {product.name}
            </h3>

            {/* Price */}
            <span className="font-sans font-bold text-xl text-brown dark:text-ivory">
              {formatPrice(product.price, currency, rates)}
            </span>

            {/* Description */}
            <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
              {product.description}
            </p>

            {/* Color Swatch Picker */}
            <div className="flex flex-col gap-2 mt-2">
              <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider">
                Select Color: <span className="text-brown-soft dark:text-darkText font-normal">{selectedColor}</span>
              </span>
              <div className="flex gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold font-sans border transition-all cursor-pointer ${
                      selectedColor === color
                        ? 'bg-blush border-blush text-charcoal'
                        : 'border-beige text-brown hover:bg-ivory dark:border-beige/25 dark:text-darkText dark:hover:bg-darkSurface'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex flex-col gap-2 mt-2">
              <span className="text-xs font-sans font-bold text-brown dark:text-ivory uppercase tracking-wider">
                Quantity
              </span>
              <div className="flex items-center border border-beige dark:border-beige/20 rounded-full bg-cream dark:bg-darkSurface overflow-hidden w-fit">
                <button
                  onClick={handleDecrease}
                  className="p-2 hover:bg-ivory dark:hover:bg-darkBg text-brown-soft cursor-pointer min-w-[36px] flex items-center justify-center"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-sans font-bold px-4 text-brown dark:text-ivory">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrease}
                  className="p-2 hover:bg-ivory dark:hover:bg-darkBg text-brown-soft cursor-pointer min-w-[36px] flex items-center justify-center"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Add to Cart CTA */}
          <div className="mt-8">
            <Button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              variant="primary"
              className="w-full flex items-center justify-center gap-2 py-3"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
            </Button>
          </div>

        </div>

      </div>
    </Modal>
  );
};

export default QuickView;
