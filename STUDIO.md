# Elysiumapi Studio

Route: `/studio`. API: `POST /api/create` for image and voice. The legacy `/api/studio/[mode]` payment endpoint returns HTTP 410.

Image and voice generation use the user's OpenAI API key. Text inference uses the OpenRouter playground. Video links to external providers. Requests require explicit provider-usage approval; connecting an Elysium wallet does not pay for inference.

Outputs can be previewed, downloaded, and optionally saved in a browser-local library. External providers process prompts. Local saves are not encrypted or synced to an account.

Elysium Testnet wallet connection, network switching, HYPE balances, and explorer links are available throughout the app. Inference is billed to the selected API provider account.

Run `pnpm test`, `pnpm typecheck`, and `pnpm build` to validate changes. Provider-backed paid generation requires a valid user API key and is not performed by the automated test suite.
