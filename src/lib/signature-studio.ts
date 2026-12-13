import { encryptMessage, decryptMessage } from './message-capsules';
const encoder=new TextEncoder();
const PREFIX='ENCRYPTIUM-SIGNED1.';
const BACKUP='ENCRYPTIUM-SIGNKEY1.';
const DOMAIN='Encryptium signed message v1\u0000';
export type SigningIdentity={privateKey:CryptoKey;publicKey:string;fingerprint:string};
export type VerifiedMessage={message:string;fingerprint:string;trustedKey:boolean};
function encode(bytes:Uint8Array){return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');}
function decode(value:string,max:number){if(!value||value.length>max||!/^[A-Za-z0-9_-]+$/.test(value)||value.length%4===1)throw new Error('Invalid signature package encoding.');return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0));}
async function fingerprint(publicKey:string){const bytes=decode(publicKey,43);if(bytes.length!==32)throw new Error('Invalid signing public key.');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('').match(/.{4}/g)!.join(' ');}
async function importIdentity(jwk:JsonWebKey):Promise<SigningIdentity>{
  if(jwk.kty!=='OKP'||jwk.crv!=='Ed25519'||!jwk.x||!jwk.d)throw new Error('Invalid signing-key backup.');
  const privateKey=await crypto.subtle.importKey('jwk',jwk,'Ed25519',false,['sign']);
  const publicKey=await crypto.subtle.importKey('raw',decode(jwk.x,43),'Ed25519',false,['verify']);
  const challenge=crypto.getRandomValues(new Uint8Array(32));const signature=await crypto.subtle.sign('Ed25519',privateKey,challenge);
  if(!await crypto.subtle.verify('Ed25519',publicKey,signature,challenge))throw new Error('Signing key pair does not match.');
  return{privateKey,publicKey:jwk.x,fingerprint:await fingerprint(jwk.x)};
}
export async function createSigningIdentity(password:string){
  if(password.length<12)throw new Error('Use a backup password of at least 12 characters.');
  const pair=await crypto.subtle.generateKey('Ed25519',true,['sign','verify']) as CryptoKeyPair;
  const jwk=await crypto.subtle.exportKey('jwk',pair.privateKey);
  const backup=BACKUP+await encryptMessage(JSON.stringify({version:1,kind:'encryptium-signing-key',key:jwk}),password);
  return{identity:await importIdentity(jwk),backup};
}
export async function restoreSigningIdentity(backup:string,password:string){
  const clean=backup.trim();if(clean.length>4000||!clean.startsWith(BACKUP))throw new Error('Paste an Elliptic Curve Labs signing-key backup.');
  const data=JSON.parse(await decryptMessage(clean.slice(BACKUP.length),password));
  if(data.version!==1||data.kind!=='encryptium-signing-key')throw new Error('Unsupported signing-key backup.');return importIdentity(data.key);
}
export async function signMessage(message:string,identity:SigningIdentity){
  const bytes=encoder.encode(message);if(!bytes.length||bytes.length>16384)throw new Error('Enter a message up to 16 KiB.');
  const encoded=encode(bytes);
  const signature=await crypto.subtle.sign('Ed25519',identity.privateKey,encoder.encode(DOMAIN+identity.publicKey+'.'+encoded));
  return PREFIX+identity.publicKey+'.'+encoded+'.'+encode(new Uint8Array(signature));
}
export async function verifySignedMessage(packageText:string,expectedFingerprint=''):Promise<VerifiedMessage>{
  const clean=packageText.trim();if(clean.length>22500||!clean.startsWith(PREFIX))throw new Error('Paste a complete Elliptic Curve Labs signed message.');
  const parts=clean.slice(PREFIX.length).split('.');if(parts.length!==3)throw new Error('Invalid signed message format.');
  const [publicKey,message,signature]=parts;const keyBytes=decode(publicKey,43),messageBytes=decode(message,21846),signatureBytes=decode(signature,86);
  if(keyBytes.length!==32||signatureBytes.length!==64||messageBytes.length>16384)throw new Error('Invalid signed message size.');
  const key=await crypto.subtle.importKey('raw',keyBytes,'Ed25519',false,['verify']);
  if(!await crypto.subtle.verify('Ed25519',key,signatureBytes,encoder.encode(DOMAIN+publicKey+'.'+message)))throw new Error('Signature failed. The message, public key or signature was changed.');
  const actual=await fingerprint(publicKey);const expected=expectedFingerprint.replace(/\s/g,'').toLowerCase();
  if(expected&&!/^[a-f0-9]{64}$/.test(expected))throw new Error('Expected fingerprint must contain all 64 hexadecimal characters.');
  if(expected&&expected!==actual.replaceAll(' ',''))throw new Error('Signature is valid for a different key. Expected fingerprint does not match.');
  return{message:new TextDecoder('utf-8',{fatal:true}).decode(messageBytes),fingerprint:actual,trustedKey:!!expected};
}
