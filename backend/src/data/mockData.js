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
    id: 'P010',
    name: 'Maggi 2-Minute Noodles',
    weight: '140g',
    mrp: 28,
    price: 26,
    xtraSaverPrice: 24,
    image: '/images/maggi.png',
    category: 'Instant Food'
  }
];

// Inventory per dark store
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
    'P010': { quantity: 50, softLocked: 0 }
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
    'P010': { quantity: 45, softLocked: 0 }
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
    'P010': { quantity: 40, softLocked: 0 }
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

