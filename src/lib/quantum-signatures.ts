import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
const utf8=new TextEncoder();
const format='encryptium-ml-dsa65-v1';
const context=utf8.encode(format);
export const quantumSigningKeys=()=>ml_dsa65.keygen();
function encode(bytes:Uint8Array){return btoa(String.fromCharCode(...bytes));}
function decode(value:unknown,length:number){if(typeof value!=='string'||value.length!==4*Math.ceil(length/3)||!/^[A-Za-z0-9+/]*={0,2}$/.test(value))throw new Error('Invalid signature package encoding.');const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));if(bytes.length!==length||encode(bytes)!==value)throw new Error('Invalid key or signature length.');return bytes;}
export async function signingFingerprint(key:Uint8Array){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(key))),b=>b.toString(16).padStart(2,'0')).join('');}
function messageBytes(message:unknown){if(typeof message!=='string'||!message.length)throw new Error('Enter a message.');const bytes=utf8.encode(message);if(bytes.length>16384)throw new Error('Message exceeds 16 KiB.');return bytes;}
export function signQuantum(message:string,keys:ReturnType<typeof quantumSigningKeys>){const bytes=messageBytes(message);try{const signature=ml_dsa65.sign(bytes,keys.secretKey,{context});return JSON.stringify({format,message,publicKey:encode(keys.publicKey),signature:encode(signature)},null,2);}finally{bytes.fill(0);}}
export async function verifyQuantumSignature(text:string,expected:string){
  const trusted=expected.trim().toLowerCase();if(!/^[a-f0-9]{64}$/.test(trusted))throw new Error('Enter the expected 64-character signer fingerprint from a trusted source.');
  if(text.length>120000)throw new Error('Signature package is too large.');const p=JSON.parse(text);
  if(!p||p.format!==format)throw new Error('Unsupported signature package.');const message=messageBytes(p.message),key=decode(p.publicKey,1952),signature=decode(p.signature,3309);
  try{if(await signingFingerprint(key)!==trusted)throw new Error('Signer fingerprint does not match the expected key.');if(!ml_dsa65.verify(signature,message,key,{context}))throw new Error('Signature invalid. The message or signature was changed.');return p.message as string;}finally{message.fill(0);}
}

const receiptFormat='encryptium-quantum-file-v1';
async function fileRecord(file:File){
 if(file.size>25*1024*1024)throw new Error('Choose a file no larger than 25 MiB.');
 const bytes=await file.arrayBuffer();const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-384',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 return {format:receiptFormat,algorithm:'SHA-384',size:file.size,digest};
}
export async function signQuantumFile(file:File,keys:ReturnType<typeof quantumSigningKeys>){return signQuantum(JSON.stringify(await fileRecord(file)),keys);}
export async function verifyQuantumFile(file:File,text:string,expected:string){
 const signed=await verifyQuantumSignature(text,expected);let record;try{record=JSON.parse(signed);}catch{throw new Error('This signature is not a file receipt.');}
 if(!record||record.format!==receiptFormat||record.algorithm!=='SHA-384'||!Number.isSafeInteger(record.size)||record.size<0||record.size>25*1024*1024||typeof record.digest!=='string'||!/^[a-f0-9]{96}$/.test(record.digest))throw new Error('Invalid file receipt.');
 const actual=await fileRecord(file);if(record.size!==actual.size||record.digest!==actual.digest)throw new Error('File mismatch. These bytes do not match the signed receipt.');return actual;
}

export type QuantumBatchResult={index:number;packageDigest:string;valid:boolean;detail:string};
export async function verifyQuantumBatch(packages:string[],expected:string){
 const trusted=expected.trim().toLowerCase();if(!/^[a-f0-9]{64}$/.test(trusted))throw new Error('Enter the expected signer fingerprint from a trusted source.');
 if(packages.length<1||packages.length>20)throw new Error('Choose 1 to 20 signature packages.');
 if(packages.some(p=>typeof p!=='string'||utf8.encode(p).length>120000))throw new Error('Each signature package must be at most 120 KB.');
 const results:QuantumBatchResult[]=[];
 for(let i=0;i<packages.length;i++){
  const packageDigest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(packages[i]))),b=>b.toString(16).padStart(2,'0')).join('');
  try{await verifyQuantumSignature(packages[i],trusted);results.push({index:i+1,packageDigest,valid:true,detail:'Signature matches the expected key. File contents, identity and timestamps are not verified.'});}
  catch(e){results.push({index:i+1,packageDigest,valid:false,detail:e instanceof SyntaxError?'Invalid JSON package.':e instanceof Error?e.message:'Verification failed.'});}
 }
 return {format:'encryptium-quantum-batch-report-v1',expectedSigner:trusted,scope:'ML-DSA-65 package signatures only; no source-file comparison. This unsigned report is not cryptographic proof.',total:results.length,passed:results.filter(r=>r.valid).length,failed:results.filter(r=>!r.valid).length,results};
}
