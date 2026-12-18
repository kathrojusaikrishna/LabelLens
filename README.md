# LabelLens

**AI-powered product label intelligence.** Photograph a product label and LabelLens turns it into plain-language insights: what the ingredients are, what the nutrition numbers mean, which allergens and warnings matter, and how to store and dispose of the product.

> Scan a product. Understand its contents. Identify what matters. Make informed decisions.

## Features

| Feature | What it does |
| --- | --- |
| Smart label scanning | Take a photo or upload an image. The multimodal AI reads the label text (OCR) and extracts the data. |
| Ingredient intelligence | Explains each ingredient, why it is used, and flags ones worth a second look. |
| Nutrition analysis | Reads serving size and nutrients, and marks values as low, moderate or high. |
| Warning detection | Surfaces allergens, safety warnings, expiry dates and storage instructions. |
| Personal concerns | Optional field (for example "peanut allergy, diabetes") so the analysis flags what matters to you. |
| Product comparison | Compares two saved products on ingredients, nutrition, warnings and price. |
| Personal history | Every scan is saved so you can reopen its analysis later. |
| Disposal guidance | Identifies packaging materials and gives general recycling and disposal advice. |

## Tech stack

- **Frontend:** React 18, Vite, Tailwind CSS 4, React Router
- **Backend:** Node.js (18+), Express
- **Database:** MongoDB with Mongoose
- **AI:** Google Gemini (free tier, default) or Anthropic Claude, both multimodal
- **Image storage:** Cloudinary (optional)

## Project structure

```
labellens/
├── client/                     React app
│   ├── src/
│   │   ├── api.js              API calls, device id, image shrinking
│   │   ├── App.jsx             Layout and routes
│   │   ├── components/Analysis.jsx   Renders one analysis
│   │   └── pages/              Scan, History, Compare
│   └── vite.config.js          Dev proxy: /api -> localhost:5001
└── server/                     Express API
    ├── index.js                App entry, MongoDB connection
    ├── services/
    │   ├── ai.js               Gemini / Claude calls and prompts
    │   ├── normalize.js        Validates and cleans AI output
    │   └── storage.js          Cloudinary upload
    └── test/                   Automated tests (node:test)
```

## How it works

1. The browser shrinks the photo to a 1600px JPEG and sends it to `POST /api/scans/analyze` with any concerns and price.
2. The server sends the image to the AI model with instructions to return a fixed JSON structure. The photo is uploaded to Cloudinary at the same time when it is configured.
3. `normalize.js` validates the reply: it fills missing fields, replaces invalid values, and rejects replies with nothing readable.
4. The result is saved in MongoDB and returned to the browser, which renders it.

## Getting started

### Prerequisites

- Node.js 18 or newer
- A MongoDB database: local, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- An AI key: a free [Gemini API key](https://aistudio.google.com) (default), or an Anthropic API key with credits
- Optional: a [Cloudinary](https://cloudinary.com) account to keep scan photos

### 1. Start the API

```bash
cd server
cp .env.example .env      # Windows: copy .env.example .env
```

Fill in `.env` (see the table below), then:

```bash
npm install
npm run dev
```

You should see `LabelLens API ready`.

### 2. Start the web app

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

To try it on a phone on the same Wi-Fi, run `npm run dev -- --host` and open the network address it prints.

## Configuration

### Server (`server/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port. Defaults to `5001`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `AI_PROVIDER` | No | `gemini` (default) or `anthropic`. |
| `GEMINI_API_KEY` | If using Gemini | Key from Google AI Studio. |
| `GEMINI_MODEL` | No | Defaults to `gemini-flash-latest`. Set a specific model if you want to pin one. |
| `ANTHROPIC_API_KEY` | If using Claude | Key from the Claude Console. Needs credits. |
| `ANTHROPIC_MODEL` | No | Defaults to `claude-sonnet-5-5`. |
| `CLOUDINARY_URL` | No | `cloudinary://KEY:SECRET@CLOUD_NAME`. Without it, scans work but photos are not stored. |
| `CLIENT_URL` | No | Allowed browser origin for CORS. Defaults to any origin. |

### Client

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API base URL including `/api`, for example `https://api.example.com/api`. Not needed in development, where Vite proxies `/api`. |

Never commit `server/.env`. It is already listed in `.gitignore`.

## API reference

Every request needs an `x-user-id` header. The web app generates one per browser.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check. |
| `POST` | `/api/scans/analyze` | Multipart form: `image` (required, up to 8 MB), `concerns`, `price`. Returns the saved scan. |
| `GET` | `/api/scans` | Your 100 most recent scans. |
| `POST` | `/api/scans/compare` | JSON `{ "a": "<scanId>", "b": "<scanId>" }`. Returns a comparison. |
| `DELETE` | `/api/scans/:id` | Deletes one of your scans. |


## Deployment notes

- **Client:** run `npm run build` in `client/` and host the `dist/` folder on any static host. Set `VITE_API_URL` before building.
- **Server:** deploy to any Node host. Set the environment variables above, and set `CLIENT_URL` to your site's address.
- Serve both over HTTPS.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `EADDRINUSE` on port 5000 | On macOS, AirPlay Receiver uses port 5000. LabelLens defaults to 5001. Make sure `PORT` and the proxy in `client/vite.config.js` match. |
| Server exits at startup | MongoDB is unreachable. Check `MONGODB_URI`, your Atlas user and password, and that your IP is allowed in Atlas Network Access. |
| `401 invalid x-api-key` | The Claude key is wrong or missing. Restart the server after editing `.env`. |
| `credit balance is too low` | The Anthropic account has no credits. Add credits, or use `AI_PROVIDER=gemini`. |
| `Free quota reached` | The Gemini free tier is rate limited. Wait a minute and retry. |
| Gemini "model not found" | The model was retired. Choose a current Flash model in AI Studio and set `GEMINI_MODEL`. |
| `Could not read a label in this photo` | Use a sharper, closer, well-lit photo where the ingredients or nutrition panel fills most of the frame. |

## Known limitations

- **No accounts.** History is tied to a random id stored in the browser. Anyone who has that id can read that history, so this is fine for a demo but not for private data. Replace the middleware in `server/routes/scans.js` with real authentication before a public launch.
- **Free AI tiers are rate limited**, and Google states that free-tier content may be used to improve its products. Avoid uploading anything private.
- **AI can misread labels.** Always check the physical label for allergy or medical decisions.
- Analysis is general information, not medical or dietary advice.

## Roadmap

- User accounts and secure history
- Tests for upload, API and database routes
- Barcode lookup to pre-fill product details
- Saved personal profiles (allergies, diets) applied to every scan
