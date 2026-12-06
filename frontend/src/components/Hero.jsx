import React, { useEffect, useState } from 'react';
import { ShoppingBag, ArrowRight, MapPin, Truck, Gift, CheckCircle2, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

const heroSlides = [
  {
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80&fm=webp',
    tile: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=500&q=85',
    label: 'FRESH MARKET PICKS',
    title: 'Fresh choices for every kind of day.',
    tileLabel: 'Farm fresh'
  },
  {
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85',
    tile: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=500&q=85',
    label: 'BAKED FRESH TODAY',
    title: 'Little moments taste better here.',
    tileLabel: 'Sweet treats'
  },
  {
    image: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1000&q=85',
    tile: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=500&q=85',
    label: 'GIFTS WITH HEART',
    title: 'Make every celebration special.',
    tileLabel: 'Made for you'
  }
];

export default function Hero({ onShopNow, onExploreCategories }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = heroSlides[activeSlide];

  useEffect(() => {
    const timer = window.setInterval(() => setActiveSlide(current => (current + 1) % heroSlides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const changeSlide = (direction) => {
    setActiveSlide(current => (current + direction + heroSlides.length) % heroSlides.length);
  };

  return (
    <section className="hero-stage text-white border-b border-emerald-900/60" style={{ background: '#022c22' }}>
      <div className="container-custom py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column Content */}
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              
              {/* Promotional Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 bg-emerald-900/80 text-emerald-100 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-700/60">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>KATTATHURAI</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-emerald-900/80 text-emerald-100 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-700/60">
                  <Truck className="w-3.5 h-3.5 text-amber-400" />
                  <span>FREE DELIVERY UP TO 3 KM</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-emerald-900/80 text-emerald-100 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-700/60">
                  <Gift className="w-3.5 h-3.5 text-amber-400" />
                  <span>CUSTOMIZED GIFTS</span>
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight leading-[1.08] text-white font-heading">
                Everything Your Family Needs.{' '}
                <span className="text-amber-400 block sm:inline">
                  All Under One Roof.
                </span>
              </h1>

              {/* Subheading */}
              <p className="text-emerald-100/90 text-sm sm:text-base lg:text-lg max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
                From everyday groceries and fresh produce to bakery treats, fashion, beauty, toys and gifts — discover more at Alphonsa Hypermarket, Kattathurai.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <button 
                  onClick={onShopNow}
                  className="w-full sm:w-auto text-sm py-3.5 px-8 font-extrabold flex items-center justify-center gap-2.5 shadow-lg bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-full transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button 
                  onClick={onExploreCategories}
                  className="w-full sm:w-auto text-sm py-3.5 px-7 font-bold flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-full transition-colors cursor-pointer"
                >
                  <span>Explore Categories</span>
                </button>
              </div>

              {/* Bullet Features */}
              <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-3 text-left max-w-lg mx-auto lg:mx-0">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-slate-800">100% Organic Fresh</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-slate-800">Daily Low Prices</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-slate-800">Express 3KM Delivery</span>
                </div>
              </div>

            </div>

            {/* Right Column: Fresh-market collage */}
            <div className="lg:col-span-5 relative flex justify-center hero-collage-wrap">
              <div className="hero-collage w-full max-w-md">
                <div className="hero-collage-main group">
                  <img
                        key={slide.image}
                        src={slide.image}
                        alt={slide.title}
                        loading="eager"
                        fetchPriority="high"
                  />
                      <div className="hero-collage-wash"></div>
                  <div className="hero-collage-copy">
                        <span>{slide.label}</span>
                        <strong>{slide.title}</strong>
                  </div>
                </div>
                <div className="hero-tile hero-tile-fruit">
                      <img key={slide.tile} src={slide.tile} alt={slide.tileLabel} />
                      <span>{slide.tileLabel}</span>
                </div>
                    <div className="hero-carousel-controls">
                      <button onClick={() => changeSlide(-1)} aria-label="Previous highlight"><ChevronLeft className="w-4 h-4" /></button>
                      <div className="hero-carousel-dots">
                        {heroSlides.map((item, index) => <button key={item.label} onClick={() => setActiveSlide(index)} className={index === activeSlide ? 'active' : ''} aria-label={`Show ${item.label.toLowerCase()}`} />)}
                      </div>
                      <button onClick={() => changeSlide(1)} aria-label="Next highlight"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                <div className="hero-float-note">
                  <Sparkles className="w-4 h-4" />
                  <div><strong>22 departments</strong><small>one happy stop</small></div>
                </div>
              </div>
            </div>

          </div>
        </div>
    </section>
  );
}
