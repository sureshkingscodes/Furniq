export const CATEGORIES = [
  { id: 'all', name: 'All Collections' },
  { id: 'Client Table', name: 'Client Table' },
  { id: 'Conference Table', name: 'Conference Table' },
  { id: 'Dining Table', name: 'Dining Table' },
  { id: 'Office Table', name: 'Office Table' }
];

export const INITIAL_PRODUCTS = [
  // Client Table Category
  {
    id: 'ct-01',
    name: 'Executive Lounge Client Table',
    category: 'Client Table',
    price: 24999,
    originalPrice: 29999,
    purchasePrice: 16500, // Wholesale / Manufacturing Cost
    rating: 4.9,
    reviews: 38,
    image: '/images/Client Table/Image 1.jpg',
    description: 'Minimalist solid oak client reception table designed for modern corporate meeting lounges and guest consultation areas.',
    material: 'Solid White Oak & Brushed Brass Accent',
    dimensions: '120cm x 70cm x 45cm',
    inStock: true
  },
  {
    id: 'ct-02',
    name: 'Aura Glass Client Meeting Table',
    category: 'Client Table',
    price: 32500,
    originalPrice: 38000,
    purchasePrice: 21000,
    rating: 4.8,
    reviews: 24,
    image: '/images/Client Table/Image 2.jpg',
    description: 'Tempered smoked glass tabletop supported by sculpted powder-coated steel legs, perfect for executive client discussions.',
    material: 'Tempered Smoked Glass & Steel Frame',
    dimensions: '140cm x 80cm x 75cm',
    inStock: true
  },
  {
    id: 'ct-03',
    name: 'Nordic Craft Client Coffee Table',
    category: 'Client Table',
    price: 18999,
    originalPrice: 22500,
    purchasePrice: 12000,
    rating: 4.7,
    reviews: 42,
    image: '/images/Client Table/Image 3.jpg',
    description: 'Scandi-inspired round client coffee table crafted from sustainable teakwood with smooth chamfered edges.',
    material: 'Premium Teakwood with Matte Varnish',
    dimensions: '90cm Diameter x 42cm Height',
    inStock: true
  },

  // Conference Table Category
  {
    id: 'conf-01',
    name: 'Grand Summit 12-Seater Conference Table',
    category: 'Conference Table',
    price: 89999,
    originalPrice: 105000,
    purchasePrice: 58000,
    rating: 5.0,
    reviews: 19,
    image: '/images/Conference Table/Image 1.jpg',
    description: 'Expansive boardroom table with built-in cable management channels and premium walnut veneer finish.',
    material: 'American Walnut Veneer & Heavy-duty Steel Base',
    dimensions: '360cm x 140cm x 76cm',
    inStock: true
  },
  {
    id: 'conf-02',
    name: 'Vanguard Modular Conference Table',
    category: 'Conference Table',
    price: 64500,
    originalPrice: 75000,
    purchasePrice: 42000,
    rating: 4.8,
    reviews: 31,
    image: '/images/Conference Table/Image 2.jpg',
    description: 'Versatile modular conference table designed for agile team standups, board meetings, and collaborative workshops.',
    material: 'High-Density Engineered Wood & Anodized Aluminum',
    dimensions: '280cm x 120cm x 75cm',
    inStock: true
  },
  {
    id: 'conf-03',
    name: 'Apex Oval Executive Conference Suite',
    category: 'Conference Table',
    price: 78000,
    originalPrice: 89000,
    purchasePrice: 51000,
    rating: 4.9,
    reviews: 27,
    image: '/images/Conference Table/Image 3.jpg',
    description: 'Elegant oval shape fosters seamless communication. Features dual pop-up power and media connectivity modules.',
    material: 'Mahogany Hardwood & Matte Black Metal Legs',
    dimensions: '300cm x 130cm x 75cm',
    inStock: true
  },

  // Dining Table Category
  {
    id: 'dt-01',
    name: 'Artisan Solid Teak 6-Seater Dining Table',
    category: 'Dining Table',
    price: 42999,
    originalPrice: 49999,
    purchasePrice: 28000,
    rating: 4.9,
    reviews: 56,
    image: '/images/Dining Table/Image 1.jpg',
    description: 'Handcrafted solid teak dining table designed to be the warm center of family gatherings and dinner parties.',
    material: '100% Solid Plantation Teakwood',
    dimensions: '180cm x 90cm x 76cm',
    inStock: true
  },
  {
    id: 'dt-02',
    name: 'Carrara Marble Top Dining Table',
    category: 'Dining Table',
    price: 58500,
    originalPrice: 68000,
    purchasePrice: 38000,
    rating: 4.9,
    reviews: 48,
    image: '/images/Dining Table/Image 2.jpg',
    description: 'Opulux genuine marble dining surface sitting on geometric rose gold stainless steel pedestal framework.',
    material: 'Italian White Carrara Marble & Rose Gold Stainless Steel',
    dimensions: '200cm x 100cm x 76cm',
    inStock: true
  },
  {
    id: 'dt-03',
    name: 'Rustic Loft Oak Extension Dining Table',
    category: 'Dining Table',
    price: 37999,
    originalPrice: 44000,
    purchasePrice: 24500,
    rating: 4.7,
    reviews: 33,
    image: '/images/Dining Table/Image 4.jpg',
    description: 'Expandable dining table featuring natural wood grain textures and smooth sliding extension mechanism.',
    material: 'European White Oak & Black Cast Iron Supports',
    dimensions: '160-220cm x 90cm x 75cm',
    inStock: true
  },

  // Office Table Category
  {
    id: 'ot-01',
    name: 'ErgoPro Electric Height Adjustable Office Desk',
    category: 'Office Table',
    price: 34999,
    originalPrice: 39999,
    purchasePrice: 22000,
    rating: 4.9,
    reviews: 64,
    image: '/images/Office Table/Image 1.jpg',
    description: 'Motorized sit-stand ergonomic desk with 4 memory presets, quiet dual motors, and integrated cable tray.',
    material: 'Laminated Birch Wood & Dual-Motor Steel Frame',
    dimensions: '150cm x 75cm x 65-125cm',
    inStock: true
  },
  {
    id: 'ot-02',
    name: 'Stature CEO Executive Office Workstation',
    category: 'Office Table',
    price: 52000,
    originalPrice: 61000,
    purchasePrice: 34000,
    rating: 4.8,
    reviews: 41,
    image: '/images/Office Table/Image 2.jpg',
    description: 'L-shaped luxury executive desk with integrated file cabinet drawers, leatherette inlay, and privacy panel.',
    material: 'Smoked Walnut & Matte Charcoal Steel Accent',
    dimensions: '180cm x 160cm x 75cm',
    inStock: true
  },
  {
    id: 'ot-03',
    name: 'Studio Minimalist Writing & Laptop Desk',
    category: 'Office Table',
    price: 15999,
    originalPrice: 19500,
    purchasePrice: 9800,
    rating: 4.6,
    reviews: 29,
    image: '/images/Office Table/Image 3.jpg',
    description: 'Compact home office desk featuring soft-close organizer drawers and sleek cable pass-through grommet.',
    material: 'Engineered Wood Veneer & Powder-Coated Metal Legs',
    dimensions: '120cm x 60cm x 75cm',
    inStock: true
  }
];
