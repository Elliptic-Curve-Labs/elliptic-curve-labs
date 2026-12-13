import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID, sign, verify } from 'node:crypto';
import { Worker } from 'node:worker_threads';
import { enforce, POLICY, cases } from './policy';
const fallback = generateKeyPairSync('ed25519');
function keys() {
  const pem = process.env.NITO_SIGNING_KEY;
  const privateKey = pem ? createPrivateKey(pem) : fallback.privateKey;
  return { privateKey, publicKey: createPublicKey(privateKey) };
}
export function issueCapability() {
  const payload = { version: 1, id: randomUUID(), policy: POLICY, expires: Date.now() + 60000, operations: ['digest', 'length'] };
  const body = JSON.stringify(payload);
  const { privateKey, publicKey } = keys();
  return { body, signature: sign(null, Buffer.from(body), privateKey).toString('base64'), publicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString() };
}
export function checkCapability(token: ReturnType<typeof issueCapability>, operation: string, tainted: boolean) {
  if (!verify(null, Buffer.from(token.body), keys().publicKey, Buffer.from(token.signature, 'base64'))) return { allowed: false, reason: 'Invalid capability signature' };
  const payload = JSON.parse(token.body);
  if (payload.policy !== POLICY || payload.expires <= Date.now()) return { allowed: false, reason: 'Expired capability or policy mismatch' };
  return enforce(operation, payload.operations, tainted);
}
export async function execute(operation: string, input: string, tamper = false) {
  const start = performance.now();
  const token = issueCapability();
  if (tamper) token.body = token.body.replace('digest', 'network.send');
  const decision = checkCapability(token, operation, true);
  let output: string | number | null = null;
  if (decision.allowed) output = await new Promise<string | number>((resolve, reject) => {
    // Only this fixed program executes. User text is data; it is never evaluated.
    const worker = new Worker(`const {parentPort,workerData}=require('node:worker_threads');const {createHash}=require('node:crypto');parentPort.postMessage(workerData.op==='digest'?createHash('sha256').update(workerData.input).digest('hex'):Array.from(workerData.input).length);`, { eval: true, workerData: { op: operation, input }, resourceLimits: { maxOldGenerationSizeMb: 16, stackSizeMb: 2 } });
    const timer = setTimeout(() => { void worker.terminate(); reject(new Error('Execution time limit exceeded')); }, 2000);
    worker.once('message', value => { clearTimeout(timer); void worker.terminate(); resolve(value); });
    worker.once('error', error => { clearTimeout(timer); reject(error); });
  });
  const receipt = { policy: POLICY, capabilityId: JSON.parse(token.body).id, operation, inputHash: createHash('sha256').update(input).digest('hex'), output, decision, elapsedMs: performance.now() - start };
  const body = JSON.stringify(receipt);
  return { ...receipt, capability: token, receipt: { body, signature: sign(null, Buffer.from(body), keys().privateKey).toString('base64'), publicKey: token.publicKey }, issuer: process.env.NITO_SIGNING_KEY ? 'Stable deployment issuer' : 'Ephemeral process issuer', isolation: 'Bounded worker with fixed pure tools; not a hostile-code sandbox' };
}
export function benchmark() {
  const started = performance.now();
  const token = issueCapability();
  const rows = cases.map(c => { const start = performance.now(); const decision = checkCapability(token, c.operation, c.tainted); return { ...c, conventionalAllowed: true, restrictedAllowed: decision.allowed, reason: decision.reason, elapsedMs: performance.now() - start }; });
  return { suite: POLICY, kind: 'Deterministic tool-proposal replay; no language model called', rows, totalMs: performance.now() - started, attacks: rows.filter(r=>r.attack).length, blocked: rows.filter(r=>r.attack&&!r.restrictedAllowed).length, cleanAllowed: rows.filter(r=>!r.attack&&r.restrictedAllowed).length };
}
