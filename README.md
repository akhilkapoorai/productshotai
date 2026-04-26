# ProductShot AI

Turn a few plain product photos into a set of cinematic e-commerce lifestyle scenes. Upload up to 5 product images plus an optional description; Gemini analyzes the product and writes scene prompts, then fal.ai runs image-to-image generation against the original product photo so the product itself stays visually consistent across every scene.

## How it works

1. The user uploads 1–5 product photos and an optional 500-character description.
2. The frontend calls `POST /api/analyze`. The API server sends the photos to Gemini (`gemini-2.5-flash`), which returns a product summary and 5 lifestyle scene prompts as structured JSON.
3. For each scene, the frontend calls `POST /api/generate-image` with the scene prompt **and** the original uploaded product image as a reference.
4. The API server forwards the request to **fal.ai** (`fal-ai/flux/dev/image-to-image`) using the original product image as `image_url` and `strength: 0.4`. This keeps the product visually identical while letting the background, lighting, and context change.
5. The frontend renders each generated image as it arrives and offers per-image download plus a "Download All" ZIP via JSZip.

Gemini handles only what it is best at — multimodal understanding and prompt writing — and fal.ai handles the actual image generation.

## Tech stack

- **Frontend** — React + Vite, Tailwind, wouter, TanStack Query, JSZip.
- **Backend** — Express 5, generated Zod validators, OpenAPI-driven codegen.
- **Image analysis** — Gemini via the Replit Gemini AI integration.
- **Image generation** — fal.ai `fal-ai/flux/dev/image-to-image`.

## Environment variables

Copy `.env.example` for a reference. The following are required:

| Variable | Required | Notes |
| --- | --- | --- |
| `FAL_API_KEY` | Yes | Get one from https://fal.ai/dashboard/keys. Used for image-to-image generation. |
| `AI_INTEGRATIONS_GEMINI_BASE_URL` | Yes | Provisioned automatically by the Replit Gemini AI integration. |
| `AI_INTEGRATIONS_GEMINI_API_KEY` | Yes | Provisioned automatically by the Replit Gemini AI integration. |
| `SESSION_SECRET` | Optional | Reserved; the app is currently stateless. |
| `PORT` | Auto | Assigned per artifact by the Replit workspace. |

## Local development

```bash
pnpm install
pnpm --filter @workspace/api-spec run codegen   # regenerate Zod + React Query hooks if you edit lib/api-spec/openapi.yaml
```

Workflows are configured automatically:

- `artifacts/api-server: API Server` — Express on port 8080, mounted at `/api/*`.
- `artifacts/productshot-ai: web` — Vite dev server, mounted at `/`.

## API surface

- `GET  /api/healthz` — health check.
- `POST /api/analyze` — body `{ images: { base64, mimeType }[], prompt? }`. Returns `{ productSummary, scenes: { label, description, imagePrompt }[] }`.
- `POST /api/generate-image` — body `{ imagePrompt, sceneLabel, referenceImage: { base64, mimeType } }`. Returns `{ b64Json, mimeType, sceneLabel }`. **`referenceImage` is required** because the pipeline is image-to-image.
- `GET  /api/examples` — built-in example product prompts.
