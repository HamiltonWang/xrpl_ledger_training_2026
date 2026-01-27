# Xaman Demo - React + TypeScript Edition

A beautiful, modern Xaman wallet integration demo built with React, TypeScript, and Vite. Features real-time WebSocket communication for instant transaction updates.

## ✨ Features

- 🎨 **Beautiful Glassmorphism UI** - Modern, premium design with smooth animations
- ⚡ **Real-time WebSocket** - Instant updates when scanning QR codes
- 🔒 **Type-Safe** - Full TypeScript support for better development experience
- 🚀 **Fast Development** - Vite for lightning-fast HMR (Hot Module Replacement)
- 📱 **Responsive Design** - Works perfectly on all devices
- 💾 **Session Persistence** - Remembers your connection across page reloads

## 🏗️ Architecture

```
xaman-demo/
├── proxy-server.js          # Express proxy server (port 3001)
├── client/                  # React + TypeScript frontend (port 3000)
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── QRModal.tsx
│   │   │   └── StatusMessage.tsx
│   │   ├── services/        # API services
│   │   │   ├── XamanService.ts
│   │   │   └── XRPLService.ts
│   │   ├── types/           # TypeScript types
│   │   │   └── xaman.ts
│   │   ├── App.tsx          # Main application
│   │   ├── App.css          # Styles
│   │   └── main.tsx         # Entry point
│   └── vite.config.ts       # Vite configuration
└── package.json             # Root package.json with scripts
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Install backend dependencies (if not already done)
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Configure Environment

Make sure you have a `.env` file in the root directory with your Xaman API credentials:

```env
ACCOUNT=your-xaman-api-key
SECRET=your-xaman-api-secret
```

### 3. Run the Application

```bash
# Run both backend and frontend together
npm run dev:all
```

This will start:
- **Backend** (proxy server) on `http://localhost:3001`
- **Frontend** (React app) on `http://localhost:3000`

### Alternative Commands

```bash
# Run only the backend
npm run dev

# Run the vanilla JS version (original)
npm run dev:vanilla

# Run React version specifically
npm run dev:react
```

## 🎯 How It Works

### WebSocket Integration

The app uses WebSocket for real-time communication with Xaman:

1. **Create Payload** → Backend creates a SignIn/Payment payload
2. **Show QR Code** → Frontend displays the QR code from Xaman
3. **WebSocket Connection** → Opens real-time connection to Xaman
4. **Scan & Approve** → User scans QR in Xaman app
5. **Instant Update** → WebSocket receives approval instantly
6. **Complete** → Transaction completes without polling!

### Key Components

#### `XamanService.ts`
- Handles all Xaman API interactions
- WebSocket monitoring for real-time updates
- Type-safe payload creation

#### `XRPLService.ts`
- Fetches account balance from XRPL nodes
- Converts drops to XRP

#### `App.tsx`
- Main application logic
- State management
- Connection and payment flows

#### `QRModal.tsx`
- Beautiful modal for displaying QR codes
- Keyboard (ESC) and backdrop click handling

## 🎨 Design Features

- **Glassmorphism** - Frosted glass effect with backdrop blur
- **Gradient Animations** - Smooth, eye-catching background
- **Micro-interactions** - Hover effects and transitions
- **Loading States** - Clear feedback during async operations
- **Auto-dismiss Messages** - Status messages auto-hide after 5 seconds

## 🔧 Development

### Type Safety

All Xaman API responses are fully typed:

```typescript
interface XamanPayloadResponse {
  uuid: string;
  refs: {
    qr_png: string;
    websocket_status: string;
  };
  // ... more fields
}
```

### Hot Module Replacement

Vite provides instant updates when you edit files - no page refresh needed!

### Code Organization

- **Services** - Separate API logic from UI
- **Types** - Centralized TypeScript definitions
- **Components** - Reusable React components
- **CSS** - Modern CSS with custom properties

## 📦 Build for Production

```bash
cd client
npm run build
```

The production build will be in `client/dist/`.

## 🆚 Vanilla JS vs React

Both versions are available:

| Feature | Vanilla JS | React + TypeScript |
|---------|-----------|-------------------|
| Port | 3000 | 3000 |
| Hot Reload | ❌ Manual refresh | ✅ Instant HMR |
| Type Safety | ❌ No types | ✅ Full TypeScript |
| Code Organization | Single file | Modular components |
| State Management | Manual DOM | React hooks |
| Development Speed | Slower | Faster |

Run vanilla version: `npm run dev:vanilla`  
Run React version: `npm run dev:react` or `npm run dev:all`

## 🐛 Troubleshooting

### Port Already in Use

If port 3000 or 3001 is already in use:

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### WebSocket Connection Failed

Make sure the backend proxy server is running on port 3001.

### QR Code Not Showing

Check browser console for errors. Ensure your Xaman API credentials are correct in `.env`.

## 📚 Learn More

- [Xaman Documentation](https://docs.xaman.app/)
- [XRPL Documentation](https://xrpl.org/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

## 🎉 Success!

You now have a modern, type-safe Xaman integration with real-time WebSocket updates! 🚀
