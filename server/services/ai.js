// Replaces server/services/ai.js
// AI_PROVIDER=gemini (default, has a free tier) or AI_PROVIDER=anthropic
const PROVIDER = process.env.AI_PROVIDER || "gemini";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
const CLAUDE_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

const ANALYSIS_SHAPE = `{
"productName":string|null,"brand":string|null,"category":string|null,"price":number|null,
"summary":"two plain sentences: what this is and the main thing to know",
"verdict":{"level":"good|okay|caution","reasons":[string]},
"attention":[{"type":"allergen|warning|personal","text":string}],
"ingredients":[{"name":string,"purpose":string,"note":string|null,"concern":"none|low|high"}],
"nutrition":{"servingSize":string|null,"items":[{"nutrient":string,"amount":string,"dailyValuePct":number|null,"level":"low|moderate|high|null"}],"takeaway":string|null}|null,
"dates":{"expiry":string|null,"manufactured":string|null},"storage":string|null,"usage":string|null,
"packaging":{"materials":[string],"disposal":string}
}`;

const COMPARE_SHAPE = `{
"winner":"a|b|tie","headline":string,
"rows":[{"aspect":string,"a":string,"b":string,"better":"a|b|tie"}],
"advice":string
}`;

const SYSTEM = `You help shoppers understand product labels. Read every visible word on the label exactly; never invent values, and use null when something is not visible. Write for a non-expert in plain language. Rate an ingredient's "concern" only on well-established evidence. List allergens from the label's "contains" and "may contain" statements. Keep disposal advice general and tell the shopper to follow local rules. This is information, not medical advice. Reply with one JSON object and nothing else.`;

function parseJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match)
    throw Object.assign(
      new Error("The AI reply could not be read. Try again."),
      { status: 502 },
    );
  return JSON.parse(match[0]);
}

async function askGemini({ image, text }, shape) {
  if (!process.env.GEMINI_API_KEY)
    throw Object.assign(new Error("GEMINI_API_KEY is missing in server/.env"), {
      status: 500,
    });
  const parts = [];
  if (image)
    parts.push({ inline_data: { mime_type: image.mime, data: image.b64 } });
  parts.push({ text });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: `${SYSTEM}\nJSON shape:\n${shape}` }],
        },
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 8192,
        },
      }),
    },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const quota = res.status === 429;
    throw Object.assign(
      new Error(
        quota
          ? "Free quota reached. Wait a minute and try again."
          : data.error?.message || "Gemini request failed",
      ),
      { status: quota ? 429 : 502 },
    );
  }
  const out = (data.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text || "")
    .join("");
  return parseJson(out);
}

async function askClaude({ image, text }, shape) {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic();
  const content = [];
  if (image)
    content.push({
      type: "image",
      source: { type: "base64", media_type: image.mime, data: image.b64 },
    });
  content.push({ type: "text", text });
  const res = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4000,
    system: `${SYSTEM}\nJSON shape:\n${shape}`,
    messages: [{ role: "user", content }],
  });
  return parseJson(
    res.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join(""),
  );
}

const ask = (input, shape) =>
  PROVIDER === "anthropic" ? askClaude(input, shape) : askGemini(input, shape);

export function analyzeLabel(buffer, mime, concerns, price) {
  const text = [
    concerns &&
      `The shopper's personal concerns: ${concerns}. Flag anything relevant as type "personal".`,
    price && `The shopper paid or saw a price of ${price}.`,
    "Analyze this product label photo.",
  ]
    .filter(Boolean)
    .join(" ");
  return ask(
    { image: { mime, b64: buffer.toString("base64") }, text },
    ANALYSIS_SHAPE,
  );
}

export function compareProducts(a, b) {
  return ask(
    {
      text: `Compare product a and product b for a shopper. Cover ingredients, nutrition, warnings and price when available.\na: ${JSON.stringify(a)}\nb: ${JSON.stringify(b)}`,
    },
    COMPARE_SHAPE,
  );
}
