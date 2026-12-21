import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const schema = {
  type: "OBJECT",
  properties: {
    name: { type: "STRING", description: "Short project name" },
    title: { type: "STRING", description: "Hero heading, use newline for line breaks" },
    subtitle: { type: "STRING", description: "Short supporting hero copy" },
    background: { type: "STRING", description: "Hex background color" },
    accent: { type: "STRING", description: "Hex accent color" },
    elements: {
      type: "ARRAY",
      description: "Canvas layers positioned as percentages of the artboard",
      items: {
        type: "OBJECT",
        properties: {
          type: { type: "STRING", enum: ["text", "shape", "circle", "image"] },
          label: { type: "STRING" },
          text: { type: "STRING" },
          x: { type: "NUMBER" },
          y: { type: "NUMBER" },
          width: { type: "NUMBER" },
          height: { type: "NUMBER" },
          color: { type: "STRING" },
          opacity: { type: "NUMBER" },
          imageQuery: { type: "STRING" }
        },
        required: ["type", "label", "text", "x", "y", "width", "height", "color", "opacity", "imageQuery"]
      }
    }
  },
  required: ["name", "title", "subtitle", "background", "accent", "elements"]
};

function clamp(n: unknown, min: number, max: number, fallback: number) {
  const value = Number(n);
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}
function hex(value: unknown, fallback: string) {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}
function imageFor(query: unknown) {
  const q = String(query || "").toLowerCase();
  if (q.includes("shoe") || q.includes("sneaker") || q.includes("fashion") || q.includes("clothing")) return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85";
  if (q.includes("food") || q.includes("restaurant") || q.includes("coffee") || q.includes("cafe")) return "https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=1200&q=85";
  if (q.includes("travel") || q.includes("landscape") || q.includes("destination") || q.includes("hotel")) return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85";
  if (q.includes("interior") || q.includes("architecture") || q.includes("home") || q.includes("furniture")) return "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85";
  if (q.includes("watch") || q.includes("product") || q.includes("ecommerce") || q.includes("shop")) return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85";
  return "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85";
}
function cleanDesign(raw: any) {
  const allowed = new Set(["text", "shape", "circle", "image"]);
  const elements = (Array.isArray(raw?.elements) ? raw.elements : []).slice(0, 24).map((el: any, i: number) => ({
    id: Date.now() + i,
    type: allowed.has(el?.type) ? el.type : "shape",
    label: String(el?.label || `Layer ${i + 1}`).slice(0, 60),
    text: String(el?.text || "").slice(0, 240),
    x: clamp(el?.x, 0, 90, 8),
    y: clamp(el?.y, 0, 90, 12),
    width: clamp(el?.width, 5, 90, 20),
    height: clamp(el?.height, 5, 80, 16),
    color: hex(el?.color, "#b4ff45"),
    opacity: clamp(el?.opacity, 0, 100, 100),
    fit: "cover",
    src: el?.type === "image" ? imageFor(el?.imageQuery) : ""
  }));
  return {
    name: String(raw?.name || "AI generated design").slice(0, 70),
    title: String(raw?.title || "Your idea, made real.").slice(0, 140),
    subtitle: String(raw?.subtitle || "A design created from your prompt.").slice(0, 220),
    background: hex(raw?.background, "#101b14"),
    accent: hex(raw?.accent, "#b4ff45"),
    elements
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const { prompt } = await req.json();
    if (typeof prompt !== "string" || prompt.trim().length < 12) {
      return new Response(JSON.stringify({ error: "Describe your design in at least 12 characters." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (prompt.length > 1800) {
      return new Response(JSON.stringify({ error: "Prompt is too long. Keep it under 1,800 characters." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured in Supabase Edge Function secrets.");

    const instruction = `You are ArcDesign AI, a senior UI/UX designer. Create a polished, visually coherent first-screen website or app design based on this user brief: ${prompt.trim()}.
Return a structured design for a 1440x900 artboard. The fixed canvas renderer already displays a hero heading, supporting text and a decorative accent, so add up to 12 additional useful layers that complement the hero and show a convincing interface: navigation, cards, buttons, image frames, metrics, labels or supporting sections. Use x/y/width/height percentages (0-100) relative to the canvas. Keep layers within the artboard and avoid overlap unless intentional. For image layers, set imageQuery to a concise search phrase and text to empty; for other layers imageQuery must be empty. For text layers, put visible copy in text. Use tasteful typography hierarchy, strong spacing, accessible contrast, a consistent palette and realistic concise copy. Do not include HTML, CSS, scripts, SVG or markdown. Return only the requested schema.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: instruction }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0.8,
          maxOutputTokens: 5000
        }
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      console.error("Gemini API error", response.status, payload?.error?.message);
      return new Response(JSON.stringify({ error: payload?.error?.message || "Gemini could not generate this design." }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const output = payload?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("");
    if (!output) throw new Error("Gemini returned an empty response. Please try again.");
    const design = cleanDesign(JSON.parse(output));
    return new Response(JSON.stringify({ design }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("generate-design error", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected generation error." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
