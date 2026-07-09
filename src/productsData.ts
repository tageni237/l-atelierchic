import { Product } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'La Veste Atelier',
    description: 'Une superbe veste de travail cintrée, confectionnée en coton biologique lourd d\'un bleu indigo profond. Dotée de trois poches plaquées emblématiques et de boutons en corne naturelle. Idéale pour la mi-saison.',
    price: 120,
    category: 'Homme',
    image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Bleu Indigo', 'Noir Carbone', 'Vert Olive'],
    rating: 4.8,
    reviews: [
      { id: 'r1', author: 'Pierre D.', rating: 5, comment: 'Coupe parfaite et tissu de très haute qualité. Une pièce intemporelle !', date: '2026-06-15' },
      { id: 'r2', author: 'Thomas L.', rating: 4, comment: 'Très bien coupée, juste un peu rigide au début mais s\'assouplit vite.', date: '2026-06-20' }
    ],
    featured: true
  },
  {
    id: '2',
    name: 'Le Pull Marin',
    description: 'Le tricot breton classique réinterprété. Réalisé en pure laine mérinos douce et chaude, ce pull présente les rayures blanches et bleu marine traditionnelles ainsi qu\'une patte de boutonnage à l\'épaule gauche.',
    price: 95,
    category: 'Homme',
    image: 'https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=800&q=80',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Écru/Marine', 'Marine/Écru'],
    rating: 4.9,
    reviews: [
      { id: 'r3', author: 'Sophie G.', rating: 5, comment: 'Offert à mon mari, il l\'adore. Chaud, doux et ne gratte absolument pas !', date: '2026-05-10' }
    ],
    featured: true
  },
  {
    id: '3',
    name: 'La Robe Solène',
    description: 'Une robe midi fluide et légère en lin beige sable lavé. Dotée d\'un décolleté en V délicat, de manches courtes amples et d\'une ceinture amovible pour structurer la silhouette. Idéale pour les journées d\'été ensoleillées.',
    price: 140,
    category: 'Femme',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Sable Beige', 'Terracotta', 'Blanc d\'Épice'],
    rating: 4.7,
    reviews: [
      { id: 'r4', author: 'Marie-Laure K.', rating: 5, comment: 'Le tissu en lin est d\'une douceur rare. Tombé impeccable, très élégant.', date: '2026-07-02' },
      { id: 'r5', author: 'Camille R.', rating: 4, comment: 'Très jolie robe, agréable à porter. Un peu transparente en beige mais très gérable.', date: '2026-07-05' }
    ],
    featured: true
  },
  {
    id: '4',
    name: 'Le Trench Héritage',
    description: 'L\'iconique imperméable double boutonnage couleur caramel miel. Confectionné dans une gabardine de coton robuste résistante à la pluie, avec une doublure motif tartan élégante. Coupe ajustée classique.',
    price: 195,
    category: 'Femme',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Caramel Miel', 'Noir Obsidienne', 'Beige Classique'],
    rating: 4.6,
    reviews: [
      { id: 'r6', author: 'Helena V.', rating: 4, comment: 'Superbe trench ! Coupe cintrée très chic. Protège parfaitement du vent et de la pluie.', date: '2026-04-28' }
    ]
  },
  {
    id: '5',
    name: 'Le Pantalon Chino',
    description: 'Un pantalon chino ajusté coupe droite en twill de coton extensible. Teinture artisanale couleur terre battue pour une patine unique. Un basique polyvalent alliant confort et élégance décontractée.',
    price: 85,
    category: 'Homme',
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Terre Battue', 'Bleu Marine', 'Beige Sable'],
    rating: 4.5,
    reviews: [
      { id: 'r7', author: 'Jean-Marc B.', rating: 4, comment: 'Très confortable grâce à l\'élasthanne. La couleur terre cuite est magnifique.', date: '2026-06-30' }
    ]
  },
  {
    id: '6',
    name: 'La Chemise Oxford',
    description: 'Une chemise casual à col boutonné réalisée dans un tissu Oxford de coton premium d\'un bleu ciel subtil. Douce au toucher, coupe ajustée contemporaine parfaite pour le bureau comme pour le week-end.',
    price: 75,
    category: 'Homme',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Bleu Ciel', 'Blanc Pur', 'Rose Poudré'],
    rating: 4.7,
    reviews: []
  },
  {
    id: '7',
    name: 'Le Sac Seau L\'Élégant',
    description: 'Sac seau confectionné à la main par des artisans maroquiniers. Réalisé en cuir de vachette pleine fleur tanné végétal couleur fauve. Fermeture par cordon coulissant et bandoulière réglable.',
    price: 220,
    category: 'Accessoires',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    sizes: ['Taille Unique'],
    colors: ['Fauve', 'Noir Noir', 'Cognac'],
    rating: 4.9,
    reviews: [
      { id: 'r8', author: 'Chloé T.', rating: 5, comment: 'Une merveille d\'artisanat. L\'odeur du vrai cuir est fantastique et les finitions sont parfaites.', date: '2026-07-01' }
    ],
    featured: true
  },
  {
    id: '8',
    name: 'Le T-Shirt Méridien',
    description: 'T-shirt à col rond confectionné dans un jersey lourd de coton biologique bio de 220g/m². Une coupe droite décontractée inspirée des t-shirts vintage américains. Conçu pour durer des années.',
    price: 35,
    category: 'Homme',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Blanc Pur', 'Gris chiné', 'Noir Encre'],
    rating: 4.4,
    reviews: []
  },
  {
    id: '9',
    name: 'La Robe Noire de Soirée',
    description: 'La petite robe noire réinventée pour vos soirées mondaines ou cocktails. Confectionnée dans un crêpe fluide au drapé splendide, elle comporte un décolleté croisé raffiné et une fente discrète sur le côté.',
    price: 165,
    category: 'Femme',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Noir Encre'],
    rating: 4.8,
    reviews: [
      { id: 'r9', author: 'Laura S.', rating: 5, comment: 'Splendide ! Elle fait un effet boeuf, hyper élégante tout en restant sobre.', date: '2026-06-12' }
    ]
  },
  {
    id: '10',
    name: 'Bottines Daim Nomade',
    description: 'Bottines style chelsea confectionnées en daim de veau italien d\'une souplesse absolue. Semelle en crêpe naturel extrêmement confortable et bandes élastiques latérales pour un enfilage facile.',
    price: 180,
    category: 'Accessoires',
    image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=800&q=80',
    sizes: ['37', '38', '39', '40', '41', '42', '43', '44'],
    colors: ['Sable Daim', 'Chocolat Daim'],
    rating: 4.7,
    reviews: [
      { id: 'r10', author: 'Antoine P.', rating: 5, comment: 'Le confort est incomparable, on se croirait dans des chaussons tout en ayant un super style.', date: '2026-07-04' }
    ]
  }
];
