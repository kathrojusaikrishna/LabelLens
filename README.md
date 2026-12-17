# LabelLens

Scan a product label, understand what is in it, and decide.

## Run it
Needs Node 18+, a MongoDB instance and an Anthropic API key.

```bash
# API (terminal 1)
cd server && cp .env.example .env   # fill in MONGODB_URI and ANTHROPIC_API_KEY
npm install && npm run dev

# Web app (terminal 2)
cd client && npm install && npm run dev   # http://localhost:5173
```

## How it works
- The client shrinks the photo, then posts it to `POST /api/scans/analyze`.
- The server sends the image to a multimodal model, which reads the label text (OCR) and returns structured JSON: ingredients, nutrition, allergens, warnings, dates, storage, packaging and disposal.
- Photos are stored in Cloudinary when `CLOUDINARY_URL` is set; results are saved in MongoDB.
- History is tied to a random id kept in the browser (`x-user-id`), so there is no sign-up. Swap in real auth by replacing the middleware in `server/routes/scans.js`.
- `POST /api/scans/compare` compares two saved products.
