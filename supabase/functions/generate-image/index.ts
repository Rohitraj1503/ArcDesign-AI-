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

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!authorization?.startsWith("Bearer ") || !supabaseUrl || !supabaseAnonKey) {
      return json({ error: "Authentication is required to generate images." }, 401);
    }

    const authCheck = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseAnonKey, Authorization: authorization },
    });
    if (!authCheck.ok) return json({ error: "Your session is invalid or expired. Please sign in again." }, 401);

    let body: any;
    try { body = await req.json(); } catch { return json({ error: "Request body must be valid JSON." }, 400); }
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    if (prompt.length < 8) return json({ error: "Describe the image in at least 8 characters." }, 400);
    if (prompt.length > 1200) return json({ error: "Image prompt must be 1,200 characters or fewer." }, 400);

    const allowedRatios = new Set(["1:1", "3:2", "2:3", "4:3", "3:4", "4:5", "5:4", "9:16", "16:9"]);
    const aspectRatio = allowedRatios.has(body?.aspectRatio) ? body.aspectRatio : "1:1";
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) return json({ error: "GEMINI_API_KEY is not configured in Supabase Edge Function secrets." }, 503);

    const response = await fetchGeminiWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ["IMAGE"],
            imageConfig: { aspectRatio, imageSize: "1K" },
          },
        }),
      },
      "Gemini image generation",
    );

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Gemini image API error", response.status, payload?.error?.message);
      return json({ error: payload?.error?.message || "Gemini could not generate this image." }, 502);
    }

    const parts = payload?.candidates?.[0]?.content?.parts;
    const imagePart = Array.isArray(parts)
      ? parts.find((part: any) => typeof part?.inlineData?.data === "string")
      : null;
    if (!imagePart) {
      const reason = payload?.promptFeedback?.blockReason || payload?.candidates?.[0]?.finishReason;
      return json({ error: reason ? `Image generation was blocked (${reason}). Try changing the prompt.` : "Gemini returned no image. Please try again." }, 502);
    }

    const imageBase64 = imagePart.inlineData.data;
    if (imageBase64.length > 16_000_000) return json({ error: "Generated image is too large to upload." }, 502);
    const mimeType = typeof imagePart.inlineData.mimeType === "string" && /^image\/(png|jpeg|webp)$/.test(imagePart.inlineData.mimeType)
      ? imagePart.inlineData.mimeType
      : "image/png";

    return json({ imageBase64, mimeType, model: "gemini-3.1-flash-image" });
  } catch (error) {
    console.error("generate-image error", error);
    return json({ error: error instanceof Error ? error.message : "Unexpected image generation error." }, 500);
  }
});
