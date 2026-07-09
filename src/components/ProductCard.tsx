import React from 'react';
import { motion } from 'motion/react';
import { Star, ShoppingBag, Eye } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onViewDetails: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
}

export default function ProductCard({ product, onViewDetails, onAddToCart }: ProductCardProps): React.JSX.Element {
  const defaultSize = product.sizes[0] || 'M';
  const defaultColor = product.colors[0] || 'Unique';

  return (
    <motion.div
      id={`product-card-${product.id}`}
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="bg-natural-card rounded-2xl overflow-hidden shadow-xs border border-natural-border hover:shadow-sm transition-shadow duration-300 flex flex-col h-full group"
    >
      {/* Product Image Container */}
      <div className="relative aspect-[3/4] bg-natural-muted overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        {/* Category Tag */}
        <span className="absolute top-3 left-3 bg-natural-bg/90 backdrop-blur-xs text-natural-text text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider shadow-2xs border border-natural-border/30">
          {product.category}
        </span>

        {/* Floating Quick Action Buttons */}
        <div className="absolute inset-0 bg-[#5A5A40]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button
            id={`btn-quick-view-${product.id}`}
            onClick={() => onViewDetails(product)}
            className="p-3 bg-natural-card hover:bg-natural-muted text-natural-text rounded-full shadow-md hover:scale-110 transition-transform duration-200"
            title="Détails"
          >
            <Eye size={18} />
          </button>
          <button
            id={`btn-quick-add-${product.id}`}
            onClick={() => onAddToCart(product, defaultSize, defaultColor)}
            className="p-3 bg-natural-accent hover:bg-natural-accent-hover text-white rounded-full shadow-md hover:scale-110 transition-transform duration-200"
            title="Ajouter au panier"
          >
            <ShoppingBag size={18} />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <div className="flex items-center text-natural-accent">
              <Star size={12} fill="currentColor" />
            </div>
            <span className="text-xs font-bold text-natural-text">{product.rating}</span>
            <span className="text-[10px] text-natural-text/50">({product.reviews.length} avis)</span>
          </div>

          <h3 className="font-serif text-sm font-medium text-natural-text group-hover:text-natural-accent transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-xs text-natural-text/60 mt-1 line-clamp-2 min-h-[2rem] font-light">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-natural-border/55">
          <span className="text-sm font-bold text-natural-text">{product.price} €</span>
          <button
            id={`btn-card-details-${product.id}`}
            onClick={() => onViewDetails(product)}
            className="text-xs font-bold text-natural-accent hover:text-natural-accent-hover transition-colors"
          >
            Voir la fiche
          </button>
        </div>
      </div>
    </motion.div>
  );
}
