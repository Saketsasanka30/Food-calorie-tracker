# Aahara — AI Food Scanner & Indian Calorie Tracker

Aahara is a full-stack nutrition and wellness ecosystem designed around Indian & global cuisine, featuring a responsive web application, an Expo React Native mobile application optimized for **Redmi Note 13 Pro 5G** (`1080×2400`), a server-side multimodal Gemini AI food recognition pipeline, curated IFCT/NIN Indian nutrition grounding, and Firebase Auth + Firestore persistence.

## Architecture Overview

- **Web Application (`/src`)**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide Icons, Firebase Auth (Google Sign-In), and Firestore real-time listeners.
- **Backend Server (`/server.ts`, `/server/`)**: Express + Vite middleware serving on port `3000`, hosting:
  - `POST /api/ai/analyze-food` — Multi-component plate recognition using `@google/genai` (`gemini-4-hydrogen`) + IFCT Indian food grounding.
  - `GET /api/foods/search` — Instant alias-aware Indian food database search + optional Open Food Facts & USDA FoodData Central enrichment.
  - `GET /api/foods/barcode/:code` — Open Food Facts barcode product lookup.
  - `GET /api/recipes` — Curated Indian & wellness recipes + TheMealDB Indian culinary discovery.
- **Mobile Application (`/mobile`)**: React Native + Expo (`SDK 52`), `expo-camera`, `expo-image-picker`, `expo-haptics`, `react-native-safe-area-context`, and `@react-navigation/bottom-tabs`.
  - **Redmi Note 13 Pro 5G Optimization**: Uses runtime `useSafeAreaInsets()` + `edgeToEdgeEnabled: true` + responsive `rs(size)` scaling from a `393dp` baseline so headers never collide with the front-camera punch-hole cutout and bottom navigation clears the Android gesture bar.
- **ML Training Pipeline (`/ml`)**: PyTorch + `timm` + Hugging Face `datasets` fine-tuning & ONNX export script (`train_indian_food_classifier.py`) for Indian food datasets.

## Setup & Running

### 1. Web + Backend Server
```bash
npm install
# Configure GEMINI_API_KEY in environment / Secrets
npm run dev
```
The full-stack app runs on `http://localhost:3000`.

### 2. Mobile App (Expo / Android)
```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:3000 npx expo start
```

### 3. Production Build
```bash
npm run build
npm start
```

## Security & Privacy
- `GEMINI_API_KEY` is strictly server-side (`server/geminiService.ts`) and never shipped to browser or mobile bundles.
- Firestore rules (`firestore.rules`) enforce owner-only isolation under `/users/{userId}`, verified email checks, strict schema field allowlists, and `serverTimestamp()` integrity.
