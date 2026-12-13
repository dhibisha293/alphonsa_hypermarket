import React, { useState, useEffect, Suspense } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MobileNavigation from '../components/MobileNavigation';
const CartDrawer = React.lazy(() => import('../components/CartDrawer'));
const WishlistDrawer = React.lazy(() => import('../components/WishlistDrawer'));
const ProductQuickView = React.lazy(() => import('../components/ProductQuickView'));
const LocationModal = React.lazy(() => import('../components/LocationModal'));
const AboutContactModal = React.lazy(() => import('../components/AboutContactModal'));
const AuthModal = React.lazy(() => import('../components/AuthModal'));
import { Toaster, toast } from 'sonner';
import { LOCATIONS } from '../data/mockData';
import * as api from '../services/api';

export default function CustomerLayout() {
  const navigate = useNavigate();

  // ─── Auth state ────────────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('alphonsa_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }); // { user_id, email, full_name }

  // ─── Categories (for Navbar dropdown) ───────────────────────────────────
  const [navCategories, setNavCategories] = useState([]);

  // ─── Cart & Wishlist ───────────────────────────────────────────────────────
  const [cartItems, setCartItems]   = useState([]);
  const [wishlist,  setWishlist]    = useState([]);

  // ─── UI state ─────────────────────────────────────────────────────────────
  const [searchQuery,         setSearchQuery]         = useState('');
  const [selectedLocation,    setSelectedLocation]    = useState(LOCATIONS[0]);
  const [isCartOpen,          setIsCartOpen]          = useState(false);
  const [isWishlistOpen,      setIsWishlistOpen]      = useState(false);
  const [isLocationOpen,      setIsLocationOpen]      = useState(false);
  const [isAuthOpen,          setIsAuthOpen]          = useState(false);

  useEffect(() => {
    if (window.location.pathname === '/login' && !currentUser) {
      setIsAuthOpen(true);
    }
  }, [currentUser]);
  const [isAboutContactOpen,  setIsAboutContactOpen]  = useState(false);
  const [aboutContactMode,    setAboutContactMode]    = useState('about');
  const [quickViewProduct,    setQuickViewProduct]    = useState(null);

  const triggerToast = (msg) => toast.success(msg);

  const loadCartFromBackend = async () => {
    try {
      const res = await api.getCart();
      if (res.success) {
        const items = (res.data || []).map(item => ({
          ...item,
          id: item.product_id, // keep id = product_id for compatibility
        }));
        setCartItems(items);
      }
    } catch (err) {
      console.error('Failed to load cart:', err);
    }
  };

  const loadWishlistFromBackend = async () => {
    try {
      const res = await api.getWishlist();
      if (res.success) {
        const items = (res.data || []).map(item => ({
          ...item,
          id: item.product_id,
        }));
        setWishlist(items);
      }
    } catch (err) {
      console.error('Failed to load wishlist:', err);
    }
  };

  // ─── Load categories on mount ─────────────────────────────────────────────
  useEffect(() => {
    api.getCategories().then(res => { if (res.success) setNavCategories(res.data || []); }).catch((err) => { console.error('Failed to load categories:', err); });
  }, []);

  // When user logs in/out, refresh cart and wishlist from backend
  useEffect(() => {
    let active = true;
    if (currentUser && localStorage.getItem('alphonsa_token')) {
      Promise.all([api.getCart(), api.getWishlist()])
        .then(([cartRes, wishRes]) => {
          if (!active) return;
          if (cartRes.success) {
            setCartItems((cartRes.data || []).map(item => ({ ...item, id: item.product_id })));
          }
          if (wishRes.success) {
            setWishlist((wishRes.data || []).map(item => ({ ...item, id: item.product_id })));
          }
        })
        .catch((err) => {
          console.error('Failed to sync cart/wishlist:', err);
        });
    }
    return () => { active = false; };
  }, [currentUser]);

  // ─── Auth handlers ────────────────────────────────────────────────────────
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('alphonsa_user', JSON.stringify(user));
    triggerToast(`Welcome back, ${user.full_name || user.email}!`);
  };

  const handleOrderPlaced = async () => {
    await loadCartFromBackend();
    if (currentUser && localStorage.getItem('alphonsa_token')) {
      try {
        const res = await api.getMe();
        if (res.success && res.data) {
          setCurrentUser(res.data);
          localStorage.setItem('alphonsa_user', JSON.stringify(res.data));
        }
      } catch (err) {
        console.error('Failed to refresh user profile:', err);
      }
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setCurrentUser(null);
    setCartItems([]);
    setWishlist([]);
    localStorage.removeItem('alphonsa_user');
    triggerToast('Logged out successfully');
  };

  // ─── Cart handlers ────────────────────────────────────────────────────────
  const handleAddToCart = async (product) => {
    const qtyToAdd = product.quantity || 1;

    if (currentUser && localStorage.getItem('alphonsa_token')) {
      try {
        await api.addToCart(product.id, qtyToAdd);
        await loadCartFromBackend();
      } catch (err) {
        console.error('Failed to add to cart:', err);
        triggerToast('Failed to add to cart');
        return;
      }
    } else {
      setCartItems(prev => {
        const existing = prev.find(item => item.id === product.id);
        if (existing) {
          return prev.map(item =>
            item.id === product.id ? { ...item, quantity: item.quantity + qtyToAdd } : item
          );
        }
        return [...prev, { ...product, quantity: qtyToAdd }];
      });
    }
    triggerToast(`Added '${product.name}' to Cart!`);
  };

  const handleUpdateQuantity = async (productId, newQty) => {
    if (newQty <= 0) { handleRemoveFromCart(productId); return; }

    if (currentUser && localStorage.getItem('alphonsa_token')) {
      const item = cartItems.find(i => i.id === productId || i.product_id === productId);
      if (item) {
        try {
          await api.updateCartItem(item.id, newQty);
          await loadCartFromBackend();
        } catch (err) {
        console.error('Failed to refresh user profile:', err);
      }
      }
    } else {
      setCartItems(prev =>
        prev.map(item => item.id === productId ? { ...item, quantity: newQty } : item)
      );
    }
  };

  const handleRemoveFromCart = async (productId) => {
    if (currentUser && localStorage.getItem('alphonsa_token')) {
      const item = cartItems.find(i => i.id === productId || i.product_id === productId);
      if (item) {
        try {
          await api.removeCartItem(item.id);
          await loadCartFromBackend();
        } catch (err) {
        console.error('Failed to refresh user profile:', err);
      }
      }
    } else {
      setCartItems(prev => prev.filter(item => item.id !== productId));
    }
  };

  const handleClearCart = async () => {
    if (currentUser && localStorage.getItem('alphonsa_token')) {
      try { await api.clearCart(); } catch (err) { console.error('Failed to clear cart:', err); }
    }
    setCartItems([]);
  };

  // ─── Wishlist handlers ────────────────────────────────────────────────────
  const handleToggleWishlist = async (product) => {
    const exists = wishlist.some(item => item.id === product.id || item.product_id === product.id);

    if (currentUser && localStorage.getItem('alphonsa_token')) {
      try {
        if (exists) {
          await api.removeFromWishlist(product.id);
          triggerToast(`Removed '${product.name}' from Wishlist`);
        } else {
          await api.addToWishlist(product.id);
          triggerToast(`Saved '${product.name}' to Wishlist!`);
        }
        await loadWishlistFromBackend();
      } catch (err) {
        console.error('Failed to update wishlist:', err);
        triggerToast('Failed to update wishlist');
      }
    } else {
      setWishlist(prev => {
        if (exists) {
          triggerToast(`Removed '${product.name}' from Wishlist`);
          return prev.filter(item => item.id !== product.id);
        }
        triggerToast(`Saved '${product.name}' to Wishlist!`);
        return [...prev, product];
      });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Context value to be provided to all child routes
  const outletContext = {
    currentUser,
    cartItems,
    wishlist,
    handleAddToCart,
    handleUpdateQuantity,
    handleRemoveFromCart,
    handleClearCart,
    handleToggleWishlist,
    setQuickViewProduct,
    triggerToast,
    setIsCartOpen,
    setIsAuthOpen
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between font-sans selection:bg-primary selection:text-slate-900">
      
      {/* Sticky Navbar */}
      <Navbar
        cartItems={cartItems}
        wishlist={wishlist}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenLocation={() => setIsLocationOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAbout={() => { setAboutContactMode('about'); setIsAboutContactOpen(true); }}
        onOpenContact={() => { setAboutContactMode('contact'); setIsAboutContactOpen(true); }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        currentUser={currentUser}
        onLogout={handleLogout}
        categories={navCategories}
      />

      <main className="flex-1">
        {/* Child routes render here */}
        <Outlet context={outletContext} />
      </main>

      <Footer
        onOpenAbout={() => { setAboutContactMode('about'); setIsAboutContactOpen(true); }}
        onOpenContact={() => { setAboutContactMode('contact'); setIsAboutContactOpen(true); }}
      />

      <MobileNavigation
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
      />

      {/* Drawers & Modals */}
      <Suspense fallback={null}>
        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveFromCart}
            onClearCart={handleClearCart}
            currentUser={currentUser}
            onOrderPlaced={handleOrderPlaced}
            triggerToast={triggerToast}
          />
        )}

        {isWishlistOpen && (
          <WishlistDrawer
            isOpen={isWishlistOpen}
            onClose={() => setIsWishlistOpen(false)}
            wishlist={wishlist}
            onRemoveWishlist={(id) => handleToggleWishlist({ id, name: '' })}
            onAddToCart={handleAddToCart}
          />
        )}

        {quickViewProduct && (
          <ProductQuickView
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            isWishlisted={wishlist.some(item => item.id === quickViewProduct.id)}
          />
        )}

        {isLocationOpen && (
          <LocationModal
            isOpen={isLocationOpen}
            onClose={() => setIsLocationOpen(false)}
            selectedLocation={selectedLocation}
            onSelectLocation={(loc) => { setSelectedLocation(loc); triggerToast(`Selected ${loc.name}`); }}
          />
        )}

        {isAboutContactOpen && (
          <AboutContactModal
            isOpen={isAboutContactOpen}
            onClose={() => setIsAboutContactOpen(false)}
            mode={aboutContactMode}
          />
        )}

        {isAuthOpen && (
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            onTriggerToast={triggerToast}
            onLoginSuccess={handleLoginSuccess}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        )}
      </Suspense>

      <Toaster position="top-center" richColors />
      <a
        href="https://wa.me/918001234567?text=Hi%20Alphonsa%20Hypermarket%2C%20I%20need%20help%20with%20an%20order."
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp Support"
        className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs shadow-lg flex items-center gap-2 transition-transform hover:scale-105"
      >
        <span>WhatsApp Support</span>
      </a>
    </div>
  );
}
