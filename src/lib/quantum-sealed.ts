import {encode, fingerprint, openQuantum, quantumKeys, sealQuantum} from './quantum-capsule';
import {quantumSigningKeys, signQuantum, verifyQuantumSignature} from './quantum-signatures';
const format = 'encryptium-quantum-sealed-v1';
const utf8 = new TextEncoder();
function validateMessage(message: unknown): asserts message is string {
  if (typeof message !== 'string' || !message.length || utf8.encode(message).length > 512) throw new Error('Enter a message of 1 to 512 UTF-8 bytes.');
}
export async function sealSignedQuantum(recipient: string, message: string, signer: ReturnType<typeof quantumSigningKeys>) {
  validateMessage(message);
  // Bind the intended recipient inside the signature to reject re-encryption to another key.
  const publicKey = Uint8Array.from(atob(recipient.trim()), c => c.charCodeAt(0));
  if (publicKey.length !== 1184 || encode(publicKey) !== recipient.trim()) throw new Error('Invalid recipient public key.');
  const record = JSON.stringify({format, recipient: await fingerprint(publicKey), message});
  return sealQuantum(recipient, signQuantum(record, signer));
}
export async function openSignedQuantum(capsule: string, recipient: ReturnType<typeof quantumKeys>, expectedSigner: string) {
  if (!/^[a-fA-F0-9]{64}$/.test(expectedSigner.trim())) throw new Error('Enter the trusted sender fingerprint before decrypting.');
  const signed = await openQuantum(capsule, recipient);
  const record = JSON.parse(await verifyQuantumSignature(signed, expectedSigner));
  if (!record || record.format !== format || record.recipient !== await fingerprint(recipient.publicKey)) throw new Error('Signed message is not bound to this recipient or workspace.');
  validateMessage(record.message);
  return record.message as string;
}
