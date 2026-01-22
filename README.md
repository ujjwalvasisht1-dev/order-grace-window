# 🚀 Order Grace Window - Flipkart Minutes

> **Hackathon Theme:** Theme 3 - Delight the User  
> A 30-second intelligent hold after payment that empowers customers to modify their orders without compromising speed.

![Demo](docs/demo-preview.png)

## 📋 Problem Statement

In Flipkart Minutes' 10-minute delivery model, orders are immediately sent to the dark store for fulfillment upon payment. This creates a critical user experience gap where customers have **zero seconds** to correct mistakes after payment.

## 💡 Solution: 30-Second Order Grace Window

A brief, intelligent pause between payment and fulfillment that provides customers with 4 powerful actions:

| Action | Description |
|--------|-------------|
| 🛒 **Add Items** | Browse and add more products, pay only the difference |
| 📍 **Change Address** | Switch delivery location with inventory check |
| ❌ **Cancel Order** | Instant cancellation with full refund |
| ✅ **Confirm Now** | Skip remaining time, proceed immediately |

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   CUSTOMER  │────▶│  CHECKOUT   │────▶│   PROMISE   │
│     APP     │     │   SYSTEM    │     │   SYSTEM    │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                           ▼                    ▼
                    ┌─────────────┐     ┌─────────────┐
                    │     OMS     │────▶│     FF      │
                    │  (30s HOLD) │     │   SYSTEM    │
                    └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │     WMS     │
                                        │ (SOFT LOCK) │
                                        └─────────────┘
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18 + Vite |
| **Styling** | Tailwind CSS |
| **Animations** | Framer Motion |
| **Backend** | Node.js + Express |
| **Real-time** | Socket.io |
| **State** | React Context |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
cd order-grace-window

# Install all dependencies
npm run install:all

# Or install separately
cd backend && npm install
cd ../frontend && npm install
```

### Running the Application

```bash
# Start both frontend and backend (from root directory)
npm run dev

# Or run separately:
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### Access Points

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Customer Mobile App |
| http://localhost:5173/dashboard | WMS Dashboard |
| http://localhost:5173/demo | Split-Screen Demo View |
| http://localhost:3001 | Backend API |

## 📱 Demo Flow

### Scenario 1: Add Items
1. Complete checkout → Grace Window appears
2. Click "Add Items"
3. Select products to add
4. Pay differential amount
5. Order confirmed with all items

### Scenario 2: Change Address
1. Complete checkout → Grace Window appears
2. Click "Change Address"
3. Select new address
4. System checks inventory at new dark store
5. Handle unavailable items or proceed

### Scenario 3: Cancel Order
1. Complete checkout → Grace Window appears
2. Click "Cancel Order"
3. Confirm cancellation
4. Refund initiated, inventory released

### Scenario 4: Quick Confirm
1. Complete checkout → Grace Window appears
2. Click "Confirm Now"
3. Order immediately enters fulfillment

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/addresses` | List saved addresses |
| POST | `/api/orders` | Create new order |
| GET | `/api/orders` | List all orders |
| POST | `/api/orders/:id/pause` | Pause grace window |
| POST | `/api/orders/:id/confirm` | Confirm order |
| POST | `/api/orders/:id/cancel` | Cancel order |
| POST | `/api/orders/:id/items` | Add items |
| PUT | `/api/orders/:id/address` | Change address |
| GET | `/api/system/logs` | System interaction logs |

## 🎯 Key Features

### Customer App (Mobile-First)
- ✅ Flipkart Minutes-inspired UI
- ✅ 30-second countdown timer with visual feedback
- ✅ 4 action buttons with smooth animations
- ✅ Real-time order state updates
- ✅ Payment differential handling

### WMS Dashboard
- ✅ Real-time order state visualization
- ✅ Inventory soft-lock indicators
- ✅ Multi-dark-store view
- ✅ Order statistics

### Split-Screen Demo
- ✅ Side-by-side customer app + system view
- ✅ Live API call visualization
- ✅ System architecture diagram
- ✅ Color-coded system interactions

## 📈 Expected Impact

| Metric | Target |
|--------|--------|
| Post-order cancellation support tickets | -40% |
| Average order value | +12% |
| Wasted dark store picks | -50% |
| Customer satisfaction (CSAT) | +15 points |

## 🔮 Future Scope

- AI-powered item suggestions during grace window
- Voice commands: "Hey Flipkart, add milk"
- Dynamic window extension for active browsing
- Integration with actual OMS/WMS systems

## 👥 Team

- **Product Lead** - Problem definition, UX design
- **Frontend Dev** - Customer app, animations
- **Backend Dev** - System simulation, APIs
- **Demo Lead** - Dashboard, presentation

---

*Built for Flipkart Hack Day 2026* 🚀

