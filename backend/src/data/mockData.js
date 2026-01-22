// Mock data for Flipkart Minutes prototype

const darkStores = [
  {
    id: 'DS001',
    name: 'Doddakannalli Hub',
    location: 'Sarjapur Road',
    cluster: ['560035', '560103', '560102'],
    coordinates: { lat: 12.9081, lng: 77.6476 }
  },
  {
    id: 'DS002',
    name: 'Whitefield Hub',
    location: 'Whitefield',
    cluster: ['560066', '560067', '560048'],
    coordinates: { lat: 12.9698, lng: 77.7500 }
  },
  {
    id: 'DS003',
    name: 'Koramangala Hub',
    location: 'Koramangala',
    cluster: ['560034', '560095', '560047'],
    coordinates: { lat: 12.9352, lng: 77.6245 }
  }
];

const products = [
  // Snacks
  {
    id: 'P001',
    name: 'Too Yumm! Indian Masala Potato Chips',
    weight: '79g',
    mrp: 45,
    price: 28,
    xtraSaverPrice: 26,
    image: '/images/too-yumm-masala.png',
    category: 'Snacks'
  },
  {
    id: 'P002',
    name: 'Too Yumm! Party Harder Chips | Anti-Hangover',
    weight: '60g',
    mrp: 70,
    price: 23,
    xtraSaverPrice: 21,
    image: '/images/too-yumm-party.png',
    category: 'Snacks'
  },
  {
    id: 'P003',
    name: 'Too Yumm! Gourmet Chips Truffle',
    weight: '50g',
    mrp: 55,
    price: 25,
    xtraSaverPrice: 23,
    image: '/images/too-yumm-truffle.png',
    category: 'Snacks'
  },
  {
    id: 'P004',
    name: "Lay's Classic Salted Chips",
    weight: '52g',
    mrp: 20,
    price: 20,
    xtraSaverPrice: 18,
    image: '/images/lays-classic.png',
    category: 'Snacks'
  },
  {
    id: 'P005',
    name: 'Uncle Chipps Spicy Treat',
    weight: '55g',
    mrp: 20,
    price: 20,
    xtraSaverPrice: 18,
    image: '/images/uncle-chips.png',
    category: 'Snacks'
  },
  {
    id: 'P011',
    name: "Lay's India's Magic Masala",
    weight: '52g',
    mrp: 20,
    price: 20,
    xtraSaverPrice: 18,
    image: '/images/lays-magic.png',
    category: 'Snacks'
  },
  {
    id: 'P012',
    name: 'Kurkure Masala Munch',
    weight: '90g',
    mrp: 20,
    price: 20,
    xtraSaverPrice: 18,
    image: '/images/kurkure.png',
    category: 'Snacks'
  },
  {
    id: 'P013',
    name: 'Haldirams Aloo Bhujia',
    weight: '200g',
    mrp: 55,
    price: 50,
    xtraSaverPrice: 48,
    image: '/images/bhujia.png',
    category: 'Snacks'
  },
  // Fresh Vegetables
  {
    id: 'P006',
    name: 'Fresh Coriander Leaves',
    weight: '100g',
    mrp: 15,
    price: 12,
    xtraSaverPrice: 10,
    image: '/images/coriander.png',
    category: 'Fresh Vegetables'
  },
  {
    id: 'P014',
    name: 'Fresh Tomatoes',
    weight: '500g',
    mrp: 25,
    price: 22,
    xtraSaverPrice: 20,
    image: '/images/tomatoes.png',
    category: 'Fresh Vegetables'
  },
  {
    id: 'P015',
    name: 'Onion',
    weight: '1kg',
    mrp: 35,
    price: 32,
    xtraSaverPrice: 30,
    image: '/images/onion.png',
    category: 'Fresh Vegetables'
  },
  {
    id: 'P016',
    name: 'Potato',
    weight: '1kg',
    mrp: 28,
    price: 25,
    xtraSaverPrice: 23,
    image: '/images/potato.png',
    category: 'Fresh Vegetables'
  },
  {
    id: 'P017',
    name: 'Green Chillies',
    weight: '100g',
    mrp: 12,
    price: 10,
    xtraSaverPrice: 9,
    image: '/images/chillies.png',
    category: 'Fresh Vegetables'
  },
  // Dairy
  {
    id: 'P007',
    name: 'Amul Taaza Toned Fresh Milk',
    weight: '500ml',
    mrp: 30,
    price: 28,
    xtraSaverPrice: 27,
    image: '/images/amul-milk.png',
    category: 'Dairy'
  },
  {
    id: 'P018',
    name: 'Amul Butter',
    weight: '100g',
    mrp: 58,
    price: 55,
    xtraSaverPrice: 53,
    image: '/images/amul-butter.png',
    category: 'Dairy'
  },
  {
    id: 'P019',
    name: 'Amul Cheese Slices',
    weight: '200g',
    mrp: 125,
    price: 115,
    xtraSaverPrice: 110,
    image: '/images/amul-cheese.png',
    category: 'Dairy'
  },
  {
    id: 'P020',
    name: 'Mother Dairy Dahi',
    weight: '400g',
    mrp: 40,
    price: 38,
    xtraSaverPrice: 36,
    image: '/images/dahi.png',
    category: 'Dairy'
  },
  {
    id: 'P021',
    name: 'Nestle A+ Slim Milk',
    weight: '1L',
    mrp: 68,
    price: 65,
    xtraSaverPrice: 62,
    image: '/images/nestle-milk.png',
    category: 'Dairy'
  },
  // Bakery
  {
    id: 'P008',
    name: 'Britannia Brown Bread',
    weight: '400g',
    mrp: 45,
    price: 42,
    xtraSaverPrice: 40,
    image: '/images/britannia-bread.png',
    category: 'Bakery'
  },
  {
    id: 'P022',
    name: 'Modern White Bread',
    weight: '400g',
    mrp: 40,
    price: 38,
    xtraSaverPrice: 36,
    image: '/images/white-bread.png',
    category: 'Bakery'
  },
  {
    id: 'P023',
    name: 'Britannia Milk Bread',
    weight: '400g',
    mrp: 50,
    price: 47,
    xtraSaverPrice: 45,
    image: '/images/milk-bread.png',
    category: 'Bakery'
  },
  {
    id: 'P024',
    name: 'Pav Bread',
    weight: '6 pcs',
    mrp: 30,
    price: 28,
    xtraSaverPrice: 26,
    image: '/images/pav.png',
    category: 'Bakery'
  },
  // Beverages
  {
    id: 'P009',
    name: 'Coca-Cola Original',
    weight: '750ml',
    mrp: 42,
    price: 40,
    xtraSaverPrice: 38,
    image: '/images/coca-cola.png',
    category: 'Beverages'
  },
  {
    id: 'P025',
    name: 'Pepsi',
    weight: '750ml',
    mrp: 42,
    price: 40,
    xtraSaverPrice: 38,
    image: '/images/pepsi.png',
    category: 'Beverages'
  },
  {
    id: 'P026',
    name: 'Sprite',
    weight: '750ml',
    mrp: 42,
    price: 40,
    xtraSaverPrice: 38,
    image: '/images/sprite.png',
    category: 'Beverages'
  },
  {
    id: 'P027',
    name: 'Thums Up',
    weight: '750ml',
    mrp: 42,
    price: 40,
    xtraSaverPrice: 38,
    image: '/images/thumsup.png',
    category: 'Beverages'
  },
  {
    id: 'P028',
    name: 'Real Mango Juice',
    weight: '1L',
    mrp: 115,
    price: 105,
    xtraSaverPrice: 100,
    image: '/images/real-mango.png',
    category: 'Beverages'
  },
  {
    id: 'P029',
    name: 'Paper Boat Aam Panna',
    weight: '200ml',
    mrp: 30,
    price: 28,
    xtraSaverPrice: 26,
    image: '/images/paper-boat.png',
    category: 'Beverages'
  },
  // Instant Food
  {
    id: 'P010',
    name: 'Maggi 2-Minute Noodles',
    weight: '140g',
    mrp: 28,
    price: 26,
    xtraSaverPrice: 24,
    image: '/images/maggi.png',
    category: 'Instant Food'
  },
  {
    id: 'P030',
    name: 'Yippee Noodles Magic Masala',
    weight: '140g',
    mrp: 28,
    price: 26,
    xtraSaverPrice: 24,
    image: '/images/yippee.png',
    category: 'Instant Food'
  },
  {
    id: 'P031',
    name: 'Top Ramen Curry Noodles',
    weight: '140g',
    mrp: 25,
    price: 23,
    xtraSaverPrice: 22,
    image: '/images/top-ramen.png',
    category: 'Instant Food'
  },
  {
    id: 'P032',
    name: 'MTR Ready to Eat Poha',
    weight: '300g',
    mrp: 80,
    price: 75,
    xtraSaverPrice: 72,
    image: '/images/mtr-poha.png',
    category: 'Instant Food'
  },
  {
    id: 'P033',
    name: 'Knorr Tomato Soup',
    weight: '53g',
    mrp: 45,
    price: 42,
    xtraSaverPrice: 40,
    image: '/images/knorr-soup.png',
    category: 'Instant Food'
  }
];

