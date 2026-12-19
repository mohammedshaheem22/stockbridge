import { NextResponse } from "next/server";

// Google renames and retires models often, so we try a short list in order.
// You can force one by adding GEMINI_MODEL=... to .env.local
const MODELS = [
  ...new Set(
    [process.env.GEMINI_MODEL, "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.8-flash"].filter(Boolean)
  ),
];

function buildPrompt(item, idleDays) {
  return `You are an inventory advisor for electronics manufacturers in Mysore, India.
A warehouse holds this slow-moving component:

Name: ${item.name}
Category: ${item.category}
Quantity: ${item.quantity}
Original unit price (INR): ${item.unit_price}
Days since last used: ${idleDays}

Annual carrying cost is about 15-25% of stock value, and ordinary liquidation dealers pay very little.
Give practical advice. Reply ONLY with JSON in exactly this shape:
{
  "action": "Sell on marketplace" | "Return to supplier" | "Reuse in production" | "Hold",
  "suggested_price": number (INR per unit, realistic discount for the idle time),
  "reasoning": "max 2 short sentences",
  "listing_description": "max 40 words, written for other manufacturers who may need this part"
}`;
}

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY is missing on the server" }, { status: 500 });
  }

  let item;
  try {
    item = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!item?.name || !item?.category) {
    return NextResponse.json({ error: "Component details are missing" }, { status: 400 });
  }

  const idleDays = Math.max(0, Math.floor((Date.now() - new Date(item.last_used).getTime()) / 86400000));
  const prompt = buildPrompt(
    {
      name: String(item.name).slice(0, 100),
      category: String(item.category).slice(0, 50),
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
    },
    idleDays
  );

  let lastError = "AI request failed";

  for (const model of MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      if (res.status === 404) {
        lastError = `Model ${model} not available`;
        continue; // try the next model
      }
      if (res.status === 429) {
        return NextResponse.json(
          { error: "AI limit reached. Please wait a minute and try again." },
          { status: 429 }
        );
      }

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json({ error: data?.error?.message || "AI request failed" }, { status: 502 });
      }

      const text = (data.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || "")
        .join("")
        .replace(/```json|```/g, "")
        .trim();

      const advice = JSON.parse(text);
      return NextResponse.json({ ...advice, model });
    } catch (err) {
      lastError = err.message;
    }
  }

  return NextResponse.json({ error: lastError }, { status: 502 });
}