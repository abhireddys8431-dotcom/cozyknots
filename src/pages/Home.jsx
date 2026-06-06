import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import Hero from '../components/home/Hero';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Testimonials from '../components/home/Testimonials';
import Newsletter from '../components/home/Newsletter';
import FloatingWhatsApp from '../components/ui/FloatingWhatsApp';
import ProductCard from '../components/product/ProductCard';
import QuickView from '../components/product/QuickView';
import { seedProducts } from '../data/seedProducts';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Home = () => {
  const { t } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const openQuickView = (product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };

  const closeQuickView = () => {
    setSelectedProduct(null);
    setIsQuickViewOpen(false);
  };

  const bestSellers = seedProducts
    .filter(p => p.badge === 'Bestseller' || p.rating >= 4.8)
    .slice(0, 4);

  const newArrivals = seedProducts
    .filter(p => p.badge === 'New' || p.id === '4' || p.id === '12')
    .slice(0, 4);

  const instagramImages = [
    { url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400", alt: "Sunflower Tote closeup" },
    { url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=400", alt: "Crafting table yarn" },
    { url: "https://images.unsplash.com/photo-1580372648132-7c4586ecaf8c?auto=format&fit=crop&q=80&w=400", alt: "Baby blanket stitching" },
    { url: "https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&q=80&w=400", alt: "Headband laying in snow" },
    { url: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&q=80&w=400", alt: "Clover coasters under mug" },
    { url: "https://images.unsplash.com/photo-1527030280862-64139fbe04ca?auto=format&fit=crop&q=80&w=400", alt: "Daisy garland hanging" }
  ];

  return (
    <>
      <Helmet>
        <title>CozyKnots — Handmade Crochet Shop | Premium Knitwear & Toys</title>
        <meta name="description" content="Shop cozy, warm, and premium handmade crochet products. Discover bags, baby blankets, accessories, amigurumi toys, and custom designs at CozyKnots." />
        <link rel="canonical" href="https://cozyknots.netlify.app" />
        <meta property="og:title" content="CozyKnots — Handmade Crochet Shop" />
        <meta property="og:description" content="Premium, custom-made crochet items hand-knitted with organic and high-quality natural yarn." />
        <meta property="og:image" content="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600" />
      </Helmet>

      <div className="flex flex-col w-full bg-cream dark:bg-darkBg transition-colors duration-300">
        {/* Hero Section */}
        <Hero />

        {/* Featured Products Carousel */}
        <FeaturedProducts onQuickView={openQuickView} />

        {/* Best Sellers Grid */}
        <section className="w-full bg-cream dark:bg-darkBg py-16 border-t border-beige/40 dark:border-beige/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
                Most Popular
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory mt-1">
                Our Best Sellers
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {bestSellers.map(product => (
                <ProductCard key={product.id} product={product} onQuickView={openQuickView} />
              ))}
            </div>
          </div>
        </section>

        {/* New Arrivals Section */}
        <section className="w-full bg-cream dark:bg-darkBg py-16 border-t border-beige/40 dark:border-beige/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
              <div>
                <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
                  Just Dropped
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory mt-1">
                  New Arrivals
                </h2>
              </div>
              <Link to="/shop" className="group flex items-center gap-1.5 text-sm font-sans font-semibold text-blush-deep dark:text-blush hover:underline">
                View Shop <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {newArrivals.map(product => (
                <ProductCard key={product.id} product={product} onQuickView={openQuickView} />
              ))}
            </div>
          </div>
        </section>

        {/* About Snippet */}
        <section className="w-full bg-cream dark:bg-darkBg py-20 border-t border-beige/40 dark:border-beige/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            
            {/* Image (Left) */}
            <div className="col-span-1 md:col-span-5 relative">
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-sage/20 rounded-full blur-2xl pointer-events-none" />
              <div className="border border-beige dark:border-beige/25 p-3 rounded-[32px] bg-white dark:bg-darkSurface shadow-warm overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=600"
                  alt="Artisan Abigail knitting a crochet piece"
                  className="w-full h-[360px] object-cover rounded-[24px]"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Paragraph (Right) */}
            <div className="col-span-1 md:col-span-7 flex flex-col gap-6 items-start">
              <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
                Our Story & Craft
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory">
                Meet the Artisan
              </h2>
              <p className="font-sans text-base text-brown-soft dark:text-darkText leading-relaxed">
                Hello! I'm Abigail, the designer and maker behind CozyKnots. My journey with crochet began in my grandmother's sunlit kitchen, where she taught me to turn a single thread of cotton yarn into something tangible, warm, and lasting. 
              </p>
              <p className="font-sans text-base text-brown-soft dark:text-darkText leading-relaxed">
                Today, I bring that same dedication and heritage to every stitch. From soft nursery blankets to durable market totes, each piece is looped by hand in small, mindful batches. I believe in slow fashion, natural fibers, and the unique spirit that only a handmade object carries.
              </p>
              
              {/* Signature */}
              <div className="mt-4">
                <span className="font-signature text-3xl text-brown dark:text-ivory">
                  Abigail Miller
                </span>
                <p className="text-xs font-sans text-brown-soft dark:text-darkText/60 mt-1 uppercase tracking-wider">
                  Founder & Crochet Artist
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Instagram Grid */}
        <section className="w-full bg-cream dark:bg-darkBg py-16 border-t border-beige/40 dark:border-beige/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="mb-12 flex flex-col items-center gap-1.5">
              <svg className="w-6 h-6 fill-current text-blush-deep dark:text-blush" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
              <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
                Social Vibe
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown dark:text-ivory">
                Follow Us on Instagram
              </h2>
              <a href="https://instagram.com/cozyknots" target="_blank" rel="noopener noreferrer" className="text-xs font-sans font-semibold text-brown hover:text-blush-deep dark:text-darkText dark:hover:text-blush transition-colors mt-1">
                @cozyknots
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {instagramImages.map((img, i) => (
                <div 
                  key={i} 
                  className="group relative aspect-square rounded-2xl overflow-hidden bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/15 shadow-sm"
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-brown/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-center justify-center">
                    <svg className="w-6 h-6 fill-current text-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <Testimonials />

        {/* Newsletter */}
        <Newsletter />

        {/* Floating WhatsApp */}
        <FloatingWhatsApp />

        {/* QuickView Modal */}
        <QuickView
          isOpen={isQuickViewOpen}
          onClose={closeQuickView}
          product={selectedProduct}
        />

      </div>
    </>
  );
};

export default Home;