// Inventory per dark store (expanded for new products)
const inventory = {
  'DS001': {
    'P001': { quantity: 25, softLocked: 0 },
    'P002': { quantity: 18, softLocked: 0 },
    'P003': { quantity: 12, softLocked: 0 },
    'P004': { quantity: 30, softLocked: 0 },
    'P005': { quantity: 22, softLocked: 0 },
    'P006': { quantity: 15, softLocked: 0 },
    'P007': { quantity: 40, softLocked: 0 },
    'P008': { quantity: 20, softLocked: 0 },
    'P009': { quantity: 35, softLocked: 0 },
    'P010': { quantity: 50, softLocked: 0 },
    'P011': { quantity: 28, softLocked: 0 },
    'P012': { quantity: 32, softLocked: 0 },
    'P013': { quantity: 15, softLocked: 0 },
    'P014': { quantity: 45, softLocked: 0 },
    'P015': { quantity: 60, softLocked: 0 },
    'P016': { quantity: 55, softLocked: 0 },
    'P017': { quantity: 40, softLocked: 0 },
    'P018': { quantity: 25, softLocked: 0 },
    'P019': { quantity: 18, softLocked: 0 },
    'P020': { quantity: 30, softLocked: 0 },
    'P021': { quantity: 22, softLocked: 0 },
    'P022': { quantity: 20, softLocked: 0 },
    'P023': { quantity: 15, softLocked: 0 },
    'P024': { quantity: 35, softLocked: 0 },
    'P025': { quantity: 28, softLocked: 0 },
    'P026': { quantity: 32, softLocked: 0 },
    'P027': { quantity: 30, softLocked: 0 },
    'P028': { quantity: 12, softLocked: 0 },
    'P029': { quantity: 20, softLocked: 0 },
    'P030': { quantity: 45, softLocked: 0 },
    'P031': { quantity: 38, softLocked: 0 },
    'P032': { quantity: 10, softLocked: 0 },
    'P033': { quantity: 25, softLocked: 0 }
  },
  'DS002': {
    'P001': { quantity: 20, softLocked: 0 },
    'P002': { quantity: 0, softLocked: 0 },  // Out of stock
    'P003': { quantity: 8, softLocked: 0 },
    'P004': { quantity: 25, softLocked: 0 },
    'P005': { quantity: 15, softLocked: 0 },
    'P006': { quantity: 0, softLocked: 0 },  // Out of stock
    'P007': { quantity: 30, softLocked: 0 },
    'P008': { quantity: 18, softLocked: 0 },
    'P009': { quantity: 28, softLocked: 0 },
    'P010': { quantity: 45, softLocked: 0 },
    'P011': { quantity: 22, softLocked: 0 },
    'P012': { quantity: 28, softLocked: 0 },
    'P013': { quantity: 0, softLocked: 0 },  // Out of stock
    'P014': { quantity: 35, softLocked: 0 },
    'P015': { quantity: 50, softLocked: 0 },
    'P016': { quantity: 48, softLocked: 0 },
    'P017': { quantity: 32, softLocked: 0 },
    'P018': { quantity: 20, softLocked: 0 },
    'P019': { quantity: 12, softLocked: 0 },
    'P020': { quantity: 25, softLocked: 0 },
    'P021': { quantity: 18, softLocked: 0 },
    'P022': { quantity: 15, softLocked: 0 },
    'P023': { quantity: 10, softLocked: 0 },
    'P024': { quantity: 28, softLocked: 0 },
    'P025': { quantity: 22, softLocked: 0 },
    'P026': { quantity: 26, softLocked: 0 },
    'P027': { quantity: 24, softLocked: 0 },
    'P028': { quantity: 8, softLocked: 0 },
    'P029': { quantity: 15, softLocked: 0 },
    'P030': { quantity: 40, softLocked: 0 },
    'P031': { quantity: 32, softLocked: 0 },
    'P032': { quantity: 5, softLocked: 0 },
    'P033': { quantity: 20, softLocked: 0 }
  },
  'DS003': {
    'P001': { quantity: 22, softLocked: 0 },
    'P002': { quantity: 14, softLocked: 0 },
    'P003': { quantity: 1, softLocked: 0 },  // Low stock
    'P004': { quantity: 28, softLocked: 0 },
    'P005': { quantity: 19, softLocked: 0 },
    'P006': { quantity: 12, softLocked: 0 },
    'P007': { quantity: 35, softLocked: 0 },
    'P008': { quantity: 15, softLocked: 0 },
    'P009': { quantity: 30, softLocked: 0 },
    'P010': { quantity: 40, softLocked: 0 },
    'P011': { quantity: 25, softLocked: 0 },
    'P012': { quantity: 30, softLocked: 0 },
    'P013': { quantity: 12, softLocked: 0 },
    'P014': { quantity: 40, softLocked: 0 },
    'P015': { quantity: 55, softLocked: 0 },
    'P016': { quantity: 50, softLocked: 0 },
    'P017': { quantity: 35, softLocked: 0 },
    'P018': { quantity: 22, softLocked: 0 },
    'P019': { quantity: 15, softLocked: 0 },
    'P020': { quantity: 28, softLocked: 0 },
    'P021': { quantity: 20, softLocked: 0 },
    'P022': { quantity: 18, softLocked: 0 },
    'P023': { quantity: 12, softLocked: 0 },
    'P024': { quantity: 32, softLocked: 0 },
    'P025': { quantity: 25, softLocked: 0 },
    'P026': { quantity: 28, softLocked: 0 },
    'P027': { quantity: 27, softLocked: 0 },
    'P028': { quantity: 10, softLocked: 0 },
    'P029': { quantity: 18, softLocked: 0 },
    'P030': { quantity: 42, softLocked: 0 },
    'P031': { quantity: 35, softLocked: 0 },
    'P032': { quantity: 8, softLocked: 0 },
    'P033': { quantity: 22, softLocked: 0 }
  }
};

