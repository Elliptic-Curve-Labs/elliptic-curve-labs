import {fingerprint, quantumKeys} from './quantum-capsule';
import {openSignedQuantum} from './quantum-sealed';
import {quantumSigningKeys, signQuantum, verifyQuantumSignature} from './quantum-signatures';
const format='encryptium-quantum-ack-v1';
export async function capsuleDigest(capsule:string){
 if(!capsule||capsule.length>30000)throw new Error('Provide the original sealed package, up to 30,000 characters.');
 const bytes=new TextEncoder().encode(capsule);
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-384',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function acknowledgeQuantum(capsule:string,recipient:ReturnType<typeof quantumKeys>,sender:string,signer:ReturnType<typeof quantumSigningKeys>){
 await openSignedQuantum(capsule,recipient,sender);
 return signQuantum(JSON.stringify({format,claim:'opened-and-verified',capsuleDigest:await capsuleDigest(capsule),sender:sender.trim().toLowerCase(),recipient:await fingerprint(recipient.publicKey)}),signer);
}
export async function verifyQuantumAck(receipt:string,capsule:string,expectedAcknowledgementKey:string){
 const record=JSON.parse(await verifyQuantumSignature(receipt,expectedAcknowledgementKey));
 if(!record||record.format!==format||record.claim!=='opened-and-verified'||typeof record.sender!=='string'||!/^[a-f0-9]{64}$/.test(record.sender)||typeof record.recipient!=='string'||!/^[a-f0-9]{64}$/.test(record.recipient))throw new Error('Not a valid quantum acknowledgement.');
 if(record.capsuleDigest!==await capsuleDigest(capsule))throw new Error('Receipt does not match the exact original package. Preserve its formatting.');
 const original=JSON.parse(capsule);
 if(!original||original.format!=='encryptium-quantum-v1'||original.recipient!==record.recipient)throw new Error('Recipient binding mismatch.');
 return {digest:record.capsuleDigest as string,sender:record.sender as string,recipient:record.recipient as string};
}
