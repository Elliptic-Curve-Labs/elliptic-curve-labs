# Elliptic Curve Labs

## Verify the standalone signature lab

The page served from `public/curve.html` loads [public/curve-lab.js](public/curve-lab.js). This readable, unminified bundle is built from [curve-source/lab.mjs](curve-source/lab.mjs). Module boundary comments identify bundled dependencies. The standalone build uses its own [version and integrity lock](curve-source/package-lock.json).

From the repository root, run:

```sh
cd curve-source
npm ci
npm run verify
npm test
```

Verification rebuilds the browser script and compares its bytes with the committed artifact. Inspect the source and locked dependencies to review behavior. The standalone lab verifies transaction bytes locally. Its optional wallet challenge asks the injected Phantom provider to connect and sign a message. The provider has its own network and privacy behavior. These statements apply to the standalone lab only.

The artifact tests execute the checked-in browser script against a minimal DOM under Node. They check both signature results before and after editing a message and exercise malformed transaction input. They do not exercise a wallet extension or browser rendering.

### Quantum key backup parameters

For ML-KEM-768 and ML-DSA-65 key exports, [the backup implementation](src/lib/quantum-backup.ts) derives an AES-256-GCM key using PBKDF2-HMAC-SHA-256 with 600,000 iterations. Each export generates a 16-byte salt and a 12-byte IV using Web Crypto. The authenticated additional data encodes the format, key kind, and iteration count. These parameters describe the quantum key export format specifically.

The public history begins with an imported snapshot. This repository does not claim an independent security audit of the application. Reproducibility checks establish how the browser bundle was produced.


