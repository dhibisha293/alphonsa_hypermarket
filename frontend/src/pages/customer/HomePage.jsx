import React, { Suspense, lazy } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import Hero from '../../components/Hero';

const ThreeDScrollScene = lazy(() => import('../../components/ThreeDScrollScene'));
import CategorySection from '../../components/CategorySection';
import PromoBanner from '../../components/PromoBanner';
import FeaturedCategories from '../../components/FeaturedCategories';
import BakerySection from '../../components/BakerySection';
import CustomizedGiftsSection from '../../components/CustomizedGiftsSection';
import FreeDeliveryBanner from '../../components/FreeDeliveryBanner';
import Scroll3DCard from '../../components/Scroll3DCard';
import SpecialOffers from '../../components/SpecialOffers';
import NewArrivals from '../../components/NewArrivals';
import BestSellers from '../../components/BestSellers';
import WhyChooseAlphonsa from '../../components/WhyChooseAlphonsa';
import StoreExperience from '../../components/StoreExperience';
import TestimonialSection from '../../components/TestimonialSection';

export default function HomePage() {
  const navigate = useNavigate();
  const {
    handleAddToCart,
    handleToggleWishlist,
    wishlist,
    setQuickViewProduct,
    triggerToast
  } = useOutletContext();

  return (
    <>
      <Hero
        onShopNow={() => navigate('/products')}
        onExploreCategories={() => { const el = document.getElementById('categories'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }}
      />

      <section className="market-ribbon" aria-label="Alphonsa store highlights">
        <div className="container-custom market-ribbon-inner">
          <span className="market-ribbon-kicker">A LOCAL STORE WITH A BIG HEART</span>
          <div className="market-ribbon-items">
            <div><strong>22+</strong><span>departments</span></div>
            <div><strong>3 KM</strong><span>free delivery</span></div>
            <div><strong>7 DAYS</strong><span>fresh bakery</span></div>
            <div><strong>1 STOP</strong><span>happy shopping</span></div>
          </div>
        </div>
      </section>

      <Scroll3DCard><CategorySection /></Scroll3DCard>
      <Scroll3DCard><PromoBanner /></Scroll3DCard>
      <Scroll3DCard><FeaturedCategories /></Scroll3DCard>

      <Scroll3DCard>
        <BakerySection
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          wishlist={wishlist}
          onQuickView={setQuickViewProduct}
        />
      </Scroll3DCard>

      <Scroll3DCard>
        <CustomizedGiftsSection
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          wishlist={wishlist}
          onQuickView={setQuickViewProduct}
        />
      </Scroll3DCard>

      <Scroll3DCard>
        <FreeDeliveryBanner />
      </Scroll3DCard>
      <Suspense fallback={null}>
        <ThreeDScrollScene />
      </Suspense>

      <Scroll3DCard><SpecialOffers onTriggerToast={triggerToast} /></Scroll3DCard>

      <Scroll3DCard>
        <NewArrivals
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          wishlist={wishlist}
          onQuickView={setQuickViewProduct}
        />
      </Scroll3DCard>

      <Scroll3DCard>
        <BestSellers
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          wishlist={wishlist}
          onQuickView={setQuickViewProduct}
        />
      </Scroll3DCard>

      <Scroll3DCard><WhyChooseAlphonsa /></Scroll3DCard>
      <StoreExperience />
      <TestimonialSection />
    </>
  );
}
