import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Store, Plus, Sparkles, Check, ArrowRight } from 'lucide-react';
import { Product } from '../types';

interface SellerSpaceProps {
  onProductAdded: (newProduct: Product) => void;
}

const PRESET_IMAGES = [
  { name: 'Veste en Jean', url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80' },
  { name: 'Robe d\'été Jaune', url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80' },
  { name: 'Lunettes Rétro', url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80' },
  { name: 'Chapeau en Paille', url: 'https://images.unsplash.com/photo-1533461502717-83546f485d24?auto=format&fit=crop&w=800&q=80' }
];

export default function SellerSpace({ onProductAdded }: SellerSpaceProps): React.JSX.Element {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<'Homme' | 'Femme' | 'Accessoires'>('Femme');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  
  // Lists
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['M']);
  const [selectedColors, setSelectedColors] = useState<string[]>(['Unique']);

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Lists configurations
  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', '37', '38', '39', '40', '41', '42', 'Taille Unique'];
  const availableColors = ['Blanc Pur', 'Noir Encre', 'Bleu Indigo', 'Rouge Carmin', 'Vert Sauge', 'Beige Sable', 'Jaune Soleil', 'Unique'];

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => 
      prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (color: string) => {
    setSelectedColors(prev => 
      prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !description || selectedSizes.length === 0 || selectedColors.length === 0) {
      setErrorMsg('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          category,
          image: imageUrl,
          sizes: selectedSizes,
          colors: selectedColors
        })
      });

      if (!response.ok) {
        throw new Error('Impossible de publier la création sur le serveur.');
      }

      const newProduct = await response.json();
      onProductAdded(newProduct);
      
      setSuccess(true);
      // Reset form
      setName('');
      setPrice('');
      setDescription('');
      setSelectedSizes(['M']);
      setSelectedColors(['Unique']);
    } catch (err: any) {
      setErrorMsg(err.message || 'Une erreur est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-natural-card rounded-2xl border border-natural-border shadow-xs p-6 md:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 border-b border-natural-border pb-5 mb-6">
        <div className="w-10 h-10 rounded-full bg-natural-muted text-natural-text flex items-center justify-center border border-natural-border">
          <Store size={18} />
        </div>
        <div>
          <h3 className="font-serif font-medium italic text-natural-text text-base">Espace Créateur & Vendeur</h3>
          <p className="text-xs text-natural-text/60 font-light">Ajoutez vos propres vêtements au catalogue. Ils seront immédiatement proposés en boutique et recommandés par l'IA !</p>
        </div>
      </div>

      {success ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-10 space-y-5"
        >
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center border border-green-100 mx-auto">
            <Check size={32} />
          </div>
          <div>
            <h4 className="font-serif font-medium italic text-natural-text text-lg">Votre création est en ligne !</h4>
            <p className="text-xs text-natural-text/60 mt-1.5 max-w-sm mx-auto font-light">
              Le produit a bien été intégré au catalogue de L'Atelier Chic. Il est disponible pour la vente et notre styliste IA "Élégance IA" a été immédiatement mise au courant pour le proposer aux futurs clients !
            </p>
          </div>
          <button
            id="btn-seller-new-creation"
            onClick={() => setSuccess(false)}
            className="bg-natural-accent hover:bg-natural-accent-hover text-white font-bold text-xs px-5 py-2.5 rounded-full transition-all"
          >
            Ajouter un autre article
          </button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {errorMsg && (
            <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs text-center border border-red-100">
              {errorMsg}
            </div>
          )}

          {/* Product Name & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-natural-text/60 uppercase tracking-wider block mb-1">Nom de l'article *</label>
              <input
                type="text"
                required
                placeholder="Ex: Blazer en Coton d'Été"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-3 focus:ring-1 focus:ring-natural-accent focus:bg-natural-bg/95 focus:outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-natural-text/60 uppercase tracking-wider block mb-1">Catégorie *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as any)}
                className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-3 focus:ring-1 focus:ring-natural-accent focus:bg-natural-bg/95 focus:outline-none transition-all"
              >
                <option value="Homme">Collection Homme</option>
                <option value="Femme">Collection Femme</option>
                <option value="Accessoires">Accessoires & Chaussures</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[10px] font-bold text-natural-text/60 uppercase tracking-wider block mb-1">Description détaillée *</label>
            <textarea
              required
              rows={3}
              placeholder="Décrivez la coupe, le tissu (coton, lin, laine), les finitions artisanales et les conseils pour le porter..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-3 focus:ring-1 focus:ring-natural-accent focus:bg-natural-bg/95 focus:outline-none transition-all resize-none"
            />
          </div>

          {/* Price & Image Presets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-natural-text/60 uppercase tracking-wider block mb-1">Prix de vente (€) *</label>
              <input
                type="number"
                required
                min={1}
                placeholder="Ex: 85"
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-3 focus:ring-1 focus:ring-natural-accent focus:bg-natural-bg/95 focus:outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-natural-text/60 uppercase tracking-wider block mb-1">Image de l'article *</label>
              <input
                type="text"
                required
                placeholder="URL de l'image"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                className="w-full bg-natural-bg text-natural-text text-xs border border-natural-border rounded-xl p-3 focus:ring-1 focus:ring-natural-accent focus:bg-natural-bg/95 focus:outline-none transition-all mb-2"
              />
              {/* Presets layout */}
              <div className="flex gap-1.5 overflow-x-auto pb-1.5">
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    id={`btn-preset-img-${idx}`}
                    type="button"
                    key={idx}
                    onClick={() => setImageUrl(preset.url)}
                    className={`text-[9px] px-2.5 py-1 rounded-full border shrink-0 transition-all ${
                      imageUrl === preset.url
                        ? 'bg-natural-accent text-white border-natural-accent'
                        : 'bg-natural-bg text-natural-text border-natural-border hover:border-natural-accent'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Size Multi Selector */}
          <div>
            <label className="text-[10px] font-bold text-natural-text/60 uppercase tracking-wider block mb-2">Tailles disponibles (Sélectionnez au moins une) *</label>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map(size => {
                const isSelected = selectedSizes.includes(size);
                return (
                  <button
                    id={`btn-seller-size-${size}`}
                    type="button"
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`w-10 h-10 rounded-lg text-xs font-semibold border flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-natural-accent text-white border-natural-accent shadow-2xs'
                        : 'bg-natural-muted text-natural-text/80 border-natural-border hover:border-natural-accent'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Multi Selector */}
          <div>
            <label className="text-[10px] font-bold text-natural-text/60 uppercase tracking-wider block mb-2">Coloris proposés (Sélectionnez au moins un) *</label>
            <div className="flex flex-wrap gap-2">
              {availableColors.map(color => {
                const isSelected = selectedColors.includes(color);
                return (
                  <button
                    id={`btn-seller-color-${color}`}
                    type="button"
                    key={color}
                    onClick={() => toggleColor(color)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      isSelected
                        ? 'bg-natural-accent text-white border-natural-accent shadow-2xs'
                        : 'bg-natural-muted text-natural-text/80 border-natural-border hover:border-natural-accent'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <button
            id="btn-seller-submit"
            type="submit"
            disabled={isLoading}
            className="w-full bg-natural-accent hover:bg-natural-accent-hover disabled:bg-natural-muted text-white py-3.5 rounded-full font-bold flex items-center justify-center gap-2 shadow-xs hover:shadow-sm transition-all text-xs"
          >
            <Plus size={16} />
            {isLoading ? 'Mise en ligne...' : 'Publier mon vêtement sur la boutique'}
          </button>
        </form>
      )}
    </div>
  );
}