[ellipticlabs.online](https://ellipticlabs.online/) · [Signature lab](https://ellipticlabs.online/curve) · [Post-quantum tools](https://ellipticlabs.online/quantum)

Explore Ed25519 and post-quantum signatures in a browser. Inspect public Solana addresses, derive associated token addresses and verify serialized transactions. Change one bit in a demo message to see how verification responds.

The hybrid experiment uses temporary local keys. It does not change Solana consensus or upgrade wallet security. Never paste wallet secrets into the lab.

## Research workspace

Six visible experiments are available on the home page and `/research`: signed capability execution, SEAL homomorphic inference, Groth16 proof generation/verification, session-key encrypted agent memory, policy/model benchmarks and the research explorer.

Read [methodology, threat model, upstream evaluation and limitations](public/research/methodology.md) before interpreting results. No benchmark numbers are prefilled. No superiority claim against Anthropic is made.

## Develop and verify

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm start
```

`node scripts/setup-proof.mjs` regenerates the experimental single-party proof setup. Existing artifacts allow normal builds without regenerating keys. Never use the research setup for high-value production proofs.

`NITO_SIGNING_KEY` is an optional server-only Ed25519 PKCS8 PEM issuer key. Configure it in deployment secrets for a stable issuer. Without it, execution uses a per-process ephemeral issuer, disclosed by the API. Never expose this as a NEXT_PUBLIC variable. Capabilities authorize only pure digest/length operations.

Existing provider credentials remain page/session inputs and are forwarded to their selected provider. Model benchmarks require an OpenRouter key and exact model ID; no stored provider secrets are required for the public cryptographic labs.

Set NEXT_PUBLIC_SITE_URL to https://ellipticlabs.online/ for the official deployment.

### Quantum Capsule

Open `/quantum` from the Quantum navigation item. Generate an ML-KEM-768 recipient key in the receiving tab, share its public key over a trusted channel, and keep that tab open. In another tab or device, paste the public key and encrypt up to 16 KiB of text. Return the JSON capsule to the receiving tab to decrypt it. Without an encrypted backup, private keys are session-only: reload, navigation away or clearing the workspace loses access to messages for that key. Encrypted key backup is now available; sender authentication is not provided by capsules.

The versioned envelope uses `@noble/post-quantum` 0.7.1 ML-KEM-768, HKDF-SHA-256 (KEM ciphertext as salt and domain plus recipient fingerprint as info), and Web Crypto AES-256-GCM with a fresh 96-bit nonce. The domain and recipient fingerprint are authenticated as additional data. This is an experimental Elliptic Curve Labs envelope, not an interoperable standard protocol, independent audit or FIPS-validated product. No quantum computer is used. Source attribution and the MIT license are included in `THIRD_PARTY_NOTICES.md` and `research/licenses/noble-post-quantum.txt`.


### Quantum Signatures

`/quantum/signatures` provides browser-local ML-DSA-65 signing and verification using @noble/post-quantum 0.7.1 (MIT, existing attribution and license apply). It signs up to 16 KiB of UTF-8 text with the ML-DSA context `encryptium-ml-dsa65-v1`. The exported JSON contains format, plaintext message, Base64 public key and signature. Verification requires a separately trusted SHA-256 fingerprint of the public key and rejects modified messages or mismatched keys. Signing keys can be explicitly exported as passphrase-encrypted backups; without a backup, closing, reloading or leaving the workspace loses the key. Previously exported signatures remain verifiable with their public key. This is an experimental envelope, not encryption, identity certification, timestamping, an independent audit or FIPS validation.


### Quantum File Receipts

`/quantum/files` signs a structured record containing the format `encryptium-quantum-file-v1`, SHA-384 algorithm, byte size and digest of a local file up to 25 MiB, using the existing ML-DSA-65 message envelope. Verification first checks the expected signer fingerprint and signature, then hashes the selected file and compares digest and size. Filenames are not bound. Receipts contain no file contents, but hashes can identify guessable files. This is integrity verification, not encryption, ownership evidence or a trusted timestamp. Optional encrypted key backups, experimental status and existing noble-post-quantum attribution apply.


### Quantum Batch Verifier

`/quantum/batch` verifies 1–20 Elliptic Curve Labs ML-DSA-65 JSON packages, at most 120 KB each, against one independently obtained signer fingerprint. Each package receives its own result; malformed and altered packages do not prevent subsequent checks. The downloadable unsigned JSON report includes exact-package SHA-256 hashes, counts and outcomes, but omits filenames and message text. It is an editable summary, not cryptographic proof or an audit. File receipt signatures can be checked, but source-file bytes are not compared here: use `/quantum/files` for file integrity. Processing is browser-local and requires no private key. Existing noble-post-quantum MIT attribution and experimental limitations apply.


### Quantum Key Backup

Quantum Capsule, Quantum Signatures and Quantum File Receipts now include encrypted export and restore controls. Generate a key, choose and confirm a 16–256-character passphrase, then download the encrypted JSON backup. Restore into an empty matching workspace using the file and passphrase. ML-DSA-65 backups work in both signature and file-receipt tools; ML-KEM-768 backups work in Quantum Capsule. Restore derives the public key and performs a key-pair validity check.

Backups use AES-256-GCM, a random 96-bit nonce, random 128-bit salt and PBKDF2-SHA-256 with 600,000 fixed iterations. Version, key type and iteration count are authenticated. This protects post-quantum key material, but password-based backup strength depends on passphrase entropy and is not a claim of quantum-proof password protection. Lost passphrases cannot be reset; copied backups cannot be remotely revoked. No plaintext private-key export or server storage is used. Existing independent-audit and FIPS-validation limitations apply. Earlier session-only descriptions apply when no backup has been saved.


## Quantum Sealed Messages

`/quantum/sealed` composes ML-DSA-65 signatures with the existing ML-KEM-768 / HKDF-SHA-256 / AES-256-GCM capsule. The sender signs a versioned record containing the intended recipient fingerprint and message, then encrypts the entire signed package. Opening requires the recipient private key and an independently trusted sender fingerprint. The UI displays plaintext only after the signature, format and recipient binding pass. Re-encrypting a signed record for a different recipient is rejected.

Messages are limited to 512 UTF-8 bytes to bound nested JSON/signature overhead. Generate session keys or restore existing encrypted key backups; export backups before leaving. Keys and message content are processed locally. Downloaded packages and copied text remain after clearing the workspace.

This is an experimental protocol composition, not independently audited, FIPS validated, or a claim of real-world identity. It provides no replay prevention, trusted timestamps or forward secrecy. Browser compromise can expose secrets. Tests cover round trips, sender/key mismatch, ciphertext alteration, recipient rebinding, unsigned packages, unrelated signature records and byte limits.


## Quantum Delivery Receipts

The sealed-message workspace now creates ML-DSA-65 signed acknowledgements after locally decrypting and verifying a message. A receipt binds a SHA-384 digest of the exact original capsule JSON to the sender and recipient fingerprints. The acknowledgement signing key is separate from the ML-KEM recipient key and supports existing encrypted backups. Exchange its fingerprint independently. The sender can verify the receipt without the recipient private key, using the original package and expected acknowledgement fingerprint.

This is a signed claim of opening, not an independent cryptographic proof of decryption, delivery, human reading, identity or time. A holder of the acknowledgement key can construct claims outside this UI. No replay prevention is provided. Receipts expose key fingerprints and a ciphertext digest but no plaintext. Preserve exact JSON formatting. The application is experimental and not independently audited. Focused tests cover valid receipts, wrong signer, changed/reformatted/replaced packages, invalid signatures and creation with wrong decryption keys or sender fingerprints.


## Quantum Bunker session controls

The sealed-message route now includes a five-minute inactivity lock (select 1, 5 or 15 minutes), optional lock on hidden tabs, and an immediate lock-and-clear action. Locking unmounts message, acknowledgement and backup components, removing in-page state and invoking existing secret-key zeroing and blob-URL cleanup. Starting fresh mounts an empty workspace. Settings are session-only. Export encrypted backups before locking.

This is browser session hygiene, not hardware isolation or a new quantum encryption scheme. It does not erase clipboard, downloads, backups, other tabs or guarantee JavaScript memory erasure. Background timers can be delayed; overdue sessions lock when execution resumes. Hidden-tab locking can trigger on app switching or file pickers. Lifecycle tests verify unmount cleanup, empty restart, inactivity timeout and hidden-tab behavior.


## Quantum Key Rotation

`/quantum/rotation` creates an ML-DSA-65 key-continuity package. Both previous and next signing keys sign the exact same versioned record containing their SHA-256 fingerprints and a random 128-bit handover identifier. Verification requires an independently trusted previous fingerprint, checks its authorization, and checks the successor countersignature against the identical record. The result is a next fingerprint to review and adopt manually. Both key slots accept existing encrypted ML-DSA-65 backups; export the next key's backup before leaving. Packages contain public keys and signatures, not private keys.

This experimental workflow does not revoke old keys, migrate encryption keys, re-encrypt messages, establish identity, supply trusted timestamps, or prevent replay. A compromised old key can authorize a malicious successor. There is no uniqueness registry or automatic trust-store update. Old signatures remain verifiable. Tests cover successful continuity, identical-key rejection, wrong trust anchor, mismatched signatures, tampering, missing countersignatures and input limits.

## License

Original project code is available under the [MIT License](LICENSE). Third-party components and trademarks retain their respective terms. See [third-party notices](THIRD_PARTY_NOTICES.md).
