# Xaman Demo - React + TypeScript

A beautiful, modern Xaman wallet integration demo built with React, TypeScript, and Vite. Features real-time WebSocket communication for instant transaction updates.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![React](https://img.shields.io/badge/React-18-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Vite](https://img.shields.io/badge/Vite-7-646cff)

## ✨ Features

- 🎨 **Beautiful Glassmorphism UI** - Modern, premium design with smooth animations
- ⚡ **Real-time WebSocket** - Instant updates when scanning QR codes
- 🔒 **Type-Safe** - Full TypeScript support for better development experience
- 🚀 **Fast Development** - Vite for lightning-fast HMR (Hot Module Replacement)
- 📱 **Responsive Design** - Works perfectly on all devices
- 💾 **Session Persistence** - Remembers your connection across page reloads

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Xaman API credentials ([Get them here](https://apps.xumm.dev/))

### Installation

```bash
# 1. Clone or navigate to the project
cd xaman-demo

# 2. Install backend dependencies
npm install

# 3. Install frontend dependencies
cd client
npm install
cd ..

# 4. Create .env file with your Xaman credentials
echo "ACCOUNT=your-xaman-api-key" > .env
echo "SECRET=your-xaman-api-secret" >> .env
```

### Running the App

```bash
# Start both backend and frontend together
npm run dev:all
```

This will start:
- **Backend** (Express proxy) on http://localhost:3001
- **Frontend** (React app) on http://localhost:3000

Open http://localhost:3000 in your browser! 🎉

### Individual Commands

```bash
# Backend only
npm run dev

# Frontend only
npm run dev:frontend

# Production build
npm run build
```

## 🏗️ Architecture

```
xaman-demo/
├── proxy-server.js          # Express backend (port 3001)
├── .env                     # API credentials (gitignored)
├── package.json             # Root package.json
│
└── client/                  # React frontend (port 3000)
    ├── src/
    │   ├── components/      # React components
    │   ├── services/        # API services
    │   ├── types/           # TypeScript types
    │   ├── App.tsx          # Main app
    │   └── App.css          # Styles
    └── package.json         # Frontend dependencies
```

## 🎯 How It Works

### WebSocket Flow

1. **Create Payload** → Backend creates a SignIn/Payment payload via Xaman API
2. **Show QR Code** → Frontend displays the QR code
3. **WebSocket Connection** → Opens real-time connection to Xaman
4. **Scan & Approve** → User scans QR in Xaman app
5. **Instant Update** → WebSocket receives approval instantly
6. **Complete** → Transaction completes without polling!

### Key Technologies

- **React 18** - Modern UI library with hooks
- **TypeScript** - Type safety and better DX
- **Vite** - Next-generation frontend tooling
- **WebSocket** - Real-time bidirectional communication
- **Express** - Backend proxy server
- **XRPL** - XRP Ledger integration

## 📚 Documentation

- [React Documentation](./README_REACT.md) - Detailed React guide
- [WebSocket Fix](./WEBSOCKET_FIX.md) - WebSocket implementation details
- [Migration Guide](./MIGRATION_COMPLETE.md) - Full migration summary

## 🎨 Screenshots

The app features a beautiful glassmorphism design with:
- Animated gradient backgrounds
- Smooth transitions and hover effects
- Real-time status updates
- Responsive layout for all devices

## 🔧 Development

### Project Structure

```typescript
// Services - API logic
XamanService.ts    // Xaman API + WebSocket
XRPLService.ts     // XRPL node queries

// Components - UI
QRModal.tsx        // QR code display
StatusMessage.tsx  // Notifications

// Types - TypeScript definitions
xaman.ts           // All type definitions
```

### Adding Features

1. Define types in `client/src/types/`
2. Create services in `client/src/services/`
3. Build components in `client/src/components/`
4. Use in `App.tsx`

### Hot Module Replacement

Edit any file and see changes instantly - no page refresh needed!

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000 or 3001
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

### WebSocket Connection Failed

- Ensure backend is running on port 3001
- Check `.env` file has correct API credentials
- Check browser console for errors

### TypeScript Errors

```bash
cd client
npx tsc --noEmit  # Check types without building
```

## 📦 Production Build

```bash
npm run build
```

The production-ready files will be in `client/dist/`. Deploy to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
ACCOUNT=your-xaman-api-key
SECRET=your-xaman-api-secret
```

**Never commit your `.env` file!** It's already in `.gitignore`.

## 📖 Learn More

- [Xaman Documentation](https://docs.xaman.app/)
- [XRPL Documentation](https://xrpl.org/)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Vite Documentation](https://vitejs.dev/)

## 🤝 Contributing

This is a demo project, but feel free to:
- Report issues
- Suggest improvements
- Fork and customize for your needs

## 📝 License

MIT License - feel free to use this code for your projects!

## 🙏 Acknowledgments

- Built with ❤️ for the XRP Ledger Community
- Powered by [Xaman](https://xaman.app/)
- Inspired by modern web design principles

---

**Ready to build amazing XRPL apps?** Start here! 🚀
