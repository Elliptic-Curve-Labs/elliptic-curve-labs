import { encryptMessage, decryptMessage } from './message-capsules';
const encoder = new TextEncoder();
const PUBLIC_PREFIX = 'ENCRYPTIUM-PUB1.';
const SEALED_PREFIX = 'ENCRYPTIUM-SEALED1.';
const BACKUP_PREFIX = 'ENCRYPTIUM-KEYBACKUP1.';
const label = encoder.encode('Encryptium recipient capsule v1');
export type RecipientIdentity = { privateKey: CryptoKey; publicCard: string; fingerprint: string };
function encode(bytes: Uint8Array): string { return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, ''); }
function decode(value: string, max: number): Uint8Array<ArrayBuffer> {
  if (!value || value.length > max || !/^[A-Za-z0-9_-]+$/.test(value) || value.length % 4 === 1) throw new Error('Invalid encrypted data format.');
  return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0));
}
async function fingerprint(bytes: Uint8Array<ArrayBuffer>) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)), b=>b.toString(16).padStart(2,'0')).join('').match(/.{4}/g)!.join(' '); }
export async function inspectPublicCard(card: string) {
  const clean=card.trim();
  if (!clean.startsWith(PUBLIC_PREFIX)) throw new Error('Paste an Elliptic Curve Labs public key card.');
  const bytes=decode(clean.slice(PUBLIC_PREFIX.length),1000);
  const key=await crypto.subtle.importKey('spki',bytes,{name:'RSA-OAEP',hash:'SHA-256'},true,['encrypt']);
  const algorithm=key.algorithm as RsaHashedKeyAlgorithm;
  if (algorithm.modulusLength !== 3072 || encode(algorithm.publicExponent) !== 'AQAB') throw new Error('Unsupported recipient key.');
  const canonical=new Uint8Array(await crypto.subtle.exportKey('spki',key));
  return {key, fingerprint:await fingerprint(canonical), publicCard:PUBLIC_PREFIX+encode(canonical)};
}
async function identityFromJwk(jwk: JsonWebKey): Promise<RecipientIdentity> {
  if(jwk.kty!=='RSA' || !jwk.d || !jwk.n || !jwk.e) throw new Error('Invalid private key backup.');
  const privateKey=await crypto.subtle.importKey('jwk',jwk,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  const pub=await crypto.subtle.importKey('jwk',{kty:'RSA',n:jwk.n,e:jwk.e},{name:'RSA-OAEP',hash:'SHA-256'},true,['encrypt']);
  const card=PUBLIC_PREFIX+encode(new Uint8Array(await crypto.subtle.exportKey('spki',pub)));
  const inspected=await inspectPublicCard(card);
  const challenge=crypto.getRandomValues(new Uint8Array(32));
  const sealed=await crypto.subtle.encrypt({name:'RSA-OAEP',label},pub,challenge);
  const opened=new Uint8Array(await crypto.subtle.decrypt({name:'RSA-OAEP',label},privateKey,sealed));
  if(!challenge.every((b,i)=>opened[i]===b)) throw new Error('Key pair does not match.');
  return {privateKey,publicCard:card,fingerprint:inspected.fingerprint};
}
export async function createRecipientIdentity(password: string) {
  if(password.length<12) throw new Error('Use a backup password of at least 12 characters.');
  const pair=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
  const jwk=await crypto.subtle.exportKey('jwk',pair.privateKey);
  const backup=BACKUP_PREFIX+await encryptMessage(JSON.stringify({version:1,kind:'encryptium-recipient-key',key:jwk}),password);
  return {identity:await identityFromJwk(jwk),backup};
}
export async function restoreRecipientIdentity(backup: string,password: string) {
  const clean=backup.trim();
  if(clean.length>12000 || !clean.startsWith(BACKUP_PREFIX)) throw new Error('Paste a valid Elliptic Curve Labs encrypted key backup.');
  const value=JSON.parse(await decryptMessage(clean.slice(BACKUP_PREFIX.length),password));
  if(value.version!==1 || value.kind!=='encryptium-recipient-key') throw new Error('Unsupported key backup.');
  return identityFromJwk(value.key);
}
export async function sealForRecipient(message: string,card: string) {
  const data=encoder.encode(message);
  if(!data.length || data.length>16384) throw new Error('Enter a message up to 16 KiB.');
  const recipient=await inspectPublicCard(card);
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
  const raw=new Uint8Array(await crypto.subtle.exportKey('raw',key));
  try {
    const wrapped=new Uint8Array(await crypto.subtle.encrypt({name:'RSA-OAEP',label},recipient.key,raw));
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const header=encoder.encode(JSON.stringify({v:1,to:recipient.fingerprint,key:encode(wrapped),iv:encode(iv)}));
    const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:header},key,data);
    return SEALED_PREFIX+encode(header)+'.'+encode(new Uint8Array(encrypted));
  } finally {raw.fill(0);data.fill(0);}
}
export async function openRecipientCapsule(capsule: string,identity: RecipientIdentity) {
  const clean=capsule.trim();
  if(clean.length>25000 || !clean.startsWith(SEALED_PREFIX)) throw new Error('Paste an Elliptic Curve Labs recipient capsule.');
  const parts=clean.slice(SEALED_PREFIX.length).split('.');
  if(parts.length!==2) throw new Error('Invalid recipient capsule.');
  const header=decode(parts[0],2000);const meta=JSON.parse(new TextDecoder().decode(header));
  if(meta.v!==1 || meta.to!==identity.fingerprint) throw new Error('This capsule is for a different recipient key.');
  if(typeof meta.key!=='string' || typeof meta.iv!=='string') throw new Error('Invalid capsule header.');
  const wrapped=decode(meta.key,512),iv=decode(meta.iv,16),cipher=decode(parts[1],22000);
  if(wrapped.length!==384 || iv.length!==12 || cipher.length<=16 || cipher.length>16400) throw new Error('Invalid capsule size.');
  let raw: Uint8Array<ArrayBuffer> | undefined;
  try {
    raw=new Uint8Array(await crypto.subtle.decrypt({name:'RSA-OAEP',label},identity.privateKey,wrapped));
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    const plaintext=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:header},key,cipher));
    try{return new TextDecoder('utf-8',{fatal:true}).decode(plaintext);}finally{plaintext.fill(0);}
  } catch {throw new Error('Unable to unlock: incorrect key or altered capsule.');}
  finally{raw?.fill(0);}
}
