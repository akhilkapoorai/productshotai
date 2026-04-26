# ProductShot AI

## Overview
Full-stack web app that turns plain product photos into a set of cinematic e-commerce lifestyle scenes. Users upload up to 5 images plus an optional prompt; Gemini analyzes the product and produces 4–6 generated scene images that can be downloaded individually or as a ZIP.

## Architecture
- **Monorepo**: pnpm workspaces.
- **Frontend**: `artifacts/productshot-ai` — React + Vite, Tailwind, wouter, TanStack Query. Dark gaming theme (near-black background, electric purple accent, Inter font, glow effects).
- **Backend**: `artifacts/api-server` — Express 5, served at port 8080, mounted at `/api/*`. JSON body limit raised to 75mb to accommodate base64 image uploads.
- **Shared libs**:
  - `lib/api-spec` — OpenAPI source of truth (`openapi.yaml`).
  - `lib/api-zod` — Generated Zod schemas + TS types (orval).
  - `lib/api-client-react` — Generated React Query hooks (orval).
  - `lib/integrations-gemini-ai` — Wrappers around Replit's Gemini AI integration (chat + image generation).

## API surface
- `GET /api/healthz` — health check.
- `POST /api/analyze` — multimodal product analysis. Body: `{ images: { base64, mimeType }[], prompt? }`. Returns `{ productSummary, scenes: { label, description, imagePrompt }[] }`. Uses `gemini-2.5-flash` with structured JSON output.
- `POST /api/generate-image` — generates a lifestyle scene image. Body: `{ imagePrompt, sceneLabel, referenceImage? }`. Returns `{ b64Json, mimeType, sceneLabel }`. Uses `generateImage` helper (`gemini-2.5-flash-image`).
- `GET /api/examples` — returns six built-in example product prompts.

## Frontend flow
1. User uploads 1–5 product photos (drag/drop or tap, supports JPG/PNG/WebP/HEIC, max 10MB each).
2. Optional 500-char product description.
3. "Generate Images" → calls `useAnalyzeProduct`, then fans out `useGenerateSceneImage` per scene with limited concurrency.
4. Results render in a responsive grid with per-card download and a "Download All" ZIP via `jszip` + `file-saver`.

## Environment / Integrations
- Replit Gemini AI integration (env vars `AI_INTEGRATIONS_GEMINI_BASE_URL`, `AI_INTEGRATIONS_GEMINI_API_KEY`).
- `SESSION_SECRET` exists but is unused (no auth, app is stateless).
- No database — DB-related scaffolding from the template is not used.

## Workflows
- `artifacts/api-server: API Server` — Express server (port 8080).
- `artifacts/productshot-ai: web` — Vite dev server (port 21914), served at `/`.

## Codegen
Run `pnpm --filter @workspace/api-spec run codegen` after editing `lib/api-spec/openapi.yaml`. Component schema names must NOT match orval's auto-generated body-schema names (`<OperationId>Body`, `<OperationId>Response`) or TypeScript will throw TS2308 export collisions in `lib/api-zod/src/index.ts`. Current naming uses `AnalyzeRequestPayload`/`AnalyzeResult`/`GenerateRequestPayload`/`GenerateResult` to avoid this.

## Known gotchas
- API server build externalizes `@google/*`, so `@google/genai` must be a direct dependency of `@workspace/api-server` (not just a transitive dep through the gemini lib).
- Express body-parser limit must be high enough for multi-image uploads (currently 75mb).
