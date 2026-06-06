import React, { useState, useEffect } from 'react';
import { ZoomIn } from 'lucide-react';
import Modal from '../ui/Modal';

export const ImageGallery = ({ images = [], alt = '' }) => {
  const [activeImage, setActiveImage] = useState(images[0] || '');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    if (images.length > 0) {
      setActiveImage(images[0]);
    }
  }, [images]);

  if (images.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image Viewport with Hover Zoom */}
      <div 
        onClick={() => setIsLightboxOpen(true)}
        className="relative w-full h-[320px] sm:h-[450px] rounded-2xl overflow-hidden bg-ivory dark:bg-darkBg border border-beige/40 dark:border-beige/10 group cursor-zoom-in"
      >
        <img
          src={activeImage}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
        />
        
        {/* Floating Zoom Indicator */}
        <div className="absolute bottom-4 right-4 p-2 bg-white/75 backdrop-blur-md rounded-full shadow-sm text-brown dark:bg-darkSurface/70 dark:text-cream opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <ZoomIn className="w-4.5 h-4.5" />
        </div>
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => setActiveImage(img)}
              className={`w-20 h-20 rounded-xl overflow-hidden bg-ivory border-2 transition-all cursor-pointer flex-shrink-0 ${
                activeImage === img ? 'border-blush-deep dark:border-blush' : 'border-transparent'
              }`}
            >
              <img 
                src={img} 
                alt={`${alt} view ${index + 1}`} 
                className="w-full h-full object-cover" 
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      {/* Full-screen Lightbox Modal */}
      <Modal 
        isOpen={isLightboxOpen} 
        onClose={() => setIsLightboxOpen(false)} 
        title="Gallery Preview"
        maxWidth="max-w-4xl"
      >
        <div className="flex justify-center items-center max-h-[85vh] overflow-hidden rounded-2xl bg-black/5 dark:bg-black/20 p-2">
          <img
            src={activeImage}
            alt={alt}
            className="max-w-full max-h-[75vh] object-contain rounded-xl"
          />
        </div>
      </Modal>
    </div>
  );
};

export default ImageGallery;
