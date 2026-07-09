import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { CartItem } from '../types';

interface CartSidebarProps {
  cartItems: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onCheckout: (discountPercentage: number) => void;
}

export default function CartSidebar({
  cartItems,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout
}: CartSidebarProps) {
  const [promoCode, setPromoCode] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'CHIC10') {
      setDiscountPercentage(10);
      setPromoMessage({ text: 'Code CHIC10 appliqué ! Vous bénéficiez de -10%.', isError: false });
    } else if (promoCode.trim().toUpperCase() === 'LIVRAISON') {
      setPromoMessage({ text: 'Code validé ! Livraison offerte simulée.', isError: false });
    } else {
      setPromoMessage({ text: 'Code promo invalide. Essayez CHIC10 !', isError: true });
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discountAmount = (subtotal * discountPercentage) / 100;
  const deliveryFee = subtotal > 150 || subtotal === 0 ? 0 : 5.90;
  const total = subtotal - discountAmount + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      {/* Back drop click closes cart */}
      <div className="absolute inset-0" onClick={onClose} />

      <motion.div
        id="cart-sidebar"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'tween', duration: 0.3 }}
        className="relative w-full max-w-md bg-natural-bg h-full shadow-2xl border-l border-natural-border flex flex-col z-10"
      >
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-natural-border flex items-center justify-between bg-natural-muted">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-natural-accent" />
            <h2 className="text-lg font-serif font-medium italic text-natural-text">Votre Panier</h2>
            <span className="bg-natural-accent text-white text-xs px-2.5 py-0.5 rounded-full font-bold">
              {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
            </span>
          </div>
          <button
            id="btn-close-cart"
            onClick={onClose}
            className="p-1 text-natural-text/40 hover:text-natural-accent transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 bg-natural-muted rounded-full flex items-center justify-center text-natural-accent/60 mb-4">
                <ShoppingBag size={28} />
              </div>
              <h3 className="font-serif font-medium text-natural-text italic">Votre panier est vide</h3>
              <p className="text-xs text-natural-text/60 mt-1.5 max-w-[240px] font-light">
                Parcourez nos collections exclusives ou demandez conseil à notre Styliste IA pour trouver la tenue idéale.
              </p>
              <button
                id="btn-cart-continue-shopping"
                onClick={onClose}
                className="mt-6 text-xs bg-natural-accent hover:bg-natural-accent-hover text-white font-bold px-5 py-2.5 rounded-full transition-colors shadow-sm"
              >
                Continuer mes achats
              </button>
            </div>
          ) : (
            cartItems.map((item, index) => (
              <div
                key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}-${index}`}
                className="flex gap-4 p-3 bg-natural-card rounded-2xl border border-natural-border/60"
              >
                {/* Product Image */}
                <div className="w-16 h-20 bg-natural-muted rounded-xl overflow-hidden shrink-0 border border-natural-border/30">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between">
                      <h4 className="font-serif font-medium text-natural-text text-sm line-clamp-1 italic">{item.product.name}</h4>
                      <button
                        id={`btn-remove-cart-item-${index}`}
                        onClick={() => onRemoveItem(index)}
                        className="text-natural-text/40 hover:text-red-600 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex gap-2 text-[10px] text-natural-text/60 mt-0.5">
                      <span>Taille: <b className="text-natural-text">{item.selectedSize}</b></span>
                      <span>•</span>
                      <span>Couleur: <b className="text-natural-text">{item.selectedColor}</b></span>
                    </div>
                  </div>

                  {/* Quantity Controls & Price */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5 bg-natural-muted border border-natural-border rounded-xl px-2 py-1">
                      <button
                        id={`btn-cart-qty-dec-${index}`}
                        disabled={item.quantity <= 1}
                        onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                        className="text-natural-text/60 hover:text-natural-text disabled:opacity-30 text-xs font-bold w-4 h-4 flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-natural-text min-w-[12px] text-center">{item.quantity}</span>
                      <button
                        id={`btn-cart-qty-inc-${index}`}
                        onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                        className="text-natural-text/60 hover:text-natural-text text-xs font-bold w-4 h-4 flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs font-bold text-natural-text">
                      {(item.product.price * item.quantity).toFixed(0)} €
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Calculations */}
        {cartItems.length > 0 && (
          <div className="border-t border-natural-border p-4 md:p-6 bg-natural-muted space-y-4">
            {/* Promo Code section */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-natural-text/60 block uppercase tracking-wider">Code Promo</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={12} className="absolute left-2.5 top-2.5 text-natural-accent" />
                  <input
                    type="text"
                    placeholder="Ex: CHIC10"
                    value={promoCode}
                    onChange={e => setPromoCode(e.target.value)}
                    className="w-full bg-natural-card text-natural-text text-xs border border-natural-border rounded-xl pl-8 pr-2 py-2 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                  />
                </div>
                <button
                  id="btn-apply-promo"
                  onClick={applyPromo}
                  className="bg-natural-accent hover:bg-natural-accent-hover text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-2xs"
                >
                  Appliquer
                </button>
              </div>
              {promoMessage && (
                <p className={`text-[10px] font-medium ${promoMessage.isError ? 'text-red-600' : 'text-green-600'}`}>
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Price Calculations */}
            <div className="space-y-1.5 text-xs text-natural-text/80">
              <div className="flex justify-between">
                <span>Sous-total</span>
                <span className="text-natural-text font-semibold">{subtotal.toFixed(0)} €</span>
              </div>
              {discountPercentage > 0 && (
                <div className="flex justify-between text-green-600 font-bold">
                  <span>Remise ({discountPercentage}%)</span>
                  <span>-{discountAmount.toFixed(0)} €</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Livraison</span>
                <span className="text-natural-text font-semibold">
                  {deliveryFee === 0 ? 'Gratuite' : `${deliveryFee.toFixed(2)} €`}
                </span>
              </div>
              {deliveryFee > 0 && (
                <p className="text-[9px] text-[#A6A192] italic font-light">Offerte dès 150€ d'achat</p>
              )}
              <div className="flex justify-between text-base font-bold text-natural-text pt-2 border-t border-natural-border">
                <span>Total</span>
                <span>{total.toFixed(2)} €</span>
              </div>
            </div>

            {/* Checkout buttons */}
            <div className="grid grid-cols-1 gap-2 pt-2">
              <button
                id="btn-go-to-checkout"
                onClick={() => onCheckout(discountPercentage)}
                className="w-full bg-natural-accent hover:bg-natural-accent-hover text-white py-3 px-4 rounded-full font-bold flex items-center justify-center gap-2 shadow-xs hover:shadow-sm transition-all"
              >
                Passer la commande
                <ArrowRight size={16} />
              </button>
              <button
                id="btn-clear-cart"
                onClick={onClearCart}
                className="w-full text-natural-text/50 hover:text-red-600 text-xs font-semibold py-1.5 transition-colors"
              >
                Vider le panier
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
