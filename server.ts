import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_PRODUCTS } from './src/productsData';
import { Product } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());

// In-memory data store for the lifetime of the server
let products: Product[] = [...INITIAL_PRODUCTS];

// API routes first
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Endpoint to add a product (Merchant Space)
app.post('/api/products', (req, res) => {
  try {
    const { name, description, price, category, image, sizes, colors } = req.body;
    
    if (!name || !description || !price || !category || !image || !sizes || !colors) {
      return res.status(400).json({ error: 'Tous les champs sont requis.' });
    }

    const newProduct: Product = {
      id: String(products.length + 1),
      name,
      description,
      price: Number(price),
      category,
      image,
      sizes,
      colors,
      rating: 5.0,
      reviews: []
    };

    products.push(newProduct);
    res.status(211).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création du produit.' });
  }
});

// Endpoint to add a product review
app.post('/api/products/:id/reviews', (req, res) => {
  try {
    const { id } = req.params;
    const { author, rating, comment } = req.body;

    if (!author || !rating || !comment) {
      return res.status(400).json({ error: 'Tous les champs de l\'avis sont requis.' });
    }

    const product = products.find(p => p.id === id);
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }

    const newReview = {
      id: `r-${Date.now()}`,
      author,
      rating: Number(rating),
      comment,
      date: new Date().toISOString().split('T')[0]
    };

    product.reviews.push(newReview);
    
    // Recalculate average rating
    const totalRating = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    product.rating = Number((totalRating / product.reviews.length).toFixed(1));

    res.status(201).json(newReview);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'ajout de l\'avis.' });
  }
});

// Endpoint for the AI Stylist (Conseiller Mode IA)
app.post('/api/stylist/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Un tableau de messages est requis.' });
  }

  // Lazy check of the API key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === '') {
    return res.status(500).json({
      error: 'La clé API Gemini n\'est pas configurée dans les Secrets. Veuillez configurer GEMINI_API_KEY dans le panneau Settings > Secrets de Google AI Studio.'
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // Provide the actual catalog as context so the model can ground recommendations in it
    const catalogContext = products.map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      category: p.category,
      description: p.description,
      colors: p.colors,
      sizes: p.sizes
    }));

    const systemInstruction = `Vous êtes "Élégance IA", le styliste personnel et conseiller de mode expert de la boutique haut de gamme "L'Atelier Chic".
Votre mission est d'inspirer les clients, de leur donner des conseils de mode raffinés, chaleureux, professionnels et adaptés au style français (minimalisme élégant, vêtements intemporels, qualité plutôt que quantité).
Vous vous exprimez TOUJOURS en français d'un ton poli, soigné et bienveillant.

Voici le catalogue de vêtements disponibles en boutique pour conseiller les clients :
${JSON.stringify(catalogContext, null, 2)}

Pour chaque interaction, analysez le message du client. Proposez-lui des conseils de style avisés (mariage des couleurs, types de coupes, conseils selon l'occasion : entretien d'embauche, sortie chic, mariage, vie quotidienne).
Si des produits spécifiques du catalogue ci-dessus correspondent à sa demande ou complètent son look, vous devez impérativement lister leurs identifiants exacts dans le tableau "recommendedProductIds". S'il n'y a pas de recommandation pertinente, renvoyez un tableau vide.

Vous devez obligatoirement répondre sous format JSON structuré avec le schéma suivant :
{
  "text": "Vos conseils et explications rédigés en français avec style (formatez avec du markdown pour structurer : listes, gras). Évitez de citer directement les codes d'identification (comme [id: 1]) dans le texte brut, parlez simplement des pièces avec leur nom.",
  "recommendedProductIds": ["id1", "id2"] // liste des identifiants des produits recommandés
}`;

    // Map conversation history
    // Only take the last 6 messages to keep it responsive and avoid token overhead
    const lastMessages = messages.slice(-6).map(m => {
      const roleStr = m.sender === 'user' ? 'user' : 'model';
      return {
        role: roleStr,
        parts: [{ text: m.text }]
      };
    });

    // We add the instructions and catalog as a user/system interaction
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: `Système: ${systemInstruction}\n\nClient: ${messages[messages.length - 1].text}` }]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: 'Le conseil rédigé en français'
            },
            recommendedProductIds: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: 'La liste des IDs de produits du catalogue recommandés'
            }
          },
          required: ['text', 'recommendedProductIds']
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Pas de réponse générée par le modèle.');
    }

    const parsedResponse = JSON.parse(resultText.trim());
    res.json(parsedResponse);

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({
      error: 'Une erreur est survenue lors de la communication avec l\'assistant IA : ' + (error.message || error)
    });
  }
});

// Serve frontend with Vite in development, static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
