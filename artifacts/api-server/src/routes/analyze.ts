import { Router, type IRouter, type Request, type Response } from "express";
import { AnalyzeProductBody } from "@workspace/api-zod";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are a professional e-commerce product photographer and marketing specialist.

The user will provide one or more images of a product. Your job is to:

1. IDENTIFY the product: Describe what it is in 1–2 sentences (brand, type, color, key features if visible).

2. GENERATE SCENE DESCRIPTIONS: Create exactly 5 distinct, vivid scene descriptions showing this product in realistic lifestyle contexts that would appeal to online shoppers. Each scene should:
   - Show the product being used, worn, displayed, or encountered in a natural real-world setting
   - Be specific to what the product IS (e.g. for running shoes: on a trail, at a gym, on a shoe rack, being worn by a runner, close-up on pavement)
   - Be visually rich and cinematic — describe lighting, environment, mood
   - Be suitable for a professional e-commerce listing

Return your response as JSON ONLY (no extra text, no markdown fences) with this exact shape:
{
  "productSummary": "1-2 sentence product description",
  "scenes": [
    {
      "label": "short scene label (2-4 words)",
      "description": "detailed scene description for image generation (2-3 sentences)",
      "imagePrompt": "optimized prompt for image generation, beginning with the product description and including lighting, framing, mood"
    }
  ]
}`;

interface ParsedScene {
  label: string;
  description: string;
  imagePrompt: string;
}

interface ParsedAnalysis {
  productSummary: string;
  scenes: ParsedScene[];
}

function extractJson(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return raw.slice(start, end + 1);
  }
  return raw.trim();
}

function parseAnalysis(rawText: string): ParsedAnalysis {
  const jsonText = extractJson(rawText);
  const parsed = JSON.parse(jsonText) as {
    productSummary?: unknown;
    product_summary?: unknown;
    scenes?: Array<Record<string, unknown>>;
  };

  const productSummary =
    typeof parsed.productSummary === "string"
      ? parsed.productSummary
      : typeof parsed.product_summary === "string"
        ? parsed.product_summary
        : "";

  const rawScenes = Array.isArray(parsed.scenes) ? parsed.scenes : [];

  const scenes: ParsedScene[] = rawScenes.map((scene, idx) => {
    const label =
      typeof scene.label === "string" && scene.label.trim().length > 0
        ? scene.label.trim()
        : `Scene ${idx + 1}`;
    const description =
      typeof scene.description === "string" ? scene.description.trim() : "";
    const imagePromptCamel = scene.imagePrompt;
    const imagePromptSnake = scene.image_prompt;
    const imagePrompt =
      typeof imagePromptCamel === "string"
        ? imagePromptCamel.trim()
        : typeof imagePromptSnake === "string"
          ? imagePromptSnake.trim()
          : description;
    return { label, description, imagePrompt };
  });

  if (!productSummary || scenes.length === 0) {
    throw new Error("Gemini response missing product summary or scenes");
  }

  return { productSummary, scenes };
}

router.post("/analyze", async (req: Request, res: Response) => {
  const parseResult = AnalyzeProductBody.safeParse(req.body);
  if (!parseResult.success) {
    req.log.warn({ issues: parseResult.error.issues }, "Invalid /analyze body");
    return res
      .status(400)
      .json({ error: "Invalid request: images are required (1 to 5)." });
  }

  const { images, prompt } = parseResult.data;

  try {
    const userParts: Array<
      { text: string } | { inlineData: { data: string; mimeType: string } }
    > = images.map((img) => ({
      inlineData: { data: img.base64, mimeType: img.mimeType },
    }));

    const userText = prompt && prompt.trim().length > 0
      ? `Additional product description from the seller: ${prompt.trim()}`
      : "Analyze the product in the attached image(s).";
    userParts.push({ text: userText });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: userParts },
      ],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
        temperature: 0.8,
      },
    });

    const text = response.text ?? "";
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const parsed = parseAnalysis(text);
    return res.json(parsed);
  } catch (err) {
    req.log.error({ err }, "Failed to analyze product");
    return res
      .status(500)
      .json({ error: "Could not analyze product. Please try again." });
  }
});

export default router;
