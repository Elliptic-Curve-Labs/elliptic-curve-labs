import {ml_kem768} from '@noble/post-quantum/ml-kem.js';
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
export type QuantumKeyPair={publicKey:Uint8Array<ArrayBuffer>;secretKey:Uint8Array<ArrayBuffer>};
export type QuantumKeyKind='ML-KEM-768'|'ML-DSA-65';
const format='encryptium-quantum-backup-v1',iterations=600000,utf8=new TextEncoder();
function b64(x:Uint8Array){return btoa(String.fromCharCode(...x));}
function bytes(x:unknown,n?:number){if(typeof x!=='string'||x.length>20000||!/^[A-Za-z0-9+/]*={0,2}$/.test(x))throw new Error('Invalid backup encoding.');const b=Uint8Array.from(atob(x),c=>c.charCodeAt(0));if(b64(b)!==x||(n!==undefined&&b.length!==n))throw new Error('Invalid backup length.');return b;}
function algorithm(kind:QuantumKeyKind){if(kind==='ML-KEM-768')return ml_kem768;if(kind==='ML-DSA-65')return ml_dsa65;throw new Error('Unsupported key type.');}
function aad(kind:QuantumKeyKind){return utf8.encode(JSON.stringify([format,kind,iterations]));}
async function derive(password:string,salt:Uint8Array){if(password.length<16||password.length>256)throw new Error('Use a passphrase of 16–256 characters.');const raw=utf8.encode(password);try{const base=await crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveKey']);return await crypto.subtle.deriveKey({name:'PBKDF2',salt:new Uint8Array(salt),iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}finally{raw.fill(0);}}
export async function backupQuantumKey(keys:QuantumKeyPair,kind:QuantumKeyKind,password:string){
 const alg=algorithm(kind);if(keys.secretKey.length!==alg.lengths.secretKey)throw new Error('Key type mismatch.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await derive(password,salt);
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(kind)},key,new Uint8Array(keys.secretKey));
 return JSON.stringify({format,kind,kdf:'PBKDF2-SHA-256',iterations,salt:b64(salt),iv:b64(iv),encrypted:b64(new Uint8Array(cipher))},null,2);
}
export async function restoreQuantumKey(text:string,kind:QuantumKeyKind,password:string):Promise<QuantumKeyPair>{
 if(text.length>16000)throw new Error('Backup exceeds the size limit.');const p=JSON.parse(text);const alg=algorithm(kind);
 if(!p||p.format!==format||p.kind!==kind||p.kdf!=='PBKDF2-SHA-256'||p.iterations!==iterations)throw new Error('Backup format or key type does not match this workspace.');
 const salt=bytes(p.salt,16),iv=bytes(p.iv,12),encrypted=bytes(p.encrypted,(kind==='ML-KEM-768'?2400:4032)+16);const key=await derive(password,salt);
 let secret:Uint8Array<ArrayBuffer>;try{secret=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(kind)},key,encrypted));}catch{throw new Error('Cannot unlock backup. Check the passphrase and file integrity.');}
 try{const publicKey=new Uint8Array(alg.getPublicKey(secret));if(kind==='ML-KEM-768'){const challenge=ml_kem768.encapsulate(publicKey);const recovered=ml_kem768.decapsulate(challenge.cipherText,secret);const ok=b64(recovered)===b64(challenge.sharedSecret);recovered.fill(0);challenge.sharedSecret.fill(0);if(!ok)throw new Error('Invalid recipient key.');}else{const msg=utf8.encode(format);if(!ml_dsa65.verify(ml_dsa65.sign(msg,secret),msg,publicKey))throw new Error('Invalid signing key.');}return{secretKey:secret,publicKey};}catch{secret.fill(0);throw new Error('Backup contains an invalid key.');}
}
