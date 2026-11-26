# Aahara — AI Food Scanner & Calorie Tracker

A modern, high-performance, full-stack nutrition tracking application engineered with Google Developer aesthetic standards. Designed to match automotive and fitness gauge precision, featuring an AI vision food scanner with live AR calorie pins, dynamic recipe exploration, and full bezel/punch-hole safe-area protection for smartphones like the **Redmi Note 13 Pro 5G**.

Repository: [https://github.com/Saketsasanka30/Food-calorie-tracker](https://github.com/Saketsasanka30/Food-calorie-tracker)

---

## Key Features & UI Design

### 1. Automotive & Fitness Calorie Speedo Gauge (Screen 1)
- **240° Radial Arc Gauge**: Precision SVG gauge with 25 calibrated radial tick markers and animated progress stroke.
- **Dynamic Nutrition Arc**: Coral-to-amber gradient indicator that smoothly animates to target calories (e.g. `1250 kcal`).
- **Streak & Date Chip**: Integrated "20 Aug" 🔥 indicator with daily date switching.
- **Detailed Meal Cards**: Individual meal logs (Breakfast, Lunch, Dinner, Snacks) with dish thumbnails, logged time (`02:30 pm`, `11:30 am`), bold calories (`693 kcal`, `500 kcal`), percentage of goal (`35%`, `25%`), and macro breakdown pills (`Protein`, `Carbs`, `Fat`).

### 2. AI Food Scanner with AR Detection Pins (Screen 2)
- **"Your Food, Decoded By AI"**: Immersive food vision interface.
- **Floating AR Calorie Pins**: Interactive pins pointing directly to detected foods with animated pulses (e.g., `110 kcal` on avocado greens, `90 kcal` on steamed broccoli, `110 kcal` on fresh citrus).
- **Multi-Item Decomposition**: Recognizes individual meal components on a single plate instead of guessing a single vague lump sum.
- **One-Tap Diary Logging**: "Get Started" dark pill button instantly commits meal items and calculated macros to today's diary.
- **Live Camera + Gallery**: Supports live camera feed with front/back camera switching and photo uploads.

### 3. Food Explorer & Trending Recipes (Screen 3)
- **Search & Filter**: Pill search bar with instant autocomplete and filter adjustment dialog.
- **Category Chips**: Fast carousel navigation (`All`, `Vegan` 🥗, `Protein` 🍗, `Snacks` 🥐, `Keto` 🥑, `Breakfast` 🍳).
- **Featured Trending Card**:
  - `48 min` preparation badge with clock icon
  - Quick favorite bookmark button
  - Difficulty level meter with 3 visual indicator bars (`Easy`, `Medium`, `Chef`)
  - Bold calorie highlight (`750 kcal` / `620 kcal`)
  - One-click "+ Add to Diary"

### 4. Floating Dark Bottom Navigation
- Ergonomic floating pill bar (`#18181B`) with blur backdrop.
- Center elevated coral action button (`#FF6A3D`) for instant camera access.
- 5 intuitive destinations: Dashboard, Diary, Scanner, Recipes, and Profile.

---

## Free Public APIs Used

Powered by free public APIs from [public-apis/public-apis](https://github.com/public-apis/public-apis):

1. **Open Food Facts API**:
   - Free worldwide database of over 3 million packaged products.
   - Barcode scanning & instant macronutrient retrieval.
   - License: ODbL (Free, no API key required).
2. **TheMealDB API**:
   - Free recipe and culinary dataset.
   - Global & Indian culinary discovery and high-res food imagery.
   - Endpoint: `https://www.themealdb.com/api/json/v1/1/` (Free tier pre-configured).
3. **USDA FoodData Central API**:
   - Standard nutritional reference for whole foundation foods.
   - Configured with free `DEMO_KEY` out of the box.
4. **Google Gemini AI Vision**:
   - Multimodal visual recognition engine for food detection and portion estimation.
   - Flexible fallback to onboard smart nutrition engine if an external key is not provided.
   - Keys can be updated directly via `.env` or in-app via the **API Keys & Integrations** manager.

---

## Mobile Installation & Redmi Note 13 Pro 5G Safe-Area Setup

### Hardware Optimization for Redmi Note 13 Pro 5G
- **Display**: 6.67" AMOLED, 1220 × 2712 px (20:9 ratio), 120Hz refresh rate.
- **Punch-Hole Camera**: Protected with dynamic `env(safe-area-inset-top)` CSS rules so the status bar and front-camera cutout never clip titles or navigation icons.
- **Ultra-Thin Bezels**: Padded with `safe-left` and `safe-right` insets.
- **Android Gesture Bar / Navigation Pill**: Floating bottom navigation bar utilizes `max(env(safe-area-inset-bottom, 16px), 16px)` and main containers feature safe padding so bottom content is never obscured by the gesture bar.

### How to Install on Your Redmi Note 13 Pro 5G

#### Option A: Direct Web App / PWA Install (Zero Cable Needed)
1. Ensure your phone and computer are on the same Wi-Fi network.
2. In the app, tap the **Hamburger menu (☰)** or **Bell icon** and tap **"Transfer to Redmi Mobile"**.
3. Scan the displayed QR code with your Redmi camera or open `http://<YOUR_LAN_IP>:3000` in Google Chrome on your phone.
4. In Chrome on your Redmi Note 13 Pro:
   - Tap the **three dots (⋮)** in the top-right corner.
   - Tap **"Install app"** or **"Add to Home screen"**.
5. Aahara will install directly to your app drawer and home screen. It runs in full-screen standalone mode with no browser URL bar!

#### Option B: React Native / Expo Mobile App
```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:3000 npx expo start
```
Scan the Expo QR code using the **Expo Go** app from the Google Play Store on your Redmi Note 13 Pro 5G.

---

## Local Development & Running

### Prerequisites
- Node.js 18+ or Bun

### 1. Install Dependencies
```bash
bun install
# or: npm install
```

### 2. Run the Full-Stack Server
```bash
bun run dev
# or: npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build
```bash
bun run build
# or: npm run build
```

---

## Architecture

```
Food-calorie-tracker/
├── index.html                   # Mobile-optimized HTML with viewport-fit=cover & PWA meta
├── server.ts                    # Full-stack Express backend with Vite SSR/middleware
├── server/
│   ├── externalApis.ts          # Open Food Facts, USDA & TheMealDB integrations
│   └── geminiService.ts         # Google Gemini AI vision with smart local fallback
├── public/
│   ├── manifest.json            # Web App Manifest for Android PWA installation
│   ├── sw.js                    # Service Worker for offline caching & instant launch
│   └── assets/                  # High-res vector icons (192x192, 512x512)
├── src/
│   ├── App.tsx                  # App shell with mobile drawer & safe area bounds
│   ├── index.css                # Tailwind CSS v4 with safe-area utilities & theme
│   ├── components/
│   │   ├── CalorieArcGauge.tsx  # 240° radial speedo gauge with 25 radial ticks
│   │   ├── HomeDashboard.tsx    # Screen 1: Dashboard with meal cards matching video
│   │   ├── FoodScanner.tsx      # Screen 2: AI scanner with AR calorie pins
│   │   ├── FoodExplorer.tsx     # Screen 3: Recipe search & trending cards
│   │   ├── BottomNavBar.tsx     # Floating dark bottom pill navigation bar
│   │   ├── MobileTransferModal.tsx # QR code transfer & Redmi Note 13 Pro guide
│   │   └── ApiKeysModal.tsx     # Free public APIs & key configuration manager
│   ├── context/
│   │   └── NutritionContext.tsx # Live nutrition calculations & Firestore sync
│   └── shared/
│       ├── indianFoodDatabase.ts # Comprehensive food database & nutrition values
│       ├── nutritionEngine.ts   # Portion resolver & BMR/TDEE math
│       └── recipesDatabase.ts   # Curated recipes (including Buddha Bowl 750 kcal)
└── mobile/                      # Expo React Native mobile project
```
