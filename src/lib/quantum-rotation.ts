import {quantumSigningKeys,signingFingerprint,signQuantum,verifyQuantumSignature} from './quantum-signatures';
const format='encryptium-quantum-rotation-v1';
type Keys=ReturnType<typeof quantumSigningKeys>;
export async function createQuantumRotation(previous:Keys,next:Keys){
 const from=await signingFingerprint(previous.publicKey),to=await signingFingerprint(next.publicKey);
 if(from===to)throw new Error('Choose two different signing keys.');
 const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const record=JSON.stringify({format,from,to,id});
 return JSON.stringify({format,authorization:signQuantum(record,previous),acceptance:signQuantum(record,next)},null,2);
}
export async function verifyQuantumRotation(text:string,trustedPrevious:string){
 if(text.length>40000)throw new Error('Handover package exceeds 40,000 characters.');
 const p=JSON.parse(text);
 if(!p||p.format!==format||typeof p.authorization!=='string'||typeof p.acceptance!=='string')throw new Error('Invalid key handover package.');
 const authorization=await verifyQuantumSignature(p.authorization,trustedPrevious);
 const record=JSON.parse(authorization);
 if(!record||record.format!==format||record.from!==trustedPrevious.trim().toLowerCase()||typeof record.to!=='string'||!/^[a-f0-9]{64}$/.test(record.to)||record.from===record.to||typeof record.id!=='string'||!/^[a-f0-9]{32}$/.test(record.id))throw new Error('Invalid key handover record.');
 if(await verifyQuantumSignature(p.acceptance,record.to)!==authorization)throw new Error('The two keys did not sign the same handover.');
 return {previous:record.from as string,next:record.to as string,id:record.id as string};
}
