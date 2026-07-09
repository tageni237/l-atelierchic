import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Sparkles,
  Store,
  Compass,
  ClipboardList,
  Search,
  Heart,
  Star,
  ArrowRight,
  Info,
  Calendar,
  MapPin,
  Check
} from 'lucide-react';

// Subcomponents
import ProductCard from './components/ProductCard';
import ProductDetailsModal from './components/ProductDetailsModal';
import CartSidebar from './components/CartSidebar';
import CheckoutModal from './components/CheckoutModal';
import AIStylist from './components/AIStylist';
import SellerSpace from './components/SellerSpace';

// Types & Data
import { Product, CartItem, Order, Review } from './types';

const boutiqueHero = "/src/assets/images/boutique_hero_1783595147848.jpg";

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'catalog' | 'stylist' | 'seller' | 'orders'>('catalog');
  
  // Products state (initially loaded from API, fallbacks to state)
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  
  // Filtering & Search
  const [selectedCategory, setSelectedCategory] = useState<'Tous' | 'Homme' | 'Femme' | 'Accessoires'>('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Interactive Overlays
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutDiscount, setCheckoutDiscount] = useState(0);

  // Cart & Orders (persisted in localStorage!)
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Page loading
  const [loading, setLoading] = useState(true);

  // 1. Fetch products from custom Express API
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (err) {
        console.error('Erreur lors de la récupération du catalogue:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // 2. Load Cart & Orders & Wishlist from localStorage on boot
  useEffect(() => {
    const savedCart = localStorage.getItem('chic_cart');
    if (savedCart) setCartItems(JSON.parse(savedCart));

    const savedOrders = localStorage.getItem('chic_orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));

    const savedWish = localStorage.getItem('chic_wishlist');
    if (savedWish) setWishlist(JSON.parse(savedWish));
  }, []);

  // Save changes to local storage
  const saveCartToLocalStorage = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem('chic_cart', JSON.stringify(items));
  };

  const saveWishlistToLocalStorage = (list: string[]) => {
    setWishlist(list);
    localStorage.setItem('chic_wishlist', JSON.stringify(list));
  };

  // 3. Dynamic filter and search processing
  useEffect(() => {
    let result = [...products];

    if (selectedCategory !== 'Tous') {
      result = result.filter(p => p.category === selectedCategory);
    }

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    }

    setFilteredProducts(result);
  }, [products, selectedCategory, searchQuery]);

  // Cart Management Actions
  const handleAddToCart = (product: Product, size: string, color: string, quantity = 1) => {
    const existingIndex = cartItems.findIndex(
      item => item.product.id === product.id &&
              item.selectedSize === size &&
              item.selectedColor === color
    );

    let updatedCart = [...cartItems];
    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += quantity;
    } else {
      updatedCart.push({
        product,
        selectedSize: size,
        selectedColor: color,
        quantity
      });
    }

    saveCartToLocalStorage(updatedCart);
    setIsCartOpen(true); // Open sidebar automatically for beautiful feedback
  };

  const handleUpdateCartQuantity = (index: number, quantity: number) => {
    let updatedCart = [...cartItems];
    if (quantity <= 0) {
      updatedCart.splice(index, 1);
    } else {
      updatedCart[index].quantity = quantity;
    }
    saveCartToLocalStorage(updatedCart);
  };

  const handleRemoveCartItem = (index: number) => {
    let updatedCart = [...cartItems];
    updatedCart.splice(index, 1);
    saveCartToLocalStorage(updatedCart);
  };

  const handleClearCart = () => {
    saveCartToLocalStorage([]);
  };

  const handleToggleWishlist = (productId: string) => {
    let updatedWish = [...wishlist];
    if (updatedWish.includes(productId)) {
      updatedWish = updatedWish.filter(id => id !== productId);
    } else {
      updatedWish.push(productId);
    }
    saveWishlistToLocalStorage(updatedWish);
  };

  // Order Complete Actions
  const handleOrderCompleted = (customerData: {
    name: string;
    email: string;
    address: string;
    city: string;
    zipCode: string;
    total: number;
  }) => {
    const newOrder: Order = {
      id: `ATC-${Math.floor(100000 + Math.random() * 900000)}`,
      items: [...cartItems],
      total: customerData.total,
      date: new Date().toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      status: 'En attente',
      customerInfo: customerData
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem('chic_orders', JSON.stringify(updatedOrders));
    
    // Clear the cart
    saveCartToLocalStorage([]);
    setIsCheckoutOpen(false);
    setActiveTab('orders'); // Auto jump to history
  };

  // Add Product Review Action
  const handleAddReview = async (productId: string, author: string, rating: number, comment: string) => {
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, rating, comment })
      });

      if (res.ok) {
        // Refetch products to get updated average rating and comments list
        const updateRes = await fetch('/api/products');
        if (updateRes.ok) {
          const data = await updateRes.json();
          setProducts(data);
          
          // Also update the currently open details modal
          const updatedProduct = data.find((p: Product) => p.id === productId);
          if (updatedProduct) setSelectedProduct(updatedProduct);
        }
      }
    } catch (err) {
      console.error('Erreur lors de l\'envoi de l\'avis:', err);
    }
  };

  // Triggered when SellerSpace adds a custom item
  const handleCustomProductAdded = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
  };

  const cartItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text font-sans flex flex-col selection:bg-natural-accent/20 selection:text-natural-accent">
      
      {/* Dynamic Announcement Ticker */}
      <div className="bg-natural-accent text-white text-[10px] uppercase tracking-widest text-center py-2 font-medium flex items-center justify-center gap-1.5 px-4 shadow-xs">
        <Sparkles size={11} className="text-natural-bg animate-pulse" />
        Livraison offerte dès 150€ d'achat • Code promo -10% : <b className="text-white underline decoration-[#F2EDE4]/60 font-bold">CHIC10</b>
      </div>

      {/* Primary Header Navigation */}
      <header className="sticky top-0 z-40 bg-natural-bg/90 backdrop-blur-md border-b border-natural-border px-4 md:px-8 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Brand Identity */}
          <div className="flex flex-col cursor-pointer" onClick={() => setActiveTab('catalog')}>
            <h1 className="text-xl md:text-2xl font-serif tracking-tight text-natural-text font-medium select-none italic">
              L'Atelier Chic
            </h1>
            <span className="text-[9px] uppercase tracking-[0.2em] text-natural-accent font-bold select-none -mt-0.5">
              Boutique & Styliste IA
            </span>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              id="nav-catalog"
              onClick={() => setActiveTab('catalog')}
              className={`text-xs uppercase tracking-wider font-semibold py-1 border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'border-natural-accent text-natural-text font-bold'
                  : 'border-transparent text-natural-text/60 hover:text-natural-text'
              }`}
            >
              <Compass size={14} />
              Collections
            </button>
            <button
              id="nav-stylist"
              onClick={() => setActiveTab('stylist')}
              className={`text-xs uppercase tracking-wider font-semibold py-1 border-b-2 transition-all flex items-center gap-1.5 relative ${
                activeTab === 'stylist'
                  ? 'border-natural-accent text-natural-text font-bold'
                  : 'border-transparent text-natural-text/60 hover:text-natural-text'
              }`}
            >
              <Sparkles size={14} className="text-natural-accent animate-pulse" />
              Styliste IA
              <span className="absolute -top-1.5 -right-2 w-1.5 h-1.5 bg-natural-accent rounded-full animate-ping" />
            </button>
            <button
              id="nav-seller"
              onClick={() => setActiveTab('seller')}
              className={`text-xs uppercase tracking-wider font-semibold py-1 border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'seller'
                  ? 'border-natural-accent text-natural-text font-bold'
                  : 'border-transparent text-natural-text/60 hover:text-natural-text'
              }`}
            >
              <Store size={14} />
              Espace Vendeur
            </button>
            <button
              id="nav-orders"
              onClick={() => setActiveTab('orders')}
              className={`text-xs uppercase tracking-wider font-semibold py-1 border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'border-natural-accent text-natural-text font-bold'
                  : 'border-transparent text-natural-text/60 hover:text-natural-text'
              }`}
            >
              <ClipboardList size={14} />
              Mes Commandes
              {orders.length > 0 && (
                <span className="bg-natural-accent text-white font-mono text-[9px] px-1.5 py-0.2 rounded-full font-bold">
                  {orders.length}
                </span>
              )}
            </button>
          </nav>

          {/* Quick Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Shopping Cart Button */}
            <button
              id="btn-open-cart"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 bg-natural-card hover:bg-natural-muted border border-natural-border rounded-full transition-all text-natural-text flex items-center justify-center gap-1.5 group"
            >
              <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-natural-accent text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        <div className="md:hidden flex items-center justify-around mt-4 pt-3 border-t border-natural-border gap-1.5">
          <button
            id="mobile-nav-catalog"
            onClick={() => setActiveTab('catalog')}
            className={`text-[10px] uppercase tracking-wider font-bold flex flex-col items-center gap-1 ${
              activeTab === 'catalog' ? 'text-natural-accent' : 'text-natural-text/40'
            }`}
          >
            <Compass size={16} />
            Collections
          </button>
          <button
            id="mobile-nav-stylist"
            onClick={() => setActiveTab('stylist')}
            className={`text-[10px] uppercase tracking-wider font-bold flex flex-col items-center gap-1 relative ${
              activeTab === 'stylist' ? 'text-natural-accent' : 'text-natural-text/40'
            }`}
          >
            <Sparkles size={16} />
            Styliste IA
            <span className="absolute top-0 right-1 w-1.5 h-1.5 bg-natural-accent rounded-full animate-pulse" />
          </button>
          <button
            id="mobile-nav-seller"
            onClick={() => setActiveTab('seller')}
            className={`text-[10px] uppercase tracking-wider font-bold flex flex-col items-center gap-1 ${
              activeTab === 'seller' ? 'text-natural-accent' : 'text-natural-text/40'
            }`}
          >
            <Store size={16} />
            Vendeur
          </button>
          <button
            id="mobile-nav-orders"
            onClick={() => setActiveTab('orders')}
            className={`text-[10px] uppercase tracking-wider font-bold flex flex-col items-center gap-1 ${
              activeTab === 'orders' ? 'text-natural-accent' : 'text-natural-text/40'
            }`}
          >
            <ClipboardList size={16} />
            Commandes
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-6 md:py-10">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: CATALOGUE */}
          {activeTab === 'catalog' && (
            <motion.div
              key="catalog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-10"
            >
              {/* Premium Hero Section */}
              <div className="relative rounded-3xl overflow-hidden bg-natural-accent aspect-[16/9] max-h-[380px] flex items-center p-6 md:p-12 shadow-md">
                <div className="absolute inset-0 bg-gradient-to-r from-[#5A5A40]/85 via-[#5A5A40]/45 to-transparent z-10" />
                <img
                  src={boutiqueHero}
                  alt="L'Atelier Chic Hero"
                  className="absolute inset-0 w-full h-full object-cover object-center scale-102 hover:scale-105 transition-transform duration-10000 opacity-90"
                  referrerPolicy="no-referrer"
                />
                
                {/* Hero Message overlay */}
                <div className="relative z-20 max-w-md text-white space-y-4">
                  <span className="text-[#F9F7F2] text-[10px] uppercase font-bold tracking-[0.3em] flex items-center gap-1.5">
                    <Sparkles size={12} /> Collection Artisanale d'Été
                  </span>
                  <h2 className="text-2xl md:text-4xl font-serif leading-tight font-medium italic">
                    L'art du vêtement intemporel.
                  </h2>
                  <p className="text-[#F2EDE4] text-xs md:text-sm leading-relaxed max-w-sm font-light">
                    Découvrez des vêtements façonnés avec soin dans des tissus nobles et durables. Conçus pour sublimer votre quotidien avec élégance et simplicité.
                  </p>
                  <div className="flex gap-3 pt-2">
                    <button
                      id="btn-hero-talk-stylist"
                      onClick={() => setActiveTab('stylist')}
                      className="bg-natural-bg hover:bg-[#E5E2D9] text-natural-accent font-semibold px-5 py-2.5 rounded-full text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Sparkles size={14} className="text-natural-accent" />
                      Demander conseil à l'IA
                    </button>
                  </div>
                </div>
              </div>

              {/* Filtering, Category chips & Search bar */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-natural-border pb-5">
                
                {/* Category selectors */}
                <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                  {(['Tous', 'Homme', 'Femme', 'Accessoires'] as const).map(cat => {
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        id={`category-tab-${cat}`}
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                          isSelected
                            ? 'bg-natural-accent text-white border-natural-accent shadow-xs'
                            : 'bg-natural-card text-natural-text border-natural-border hover:border-natural-accent'
                        }`}
                      >
                        {cat === 'Tous' ? 'Tous nos vêtements' : `Collection ${cat}`}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input bar */}
                <div className="relative w-full md:max-w-xs">
                  <Search size={14} className="absolute left-3 top-3 text-natural-accent/60" />
                  <input
                    type="text"
                    placeholder="Rechercher une veste, une robe..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-natural-card text-natural-text text-xs border border-natural-border rounded-xl pl-9 pr-4 py-2.5 focus:ring-1 focus:ring-natural-accent focus:border-natural-accent focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Dynamic Products Grid */}
              {loading ? (
                <div className="py-24 flex flex-col items-center justify-center space-y-3">
                  <div className="w-10 h-10 border-4 border-natural-border border-t-natural-accent rounded-full animate-spin" />
                  <p className="text-xs text-natural-accent font-medium">Chargement des créations de l'Atelier...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-20 text-center bg-natural-card border border-natural-border rounded-2xl p-8 max-w-md mx-auto shadow-xs">
                  <Info size={24} className="text-natural-accent/60 mx-auto mb-3" />
                  <h4 className="font-bold text-natural-text text-sm">Aucun vêtement ne correspond</h4>
                  <p className="text-xs text-natural-text/60 mt-1">
                    Nous n'avons pas trouvé de vêtements correspondant à votre recherche. Essayez d'autres mots-clés ou modifiez vos filtres de catégorie.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredProducts.map(product => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onViewDetails={(p) => setSelectedProduct(p)}
                      onAddToCart={(p, sz, cl) => handleAddToCart(p, sz, cl)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 2: AI STYLIST CHAT */}
          {activeTab === 'stylist' && (
            <motion.div
              key="stylist"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="max-w-3xl mx-auto space-y-2 text-center md:text-left mb-4">
                <h2 className="text-xl font-serif font-medium text-natural-text italic">Conseiller en Style Personnel</h2>
                <p className="text-xs text-natural-text/60 leading-relaxed">
                  Notre styliste virtuelle <b>Élégance IA</b> analyse vos envies pour vous proposer des associations de couleurs, des conseils vestimentaires et des suggestions exclusives de pièces directement issues de notre Atelier de créateurs.
                </p>
              </div>
              <AIStylist
                products={products}
                onViewProduct={(p) => setSelectedProduct(p)}
              />
            </motion.div>
          )}

          {/* TAB 3: SELLER/MERCHANT SPACE */}
          {activeTab === 'seller' && (
            <motion.div
              key="seller"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <SellerSpace
                onProductAdded={handleCustomProductAdded}
              />
            </motion.div>
          )}

          {/* TAB 4: ORDERS HISTORY */}
          {activeTab === 'orders' && (
            <motion.div
              key="orders"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              <div className="border-b border-natural-border pb-4">
                <h2 className="text-xl font-serif font-medium text-natural-text italic">Vos Commandes Simulées</h2>
                <p className="text-xs text-natural-text/60 mt-1">Suivez l'état de préparation et d'expédition de vos créations de l'Atelier.</p>
              </div>

              {orders.length === 0 ? (
                <div className="bg-natural-card border border-natural-border rounded-2xl p-8 text-center shadow-xs py-16">
                  <ClipboardList size={32} className="text-[#A6A192] mx-auto mb-3" />
                  <h4 className="font-bold text-natural-text text-sm">Aucune commande pour l'instant</h4>
                  <p className="text-xs text-natural-text/60 mt-1.5 max-w-sm mx-auto">
                    Vous n'avez pas encore passé de commande simulée. Ajoutez des vêtements de créateur à votre panier et procédez au paiement fictif sécurisé pour voir votre historique !
                  </p>
                  <button
                    id="btn-orders-go-shopping"
                    onClick={() => setActiveTab('catalog')}
                    className="mt-6 bg-natural-accent hover:bg-natural-accent-hover text-white font-medium text-xs px-5 py-2.5 rounded-full transition-colors shadow-sm"
                  >
                    Parcourir les collections
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-natural-card border border-natural-border rounded-2xl overflow-hidden shadow-xs">
                      {/* Order Info top Header */}
                      <div className="p-4 bg-natural-muted border-b border-natural-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-4 text-natural-text/80">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-[#A6A192] block tracking-wider">Identifiant</span>
                            <span className="font-mono font-semibold text-natural-text">{order.id}</span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-[#A6A192] block tracking-wider">Date</span>
                            <span className="font-semibold text-natural-text">{order.date}</span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-[#A6A192] block tracking-wider">Montant</span>
                            <span className="font-bold text-natural-text">{order.total.toFixed(2)} €</span>
                          </div>
                        </div>

                        {/* Status badge */}
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-natural-accent animate-pulse" />
                          <span className="bg-natural-muted text-natural-accent text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-natural-border uppercase tracking-wider">
                            {order.status === 'En attente' ? 'Préparation en cours' : order.status}
                          </span>
                        </div>
                      </div>

                      {/* Items nested list */}
                      <div className="p-4 md:p-6 divide-y divide-natural-border">
                        {order.items.map((item, itemIdx) => (
                          <div key={itemIdx} className="flex gap-4 py-3 first:pt-0 last:pb-0">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-12 h-16 object-cover rounded bg-natural-muted border border-natural-border shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 flex flex-col justify-between text-xs">
                              <div>
                                <h4 className="font-semibold text-natural-text">{item.product.name}</h4>
                                <div className="flex gap-2 text-[10px] text-natural-text/60 mt-0.5">
                                  <span>Taille: <b>{item.selectedSize}</b></span>
                                  <span>•</span>
                                  <span>Couleur: <b>{item.selectedColor}</b></span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-[11px] mt-1">
                                <span className="text-natural-text/60">Quantité: <b className="text-natural-text">{item.quantity}</b></span>
                                <span className="font-bold text-natural-text">{(item.product.price * item.quantity).toFixed(0)} €</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Shipping information details */}
                      <div className="p-4 bg-natural-muted/50 border-t border-natural-border text-[11px] text-natural-text/80 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <span className="font-semibold text-natural-text block">Adresse de livraison :</span>
                          <span className="mt-0.5 block">{order.customerInfo.name}</span>
                          <span className="block">{order.customerInfo.address}</span>
                          <span className="block">{order.customerInfo.zipCode} {order.customerInfo.city}</span>
                        </div>
                        <div className="sm:text-right">
                          <span className="font-semibold text-natural-text block">Mode de livraison :</span>
                          <span className="mt-0.5 block">Colissimo Standard Suivi</span>
                          <span className="text-natural-text/40 block">Livraison estimée sous 3 jours ouvrés</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Elegant minimalist French footer */}
      <footer className="border-t border-natural-border bg-[#F2EDE4]/30 py-12 px-4 mt-16 md:px-8 text-natural-text/60 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <h4 className="font-serif text-sm text-natural-text font-semibold tracking-wide italic">L'Atelier Chic</h4>
            <p className="leading-relaxed max-w-xs text-natural-text/60 font-light">
              Maison de couture et d'artisanat français engagée pour une mode éco-responsable, intemporelle et durable.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase tracking-widest text-natural-text font-bold">Services de l'Atelier</h4>
            <ul className="space-y-1.5 font-medium text-natural-text/70">
              <li><button onClick={() => setActiveTab('catalog')} className="hover:text-natural-accent transition-colors">Nos Collections</button></li>
              <li><button onClick={() => setActiveTab('stylist')} className="hover:text-natural-accent transition-colors">Notre Styliste Personnel IA</button></li>
              <li><button onClick={() => setActiveTab('seller')} className="hover:text-natural-accent transition-colors">Espace Créateurs & Artisans</button></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase tracking-widest text-natural-text font-bold">Concept de Simulation</h4>
            <p className="leading-relaxed text-natural-text/50 font-light">
              Cette boutique d'e-commerce haut de gamme est une simulation complète avec paniers persistants, checkout bancaire factice, ajout d'articles vendeur en temps réel et conseiller styliste alimenté par l'IA Gemini.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-natural-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[10px] text-natural-text/40">
          <span>© 2026 L'Atelier Chic. Confectionné avec soin à Paris, France.</span>
          <div className="flex gap-4 font-medium">
            <span className="hover:text-natural-text cursor-pointer">Mentions Légales</span>
            <span>•</span>
            <span className="hover:text-natural-text cursor-pointer">CGV</span>
            <span>•</span>
            <span className="hover:text-natural-text cursor-pointer">Confidentialité</span>
          </div>
        </div>
      </footer>

      {/* DYNAMIC MODALS OVERLAYS */}
      <AnimatePresence>
        
        {/* Modal 1: Product Details Modal */}
        {selectedProduct && (
          <ProductDetailsModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
            onAddReview={handleAddReview}
          />
        )}

        {/* Sidebar 2: Shopping Cart Drawer */}
        {isCartOpen && (
          <CartSidebar
            cartItems={cartItems}
            onClose={() => setIsCartOpen(false)}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onCheckout={(disc) => {
              setIsCartOpen(false);
              setCheckoutDiscount(disc);
              setIsCheckoutOpen(true);
            }}
          />
        )}

        {/* Modal 3: Secure Checkout Simulation */}
        {isCheckoutOpen && (
          <CheckoutModal
            cartItems={cartItems}
            discountPercentage={checkoutDiscount}
            onClose={() => setIsCheckoutOpen(false)}
            onOrderCompleted={handleOrderCompleted}
          />
        )}

      </AnimatePresence>

    </div>
  );
}
