import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

async function fetchGeminiWithRetry(url: string, init: RequestInit, label: string) {
  const retryable = new Set([429, 500, 502, 503, 504]);
  let lastResponse: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(url, init);
    if (response.ok || !retryable.has(response.status) || attempt === 2) return response;
    lastResponse = response;
    const retryAfter = Number(response.headers.get("retry-after") || 0);
    const delayMs = retryAfter > 0
      ? Math.min(retryAfter * 1000, 5000)
      : 700 * (attempt + 1);
    console.warn(`${label} temporary upstream status ${response.status}; retrying attempt ${attempt + 2}/3 after ${delayMs}ms`);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return lastResponse!;
}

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
          id: { type: "STRING", description: "Existing layer id to preserve when editing an existing layer; otherwise omit" },
          type: { type: "STRING", enum: ["text", "shape", "circle", "image", "button"] },
          label: { type: "STRING" },
          text: { type: "STRING" },
          x: { type: "NUMBER" },
          y: { type: "NUMBER" },
          width: { type: "NUMBER" },
          height: { type: "NUMBER" },
          color: { type: "STRING" },
          fill: { type: "STRING", description: "Optional shape or button fill hex color" },
          fontFamily: { type: "STRING", description: "Font family name" },
          textAlign: { type: "STRING", enum: ["left", "center", "right"] },
          radius: { type: "NUMBER", description: "Corner radius in pixels" },
          opacity: { type: "NUMBER" },
          imageQuery: { type: "STRING" },
          alt: { type: "STRING", description: "Accessible image description" },
          fit: { type: "STRING", enum: ["cover", "contain"] },
          lineHeight: { type: "NUMBER" },
          letterSpacing: { type: "NUMBER" },
          fontSize: { type: "NUMBER", description: "Text size in pixels, 12 to 64" },
          fontWeight: { type: "NUMBER", description: "Font weight, 400 to 800" }
        },
        required: ["type", "label", "text", "x", "y", "width", "height", "color", "opacity", "imageQuery", "fontSize", "fontWeight"]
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
  if (q.includes("skin") || q.includes("beauty") || q.includes("cosmetic") || q.includes("serum") || q.includes("skincare")) return "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85";
  if (q.includes("watch") || q.includes("product") || q.includes("ecommerce") || q.includes("shop")) return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85";
  return "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85";
}
function cleanDesign(raw: any, currentDesign: any = {}) {
  const allowed = new Set(["text", "shape", "circle", "image", "button"]);
  const previousLayers = new Map((Array.isArray(currentDesign?.elements) ? currentDesign.elements : []).map((item: any) => [String(item.id), item]));
  const elements = (Array.isArray(raw?.elements) ? raw.elements : []).slice(0, 24).map((el: any, i: number) => {
    const id = typeof el?.id === "string" && el.id.length < 100 ? el.id : "ai-" + Date.now() + "-" + i;
    const previous: any = previousLayers.get(id) || {};
    const imageSrc = el?.type === "image" && el?.imageQuery ? imageFor(el.imageQuery) : previous.src || "";
    return {
      id,
      type: allowed.has(el?.type) ? el.type : previous.type || "shape",
      label: String(el?.label ?? previous.label ?? `Layer ${i + 1}`).slice(0, 60),
      text: String(el?.text ?? previous.text ?? "").slice(0, 240),
      x: clamp(el?.x, 0, 90, previous.x ?? 8),
      y: clamp(el?.y, 0, 90, previous.y ?? 12),
      width: clamp(el?.width, 5, 90, previous.width ?? 20),
      height: clamp(el?.height, 5, 80, previous.height ?? 16),
      color: hex(el?.color, previous.color || "#b4ff45"),
      fill: hex(el?.fill, previous.fill || previous.color || "#b4ff45"),
      fontFamily: typeof el?.fontFamily === "string" ? el.fontFamily.slice(0, 40) : previous.fontFamily || "Inter",
      textAlign: ["left", "center", "right"].includes(el?.textAlign) ? el.textAlign : previous.textAlign || "left",
      radius: clamp(el?.radius, 0, 80, previous.radius ?? 8),
      opacity: clamp(el?.opacity, 0, 100, previous.opacity ?? 100),
      fontSize: clamp(el?.fontSize, 12, 64, previous.fontSize ?? 20),
      fontWeight: clamp(el?.fontWeight, 400, 800, previous.fontWeight ?? 500),
      fit: el?.fit === "contain" ? "contain" : previous.fit || "cover",
      src: imageSrc,
      alt: String(el?.alt ?? previous.alt ?? el?.imageQuery ?? el?.label ?? "Design image").slice(0, 180),
      lineHeight: clamp(el?.lineHeight, 0.8, 3, previous.lineHeight ?? 1.3),
      letterSpacing: clamp(el?.letterSpacing, -5, 20, previous.letterSpacing ?? 0)
    };
  });
  return {
    name: String(raw?.name || currentDesign?.name || "AI generated design").slice(0, 70),
    title: String(raw?.title || "Your idea, made real.").slice(0, 140),
    subtitle: String(raw?.subtitle || "A design created from your prompt.").slice(0, 220),
    background: hex(raw?.background, currentDesign?.background || "#101b14"),
    accent: hex(raw?.accent, currentDesign?.accent || "#b4ff45"),
    elements
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    // Require a valid Supabase user session before spending Gemini API credits.
    const authorization = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!authorization?.startsWith("Bearer ") || !supabaseUrl || !supabaseAnonKey) {
      return new Response(JSON.stringify({ error: "Authentication is required to use Arc AI." }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const authCheck = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseAnonKey, Authorization: authorization }
    });
    if (!authCheck.ok) {
      return new Response(JSON.stringify({ error: "Your session is invalid or expired. Please sign in again." }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const { prompt, currentDesign, mode = "generate", viewport = "desktop", referenceImage } = await req.json();
    if (typeof prompt !== "string" || prompt.trim().length < 12) {
      return new Response(JSON.stringify({ error: "Describe your design in at least 12 characters." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (prompt.length > 1800) {
      return new Response(JSON.stringify({ error: "Prompt is too long. Keep it under 1,800 characters." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured in Supabase Edge Function secrets.");

    if (mode === "critique") {
      const design = currentDesign && typeof currentDesign === "object" ? currentDesign : {};
      const critiquePrompt = `You are ArcDesign AI's principal design reviewer. Critique this editable interface for visual hierarchy, layout balance, spacing rhythm, typography, accessibility, responsive behavior, consistency and conversion clarity. Be specific and constructive. Do not invent properties that are not present. Return: an overall score out of 100, a concise verdict, the top 5 prioritized findings with severity (critical/high/medium/low), evidence from the supplied layers, and an actionable fix for each. End with the 3 highest-impact changes to make first.\n\nVIEWPORT: ${viewport}\nDESIGN JSON:\n${JSON.stringify(design).slice(0, 24000)}\n\nUSER FOCUS: ${prompt.trim()}`;
      const review = await fetchGeminiWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: critiquePrompt }] }], generationConfig: { responseMimeType: "text/plain", temperature: 0.35, maxOutputTokens: 1800 } })
      }, "Gemini critique");
      const reviewPayload = await review.json();
      if (!review.ok) {
        console.error("Gemini critique error", review.status, reviewPayload?.error?.message);
        return new Response(JSON.stringify({ error: reviewPayload?.error?.message || "Arc Critic could not review this design." }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const critique = reviewPayload?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("").trim();
      if (!critique) throw new Error("Arc Critic returned an empty review. Please try again.");
      return new Response(JSON.stringify({ critique }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const selectedIds = Array.isArray(currentDesign?.selectedLayerIds) ? currentDesign.selectedLayerIds.map((id: unknown) => String(id)) : [];
    const refinementContext = mode === "refine" ? "\n\nCURRENT DESIGN JSON (source of truth):\n" + JSON.stringify(currentDesign || {}) + "\n\nEDITING RULES:\n- Treat the current design as an existing document, not a blank canvas.\n- Preserve every existing layer and its id unless the user explicitly asks to remove or replace it.\n- Keep existing content, colors, geometry, responsive overrides and positions that the command does not ask to change.\n- If the request refers to the selected layer(s), prioritize only ids in selectedLayerIds; do not restyle unrelated layers.\n- For a local change, return the complete document but keep every untouched layer byte-for-byte equivalent in meaning and reuse its exact id.\n- Reuse the exact id for each modified existing layer. Add new layers without an id. Never invent replacement ids for existing layers.\n- Preserve responsive layout data and designTokens unless explicitly asked to change them.\n- Do not silently delete, rename or reposition unrelated layers." : "";
    let instruction = `You are ArcDesign AI, an award-winning product designer and senior art director. ${mode === "refine" ? "Refine the current editable design according to this instruction:" : "Create a production-quality, visually polished website or app first screen from this brief:"} ${prompt.trim()}${refinementContext}.

ARTBOARD AND COMPOSITION
- Design for the requested viewport: ${viewport === "mobile" ? "mobile 390x844" : viewport === "tablet" ? "tablet 768x900" : "desktop 1440x900"}. Apply edits to this viewport only when the user asks for a viewport-specific adjustment; preserve other responsive overrides. For mobile, use a single-column vertical composition, large readable text, full-width cards and stacked actions; do not use desktop two-column positioning. The renderer may already provide a hero title and subtitle; avoid duplicating them unless needed to improve the design.
- Create 12–18 additional layers that make the page look like a real designed product, not a blank poster: navigation, logo, category labels, primary and secondary button layers, product photography, product cards, feature rows, ratings, price, trust badges and footer details as appropriate to the brief. Use layered cards and meaningful section backgrounds rather than generic rectangles.
- Use a clear grid, consistent alignment, generous whitespace and intentional visual hierarchy. Keep all x/y/width/height values within 0–100 and avoid accidental overlap.
- Desktop: place main product image on right half, navigation across top, and CTA below hero. Mobile: place image below heading/copy and use full-width stacked sections. Add smaller details in balanced rows/cards.
- Use image layers for actual photography. For a skincare/beauty brief, imageQuery MUST describe skincare bottles, serum packaging or botanical cosmetics; do not use abstract technology imagery.
- Use text layers for every visible label/card title. Keep each text layer concise (1–6 words), use fontSize 12–36 and fontWeight 400–800, and set its color for strong contrast against its background. Use actual button layers for primary and secondary calls to action; set their text, fill and text color. Every image layer must include a useful alt description. Vary font size, weight, alignment and line height to establish hierarchy.
- Use shape layers for card backgrounds and button backgrounds; use circle only for deliberate decorative details.
- If designTokens are supplied in the current design, use them as the source of truth unless the user explicitly asks to change the visual identity.\n- Choose a cohesive palette appropriate to the brief. For a light beige design, use dark charcoal/olive text (never white text on cream). For a dark design, use near-white text. The background, accent, and every text color must have accessible contrast.
- The result should resemble a polished Figma-designed landing page with realistic content and a deliberate visual system. Do not return a sparse composition, generic floating circle, random blocks, or repeated placeholder text. Ensure elements have clear reading order, coherent spacing rhythm and no accidental collisions. For dashboards include meaningful KPI cards, chart-like visual elements and navigation; for mobile apps use app navigation and touch-friendly controls.
- Return only valid JSON matching the supplied schema. No HTML, CSS, scripts, SVG or markdown.`;

    if (referenceImage) instruction += "\n\nVISUAL REFERENCE: Use the uploaded image as a visual design reference. Recreate its overall layout, spacing, hierarchy and visual style as editable layers. Do not return the screenshot as one flattened image.\n";
    const parts: any[] = [{ text: instruction }];
    if (referenceImage && typeof referenceImage.data === "string" && typeof referenceImage.mimeType === "string" && /^image\/(png|jpeg|webp)$/.test(referenceImage.mimeType) && referenceImage.data.length <= 7_000_000) {
      parts.push({ inlineData: { mimeType: referenceImage.mimeType, data: referenceImage.data } });
    }
    const response = await fetchGeminiWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0.8,
          maxOutputTokens: 5000
        }
      })
    }, "Gemini design generation");
    const payload = await response.json();
    if (!response.ok) {
      console.error("Gemini API error", response.status, payload?.error?.message);
      return new Response(JSON.stringify({ error: payload?.error?.message || "Gemini could not generate this design." }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const output = payload?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("");
    if (!output) throw new Error("Gemini returned an empty response. Please try again.");
    const design = cleanDesign(JSON.parse(output), currentDesign);
    return new Response(JSON.stringify({ design }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("generate-design error", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected generation error." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
