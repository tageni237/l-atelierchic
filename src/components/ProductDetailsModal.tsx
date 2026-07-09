import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, ShoppingBag, Plus, Sparkles, Send } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailsModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onAddReview: (productId: string, author: string, rating: number, comment: string) => void;
}

export default function ProductDetailsModal({
  product,
  onClose,
  onAddToCart,
  onAddReview
}: ProductDetailsModalProps): React.JSX.Element {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Unique');
  const [quantity, setQuantity] = useState(1);
  
  // Review form state
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author || !comment) return;
    
    setIsSubmitting(true);
    // Simulate slight loading
    setTimeout(() => {
      onAddReview(product.id, author, rating, comment);
      setAuthor('');
      setComment('');
      setRating(5);
      setIsSubmitting(false);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <motion.div
        id="product-details-modal"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-natural-bg w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl border border-natural-border flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh]"
      >
        {/* Left Side: Product Image */}
        <div className="relative md:w-1/2 bg-natural-muted min-h-[300px] md:min-h-0">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center max-h-[400px] md:max-h-none"
            referrerPolicy="no-referrer"
          />
          {/* Close button on mobile */}
          <button
            id="btn-close-details-mobile"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-natural-card/85 text-natural-text hover:bg-natural-card rounded-full shadow-md md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Right Side: Product Details & Scrollable content */}
        <div className="md:w-1/2 p-6 md:p-8 flex flex-col overflow-y-auto bg-natural-card">
          {/* Close button on desktop */}
          <div className="hidden md:flex justify-end mb-2">
            <button
              id="btn-close-details-desktop"
              onClick={onClose}
              className="p-1 text-natural-text/50 hover:text-natural-accent transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div>
            <span className="text-xs font-bold text-natural-accent tracking-[0.2em] uppercase">
              {product.category}
            </span>
            <h2 className="text-2xl font-serif font-medium text-natural-text italic mt-1">{product.name}</h2>
            
            {/* Rating summary */}
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center text-natural-accent">
                <Star size={16} fill="currentColor" />
              </div>
              <span className="text-sm font-bold text-natural-text">{product.rating}</span>
              <span className="text-xs text-natural-text/50">({product.reviews.length} avis clients)</span>
            </div>

            <div className="text-xl font-bold text-natural-text mt-4">{product.price} €</div>
            <p className="text-natural-text/80 text-sm mt-4 leading-relaxed font-light">{product.description}</p>
          </div>

          {/* Size & Color Selections */}
          <div className="mt-6 space-y-4 border-t border-natural-border pt-4">
            {/* Color selection */}
            <div>
              <span className="text-xs font-semibold text-natural-text/80 block mb-2">Couleur : {selectedColor}</span>
              <div className="flex items-center gap-2">
                {product.colors.map(color => (
                  <button
                    id={`btn-color-select-${color}`}
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      selectedColor === color
                        ? 'bg-natural-accent text-white border-natural-accent'
                        : 'bg-natural-muted text-natural-text border-natural-border hover:border-natural-accent'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Size selection */}
            <div>
              <span className="text-xs font-semibold text-natural-text/80 block mb-2">Taille : {selectedSize}</span>
              <div className="flex items-center gap-2">
                {product.sizes.map(size => (
                  <button
                    id={`btn-size-select-${size}`}
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-semibold border transition-all ${
                      selectedSize === size
                        ? 'bg-natural-accent text-white border-natural-accent'
                        : 'bg-natural-card text-natural-text border-natural-border hover:border-natural-accent'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <span className="text-xs font-semibold text-natural-text/80 block mb-2">Quantité</span>
              <div className="flex items-center gap-2">
                <button
                  id="btn-qty-dec"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  className="w-8 h-8 rounded-lg bg-natural-muted hover:bg-natural-border text-natural-text flex items-center justify-center font-bold disabled:opacity-40 transition-colors"
                >
                  -
                </button>
                <span className="w-10 text-center font-bold text-sm text-natural-text">{quantity}</span>
                <button
                  id="btn-qty-inc"
                  onClick={() => setQuantity(prev => prev + 1)}
                  className="w-8 h-8 rounded-lg bg-natural-muted hover:bg-natural-border text-natural-text flex items-center justify-center font-bold transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Add to Cart button */}
          <div className="mt-8">
            <button
              id="btn-add-to-cart-modal"
              onClick={() => {
                onAddToCart(product, selectedSize, selectedColor, quantity);
                onClose();
              }}
              className="w-full bg-natural-accent hover:bg-natural-accent-hover text-white py-3 px-6 rounded-full font-medium flex items-center justify-center gap-2 shadow-xs hover:shadow-sm transition-all"
            >
              <ShoppingBag size={18} />
              Ajouter au panier • {(product.price * quantity).toFixed(0)} €
            </button>
          </div>

          {/* Customer Reviews Section */}
          <div className="mt-8 border-t border-natural-border pt-6">
            <h3 className="text-sm font-serif font-medium italic text-natural-text mb-4">Avis de nos clients</h3>
            
            {/* Review List */}
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-2 mb-6">
              {product.reviews.length === 0 ? (
                <p className="text-xs text-natural-text/50 italic">Aucun avis pour l'instant. Soyez le premier à partager votre expérience !</p>
              ) : (
                product.reviews.map(review => (
                  <div key={review.id} className="bg-natural-muted rounded-xl p-4 text-xs border border-natural-border/50">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-natural-text">{review.author}</span>
                      <span className="text-natural-text/40 text-[10px]">{review.date}</span>
                    </div>
                    <div className="flex items-center text-natural-accent my-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={10} fill={i < review.rating ? 'currentColor' : 'none'} className={i < review.rating ? 'text-natural-accent' : 'text-natural-text/20'} />
                      ))}
                    </div>
                    <p className="text-natural-text/80 leading-relaxed mt-1 font-light">{review.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Write Review Form */}
            <div className="bg-natural-muted rounded-2xl p-4 border border-natural-border">
              <h4 className="text-xs font-bold text-natural-text flex items-center gap-1.5 mb-3 uppercase tracking-wider">
                <Sparkles size={12} className="text-natural-accent" /> Ajouter votre avis
              </h4>
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Votre Prénom</label>
                    <input
                      type="text"
                      required
                      value={author}
                      onChange={e => setAuthor(e.target.value)}
                      placeholder="Ex: Clara"
                      className="w-full bg-natural-card text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Note (1-5)</label>
                    <select
                      value={rating}
                      onChange={e => setRating(Number(e.target.value))}
                      className="w-full bg-natural-card text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                    >
                      <option value="5">5 Étoiles (Excellent)</option>
                      <option value="4">4 Étoiles (Très bien)</option>
                      <option value="3">3 Étoiles (Moyen)</option>
                      <option value="2">2 Étoiles (Décevant)</option>
                      <option value="1">1 Étoile (Médiocre)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Votre commentaire</label>
                  <textarea
                    required
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="Qu'avez-vous pensé de la coupe, de la matière, du style ?"
                    rows={2}
                    className="w-full bg-natural-card text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none resize-none"
                  />
                </div>
                <button
                  id="btn-submit-review"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-natural-accent hover:bg-natural-accent-hover text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Send size={12} />
                  {isSubmitting ? 'Publication...' : 'Publier mon avis'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
