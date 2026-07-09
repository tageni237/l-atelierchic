import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, RefreshCw, MessageSquare, ArrowRight, User, Star } from 'lucide-react';
import { Message, Product } from '../types';

interface AIStylistProps {
  products: Product[];
  onViewProduct: (product: Product) => void;
}

const QUICK_SUGGESTIONS = [
  "Quel look élégant proposez-vous pour un mariage d'été ?",
  "Je cherche une tenue casual chic décontractée pour homme.",
  "Quels accessoires assortir avec un trench caramel ?",
  "Une tenue sobre et chic pour un entretien d'embauche."
];

export default function AIStylist({ products, onViewProduct }: AIStylistProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-init',
      sender: 'assistant',
      text: "Bonjour ! Je suis **Élégance IA**, votre styliste et conseiller de mode personnel. \n\nQue vous recherchiez une tenue pour un événement spécial (mariage, entretien, cocktail) ou simplement des conseils pour structurer votre garde-robe avec des basiques intemporels de notre Atelier, je suis là pour vous inspirer et vous guider. \n\nDites-moi : quelle est votre envie ou votre occasion aujourd'hui ?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: Message = {
      id: `m-${Date.now()}-user`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/stylist/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de l\'échange avec le styliste.');
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: `m-${Date.now()}-assistant`,
        sender: 'assistant',
        text: data.text,
        recommendedProductIds: data.recommendedProductIds || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Une erreur de communication est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickSuggestion = (suggestion: string) => {
    if (isLoading) return;
    handleSendMessage(suggestion);
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'm-init',
        sender: 'assistant',
        text: "Bonjour ! Je suis **Élégance IA**, votre styliste et conseiller de mode personnel. \n\nQue vous recherchiez une tenue pour un événement spécial (mariage, entretien, cocktail) ou simplement des conseils pour structurer votre garde-robe avec des basiques intemporels de notre Atelier, je suis là pour vous inspirer et vous guider. \n\nDites-moi : quelle est votre envie ou votre occasion aujourd'hui ?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setErrorMsg(null);
  };

  return (
    <div className="bg-natural-card rounded-2xl border border-natural-border shadow-xs h-[650px] flex flex-col overflow-hidden">
      {/* Top Banner / Header */}
      <div className="p-4 bg-natural-muted border-b border-natural-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-natural-accent/10 text-natural-accent flex items-center justify-center border border-natural-accent/20">
            <Sparkles size={18} className="animate-pulse" />
          </div>
          <div>
            <h3 className="font-serif font-medium italic text-natural-text text-sm flex items-center gap-1.5">
              Élégance IA
              <span className="text-[10px] bg-natural-accent/20 text-natural-accent px-2 py-0.5 rounded-full border border-natural-accent/35 font-bold">Styliste Personnel</span>
            </h3>
            <p className="text-[10px] text-natural-text/60 font-light">Conseiller en direct basé sur notre catalogue</p>
          </div>
        </div>

        <button
          id="btn-reset-chat"
          onClick={resetChat}
          className="p-2 text-natural-text/50 hover:text-natural-accent hover:bg-natural-muted rounded-lg transition-all"
          title="Réinitialiser la conversation"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-natural-bg/40">
        {messages.map((message) => {
          const isAssistant = message.sender === 'assistant';
          
          // Find actual products that matching the recommendations IDs
          const recommendedProducts = message.recommendedProductIds
            ? products.filter(p => message.recommendedProductIds?.includes(p.id))
            : [];

          return (
            <div
              key={message.id}
              className={`flex gap-3 max-w-4xl ${isAssistant ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              {/* Profile Avatar Bubble */}
              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                isAssistant ? 'bg-natural-accent text-white shadow-xs' : 'bg-natural-muted text-natural-text border border-natural-border/50'
              }`}>
                {isAssistant ? <Sparkles size={14} /> : <User size={14} />}
              </div>

              {/* Chat Bubble Body */}
              <div className="space-y-3 max-w-[85%] md:max-w-[75%]">
                <div className={`rounded-2xl p-4 text-xs leading-relaxed border shadow-2xs ${
                  isAssistant
                    ? 'bg-natural-card text-natural-text border-natural-border/60 rounded-tl-none'
                    : 'bg-natural-accent text-white border-natural-accent rounded-tr-none'
                }`}>
                  {/* Markdown text formatter (support simple list and bold patterns) */}
                  <div className="whitespace-pre-wrap select-text selection:bg-natural-muted">
                    {message.text.split('\n').map((paragraph, pIdx) => {
                      // Format bold markdown (**text**)
                      const formattedParts = paragraph.split('**').map((part, index) => {
                        return index % 2 === 1 ? <strong key={index} className="font-bold text-natural-accent">{part}</strong> : part;
                      });
                      
                      return (
                        <p key={pIdx} className={pIdx > 0 ? 'mt-2' : ''}>
                          {formattedParts}
                        </p>
                      );
                    })}
                  </div>

                  <span className={`block text-[9px] mt-2 text-right ${isAssistant ? 'text-natural-text/40' : 'text-white/60'}`}>
                    {message.timestamp}
                  </span>
                </div>

                {/* Inline Recommended Product Carousels */}
                {isAssistant && recommendedProducts.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-natural-text/50 block tracking-wider uppercase">
                      Pièces recommandées par Élégance IA :
                    </span>
                    <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-thin">
                      {recommendedProducts.map(product => (
                        <div
                          id={`recommended-card-${product.id}`}
                          key={product.id}
                          onClick={() => onViewProduct(product)}
                          className="flex bg-natural-card border border-natural-border rounded-xl p-2.5 shadow-2xs hover:shadow-xs hover:border-natural-accent cursor-pointer transition-all w-[240px] shrink-0 gap-3"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-16 object-cover rounded-lg bg-natural-muted border border-natural-border/35"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 flex flex-col justify-between py-0.5">
                            <div>
                              <h4 className="font-serif font-medium text-natural-text text-xs truncate italic">{product.name}</h4>
                              <p className="text-[10px] text-natural-text/50 font-light">{product.category}</p>
                              <div className="flex items-center gap-0.5 text-natural-accent mt-1">
                                <Star size={10} fill="currentColor" />
                                <span className="text-[10px] font-bold text-natural-text">{product.rating}</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-natural-accent">{product.price} €</span>
                              <span className="text-[10px] text-natural-text/60 hover:text-natural-accent flex items-center gap-0.5 font-semibold">
                                Voir <ArrowRight size={10} />
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex gap-3 max-w-xl mr-auto">
            <div className="w-8 h-8 rounded-full bg-natural-accent text-white flex items-center justify-center text-xs shadow-xs animate-bounce">
              <Sparkles size={14} />
            </div>
            <div className="bg-natural-card border border-natural-border rounded-2xl rounded-tl-none p-4 shadow-2xs max-w-sm">
              <div className="flex items-center gap-2 text-xs text-natural-text/60">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-natural-accent/55 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-natural-accent/55 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-natural-accent/55 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="font-light">Élégance IA étudie votre style...</span>
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs max-w-md mx-auto text-center border border-red-100">
            {errorMsg}
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Quick query list (only shows when there are very few user messages or before starting) */}
      {messages.length < 3 && (
        <div className="p-3 bg-natural-muted border-t border-natural-border overflow-x-auto flex gap-2 scrollbar-none px-4">
          {QUICK_SUGGESTIONS.map((suggestion, idx) => (
            <button
              id={`quick-suggest-${idx}`}
              key={idx}
              disabled={isLoading}
              onClick={() => handleQuickSuggestion(suggestion)}
              className="px-3.5 py-1.5 bg-natural-card hover:bg-natural-accent/10 hover:border-natural-accent text-natural-text text-[11px] rounded-full border border-natural-border cursor-pointer whitespace-nowrap transition-all duration-200 shrink-0 font-medium disabled:opacity-40"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Message input */}
      <div className="p-4 bg-natural-card border-t border-natural-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            disabled={isLoading}
            placeholder="Conseillez-moi sur un look, associez des couleurs..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-natural-bg text-xs border border-natural-border rounded-xl pl-4 pr-2 py-3 focus:ring-1 focus:ring-natural-accent focus:bg-natural-bg/95 focus:outline-none transition-all disabled:opacity-50 text-natural-text"
          />
          <button
            id="btn-chat-send"
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="bg-natural-accent hover:bg-natural-accent-hover disabled:bg-natural-muted text-white p-3 rounded-xl transition-all shadow-sm shrink-0 flex items-center justify-center"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
