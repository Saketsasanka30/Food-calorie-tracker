# Public APIs Evaluation & Integration Architecture

Evaluated from [`public-apis`](https://github.com/public-apis/public-apis) and open culinary/nutrition archives for Indian & international food support.

## Selected APIs

| API | Access & Key | Rate Limit / Reliability | License | Role in Aahara |
| :--- | :--- | :--- | :--- | :--- |
| **Open Food Facts** (`world.openfoodfacts.org`) | Free, no API key required | Respectful fair-use (~100 req/min search, cached 15m) | ODbL (Open Database License) | Packaged Indian & retail snacks search (`/api/foods/search?external=true`) and barcode lookup (`/api/foods/barcode/:code`) |
| **USDA FoodData Central** (`api.nal.usda.gov`) | Free (`DEMO_KEY` or free key) | 1,000 req/hr with API key, cached 15m | Public Domain (CC0) | Standardized whole ingredients, fruits, vegetables, and staples enrichment |
| **TheMealDB** (`themealdb.com`) | Free public educational key (`1`) | Reliable CDN images, cached 15m | Free for non-commercial / attribution | Live Indian culinary discovery (`filter.php?a=Indian`) in Food Explorer |
| **IFCT / NIN Indian Food Database** (Local Curated) | Zero network latency | 100% offline & deterministic | Public nutrition reference | Priority Indian food database (`src/shared/indianFoodDatabase.ts`) with regional aliases (`chapati/roti`, `idli/idly`, `poha/aval`, `upma/uppittu`, `akki rotti`, `pesarattu`) |

## Rejected / Excluded APIs
- **Edamam / Spoonacular / Nutritionix**: Excluded from core dependency because free tiers impose strict daily call caps (e.g., 10–150 req/day) and restrictive commercial caching terms.
- **API vs. ML Training Separation**: None of the nutrition lookup APIs are claimed as ML training datasets; model fine-tuning is cleanly isolated in `/ml/train_indian_food_classifier.py`.
