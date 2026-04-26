import { Router, type IRouter, type Request, type Response } from "express";
import { fal } from "@fal-ai/client";
import { GenerateSceneImageBody } from "@workspace/api-zod";

const router: IRouter = Router();

let configured = false;
function configureFal() {
  if (configured) return;
  const apiKey = process.env["FAL_API_KEY"];
  if (!apiKey) {
    throw new Error("FAL_API_KEY is not set");
  }
  fal.config({ credentials: apiKey });
  configured = true;
}

interface FalImage {
  url?: string;
  content_type?: string;
}

interface FalImageToImageOutput {
  images?: FalImage[];
}

async function urlToBase64(
  url: string,
): Promise<{ b64: string; mimeType: string }> {
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Failed to fetch generated image: ${resp.status}`);
  }
  const mimeType = resp.headers.get("content-type") ?? "image/png";
  const buf = Buffer.from(await resp.arrayBuffer());
  return { b64: buf.toString("base64"), mimeType };
}

router.post("/generate-image", async (req: Request, res: Response) => {
  const parseResult = GenerateSceneImageBody.safeParse(req.body);
  if (!parseResult.success) {
    req.log.warn(
      { issues: parseResult.error.issues },
      "Invalid /generate-image body",
    );
    return res
      .status(400)
      .json({
        error: "Invalid request: imagePrompt and sceneLabel are required.",
      });
  }

  const { imagePrompt, sceneLabel, referenceImage } = parseResult.data;

  if (!referenceImage) {
    return res.status(400).json({
      error:
        "A reference product image is required for image-to-image generation.",
    });
  }

  try {
    configureFal();

    const composedPrompt = `Photorealistic professional e-commerce lifestyle product photograph. ${imagePrompt} Sharp focus on the product, cinematic lighting, magazine-quality composition, high resolution, no text, no watermarks.`;

    const dataUrl = `data:${referenceImage.mimeType};base64,${referenceImage.base64}`;

    const result = await fal.subscribe("fal-ai/flux/dev/image-to-image", {
      input: {
        image_url: dataUrl,
        prompt: composedPrompt,
        strength: 0.4,
        num_inference_steps: 40,
        guidance_scale: 3.5,
        num_images: 1,
        enable_safety_checker: true,
      },
      logs: false,
    });

    const output = result.data as FalImageToImageOutput;
    const firstImage = output.images?.[0];

    if (!firstImage?.url) {
      throw new Error("fal.ai returned no image");
    }

    const { b64, mimeType } = await urlToBase64(firstImage.url);

    return res.json({
      b64Json: b64,
      mimeType: firstImage.content_type ?? mimeType,
      sceneLabel,
    });
  } catch (err) {
    req.log.error({ err, sceneLabel }, "Failed to generate scene image");
    return res
      .status(500)
      .json({ error: "Image generation failed for this scene." });
  }
});

export default router;
