# Validation

2026-11-30, Node 24.22.3.

- TypeScript check passed.
- ESLint passed with zero errors and 16 warnings (image optimization, unused imports and existing hook cleanup warnings).
- Vitest: 29 files / 108 tests passed. Includes SEAL boundary inputs 0, 7, 255; signature tampering; foreign issuer rejection; forbidden tools; valid and modified Groth16 outputs; circuit range checks; memory key separation/revocation; Solana Memo construction.
- Next.js production build passed.
- Production-build HTTP smoke: authorized digest accepted; network proposal denied; valid proof accepted; modified public output rejected; 4 malicious replay cases blocked; ciphertext input 7 decrypted to expected 23 after server evaluation.
- Research, architecture, models, playground, license and verification-key routes returned HTTP 200.

No funded-wallet transaction or paid frontier-model benchmark was executed. Deployment/browser checks are recorded separately in the delivery report. No performance generalization is made from a smoke run.

## Live verification

Production browser checks on the upstream research deployment passed: browser-held SEAL encryption/server evaluation/local decryption; proof generation and verification; memory encryption, retrieval and revocation; six-case policy replay. Desktop layout inspected. A 340-CSS-pixel layout check using browser zoom exposed a long-heading clip, corrected with responsive sizing. Full device emulation was unavailable because managed Chromium disables DevTools. No paid model or funded wallet transaction was attempted.
