import { inspectPublicCard, type RecipientIdentity } from './recipient-keys';
const LIMIT=25*1024*1024;
const MAGIC=new TextEncoder().encode('ERECFILE01');
const HEADER=438; // magic(10), recipient SHA-256(32), nonce(12), RSA wrapped key(384)
const label=new TextEncoder().encode('Encryptium recipient file v1');
function fingerprintBytes(fingerprint:string){return Uint8Array.from(fingerprint.replaceAll(' ','').match(/../g)!,x=>parseInt(x,16));}
export async function encryptRecipientFile(file:File,card:string):Promise<Blob>{
  if(file.size>LIMIT)throw new Error('Choose a file up to 25 MiB.');
  const recipient=await inspectPublicCard(card);
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
  const raw=new Uint8Array(await crypto.subtle.exportKey('raw',key));
  const metadata=new TextEncoder().encode(JSON.stringify({name:file.name}));
  if(metadata.length>4096)throw new Error('File name is too long.');
  const data=new Uint8Array(4+metadata.length+file.size);
  try{
    const header=new Uint8Array(HEADER);header.set(MAGIC);header.set(fingerprintBytes(recipient.fingerprint),10);header.set(crypto.getRandomValues(new Uint8Array(12)),42);
    header.set(new Uint8Array(await crypto.subtle.encrypt({name:'RSA-OAEP',label},recipient.key,raw)),54);
    new DataView(data.buffer).setUint32(0,metadata.length);data.set(metadata,4);data.set(new Uint8Array(await file.arrayBuffer()),4+metadata.length);
    const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv:header.slice(42,54),additionalData:header},key,data);
    return new Blob([header,encrypted],{type:'application/octet-stream'});
  }finally{raw.fill(0);data.fill(0);}
}
export async function decryptRecipientFile(file:File,identity:RecipientIdentity):Promise<{blob:Blob;name:string}>{
  if(file.size<HEADER+20 || file.size>LIMIT+HEADER+4116)throw new Error('Invalid recipient file or file exceeds 25 MiB.');
  const bytes=new Uint8Array(await file.arrayBuffer());const header=bytes.slice(0,HEADER);
  if(!MAGIC.every((b,i)=>header[i]===b))throw new Error('Choose an Elliptic Curve Labs recipient file (.encryptium-recipient).');
  if(!fingerprintBytes(identity.fingerprint).every((b,i)=>header[i+10]===b))throw new Error('This file is addressed to a different recipient key.');
  let raw:Uint8Array<ArrayBuffer>|undefined;let plain:Uint8Array<ArrayBuffer>|undefined;
  try{
    raw=new Uint8Array(await crypto.subtle.decrypt({name:'RSA-OAEP',label},identity.privateKey,header.slice(54)));
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:header.slice(42,54),additionalData:header},key,bytes.slice(HEADER)));
    const length=new DataView(plain.buffer).getUint32(0);
    if(length>4096 || length+4>plain.length)throw new Error('Invalid metadata.');
    const metadata=JSON.parse(new TextDecoder().decode(plain.slice(4,4+length)));
    if(typeof metadata.name!=='string')throw new Error('Invalid file name.');
    return {blob:new Blob([plain.slice(4+length)],{type:'application/octet-stream'}),name:metadata.name.replace(/[\\/\u0000-\u001f\u007f]/g,'_').slice(0,240)||'decrypted-file'};
  }catch{throw new Error('Unable to unlock: incorrect key, altered file or invalid contents.');}
  finally{raw?.fill(0);plain?.fill(0);}
}
