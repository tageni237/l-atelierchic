import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, CreditCard, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { CartItem } from '../types';

interface CheckoutModalProps {
  cartItems: CartItem[];
  discountPercentage: number;
  onClose: () => void;
  onOrderCompleted: (orderData: {
    name: string;
    email: string;
    address: string;
    city: string;
    zipCode: string;
    total: number;
  }) => void;
}

export default function CheckoutModal({
  cartItems,
  discountPercentage,
  onClose,
  onOrderCompleted
}: CheckoutModalProps): React.JSX.Element {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  
  // Card mock state
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [step, setStep] = useState<'form' | 'loading' | 'success'>('form');
  const [generatedOrderId, setGeneratedOrderId] = useState('');

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discountAmount = (subtotal * discountPercentage) / 100;
  const deliveryFee = subtotal > 150 ? 0 : 5.90;
  const total = subtotal - discountAmount + deliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !address || !city || !zipCode) return;

    setStep('loading');
    
    // Simulate premium payment processing
    setTimeout(() => {
      const orderId = `ATC-${Math.floor(100000 + Math.random() * 900000)}`;
      setGeneratedOrderId(orderId);
      setStep('success');
      
      // Notify parent to store the order
      onOrderCompleted({
        name,
        email,
        address,
        city,
        zipCode,
        total
      });
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-natural-bg w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-natural-border flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-natural-border flex items-center justify-between bg-natural-muted">
          <h2 className="text-base font-serif font-medium italic text-natural-text flex items-center gap-2">
            <CreditCard size={18} className="text-natural-accent" />
            Finaliser votre achat
          </h2>
          {step !== 'loading' && (
            <button
              id="btn-close-checkout"
              onClick={onClose}
              className="p-1 text-natural-text/40 hover:text-natural-accent transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-natural-card">
          <AnimatePresence mode="wait">
            
            {/* Step 1: Form */}
            {step === 'form' && (
              <motion.form
                id="checkout-form"
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {/* Order Summary */}
                <div className="bg-natural-muted rounded-2xl p-4 border border-natural-border space-y-2">
                  <span className="text-[10px] font-bold text-natural-text/50 tracking-wider uppercase block">Résumé du panier</span>
                  <div className="max-h-[100px] overflow-y-auto space-y-2 pr-1">
                    {cartItems.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-natural-text/80">
                        <span>{item.product.name} ({item.selectedSize} / {item.selectedColor}) <b className="text-natural-text/40">x{item.quantity}</b></span>
                        <span className="font-semibold">{item.product.price * item.quantity} €</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-natural-border/60 pt-2 flex justify-between text-sm font-bold text-natural-text">
                    <span>Total à payer (Livraison incluse)</span>
                    <span className="text-natural-accent">{total.toFixed(2)} €</span>
                  </div>
                </div>

                {/* Delivery Information */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-natural-text flex items-center gap-1.5 border-b border-natural-border pb-2">
                    <Truck size={14} className="text-natural-accent" />
                    1. Informations de livraison
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Nom complet</label>
                      <input
                        type="text"
                        required
                        placeholder="Jean Dupont"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Adresse email</label>
                      <input
                        type="email"
                        required
                        placeholder="jean.dupont@email.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Adresse postale</label>
                    <input
                      type="text"
                      required
                      placeholder="12 Rues des Ateliers, Appt 4"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Ville</label>
                      <input
                        type="text"
                        required
                        placeholder="Paris"
                        value={city}
                        onChange={e => setCity(e.target.value)}
                        className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Code postal</label>
                      <input
                        type="text"
                        required
                        placeholder="75001"
                        value={zipCode}
                        onChange={e => setZipCode(e.target.value)}
                        className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Secure Payment */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-natural-text flex items-center gap-1.5 border-b border-natural-border pb-2">
                    <ShieldCheck size={14} className="text-natural-accent" />
                    2. Paiement sécurisé (Simulation)
                  </h3>
                  <div>
                    <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Numéro de carte</label>
                    <input
                      type="text"
                      required
                      placeholder="4970 8200 4820 1900"
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value)}
                      className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Date d'expiration</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/AA"
                        value={cardExpiry}
                        onChange={e => setCardExpiry(e.target.value)}
                        className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-natural-text/60 block mb-1">Code de sécurité (CVV)</label>
                      <input
                        type="password"
                        required
                        placeholder="•••"
                        maxLength={3}
                        value={cardCvv}
                        onChange={e => setCardCvv(e.target.value)}
                        className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-2.5 focus:ring-1 focus:ring-natural-accent focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  id="btn-confirm-payment"
                  type="submit"
                  className="w-full bg-natural-accent hover:bg-natural-accent-hover text-white py-3.5 rounded-full font-bold flex items-center justify-center gap-2 shadow-xs hover:shadow-sm transition-all text-xs"
                >
                  <ShieldCheck size={16} />
                  Valider mon paiement • {total.toFixed(2)} €
                </button>
              </motion.form>
            )}

            {/* Step 2: Loading animation */}
            {step === 'loading' && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-16 flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-natural-border border-t-natural-accent rounded-full animate-spin" />
                  <CreditCard size={24} className="text-natural-accent absolute inset-0 m-auto animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-natural-text text-sm">Authentification de la transaction...</h3>
                  <p className="text-xs text-natural-text/50 mt-1">Veuillez patienter, connexion sécurisée avec la banque en cours.</p>
                </div>
              </motion.div>
            )}

            {/* Step 3: Success Screen */}
            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center border border-green-100"
                >
                  <CheckCircle size={40} />
                </motion.div>
                
                <div>
                  <div className="flex items-center justify-center gap-1.5 text-natural-accent font-bold text-xs uppercase tracking-wider mb-2">
                    <Sparkles size={14} /> Commande confirmée
                  </div>
                  <h3 className="text-xl font-serif font-medium italic text-natural-text">Merci pour votre achat !</h3>
                  <p className="text-xs text-natural-text/60 mt-2 font-light">
                    Votre commande <span className="font-mono font-semibold text-natural-text bg-natural-muted px-1.5 py-0.5 rounded">{generatedOrderId}</span> a bien été enregistrée et est en cours de préparation dans nos ateliers.
                  </p>
                </div>

                <div className="bg-natural-muted rounded-2xl p-4 text-xs text-natural-text/80 space-y-1.5 w-full text-left border border-natural-border">
                  <div className="font-bold text-natural-text mb-1">Détails de livraison :</div>
                  <div>Destinataire : <b className="text-natural-text font-semibold">{name}</b></div>
                  <div>Adresse : <b className="text-natural-text font-semibold">{address}, {zipCode} {city}</b></div>
                  <div className="pt-2 mt-2 border-t border-natural-border flex justify-between font-bold text-natural-text">
                    <span>Montant réglé :</span>
                    <span>{total.toFixed(2)} €</span>
                  </div>
                </div>

                <button
                  id="btn-close-checkout-success"
                  onClick={onClose}
                  className="w-full bg-natural-accent hover:bg-natural-accent-hover text-white font-bold py-3 rounded-full text-xs transition-colors shadow-2xs"
                >
                  Fermer la fenêtre
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
