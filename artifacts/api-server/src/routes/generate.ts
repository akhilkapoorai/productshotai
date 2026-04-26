import { Router, type IRouter, type Request, type Response } from "express";
import { GenerateSceneImageBody } from "@workspace/api-zod";
import { generateImage } from "@workspace/integrations-gemini-ai/image";

const router: IRouter = Router();

router.post("/generate-image", async (req: Request, res: Response) => {
  const parseResult = GenerateSceneImageBody.safeParse(req.body);
  if (!parseResult.success) {
    req.log.warn(
      { issues: parseResult.error.issues },
      "Invalid /generate-image body",
    );
    return res
      .status(400)
      .json({ error: "Invalid request: imagePrompt and sceneLabel are required." });
  }

  const { imagePrompt, sceneLabel } = parseResult.data;

  try {
    const composedPrompt = `Photorealistic professional e-commerce lifestyle product photograph. ${imagePrompt} Sharp focus on the product, cinematic lighting, magazine-quality composition, high resolution, no text, no watermarks.`;

    const { b64_json, mimeType } = await generateImage(composedPrompt);

    return res.json({
      b64Json: b64_json,
      mimeType,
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