const addresses = [
  {
    id: 'ADDR001',
    type: 'HOME',
    name: 'Ujjwal Vasisht',
    line1: 'C151, C Block, SJR Palazza City',
    line2: 'Sarjapur Road, Doddakannalli',
    city: 'Bengaluru',
    pincode: '560035',
    phone: '7417693617',
    darkStoreId: 'DS001'
  },
  {
    id: 'ADDR002',
    type: 'OFFICE',
    name: 'Ujjwal Vasisht',
    line1: 'Flipkart Internet Pvt Ltd',
    line2: 'Embassy Tech Village, Outer Ring Road',
    city: 'Bengaluru',
    pincode: '560066',
    phone: '7417693617',
    darkStoreId: 'DS002'
  },
  {
    id: 'ADDR003',
    type: 'OTHER',
    name: 'Ujjwal Vasisht',
    line1: '123, 4th Cross, 5th Block',
    line2: 'Koramangala',
    city: 'Bengaluru',
    pincode: '560034',
    phone: '7417693617',
    darkStoreId: 'DS003'
  },
  {
    id: 'ADDR004',
    type: 'OTHER',
    name: 'Ujjwal Vasisht',
    line1: '456, MG Road',
    line2: 'Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
    phone: '7417693617',
    darkStoreId: null  // Not serviceable by Minutes
  }
];

// Orders store (in-memory)
const orders = new Map();

// System interaction logs
const systemLogs = [];

module.exports = {
  darkStores,
  products,
  inventory,
  addresses,
  orders,
  systemLogs
};
