import { signMessage,verifySignedMessage,type SigningIdentity } from './signature-studio';
import { inspectPublicCard,sealForRecipient,openRecipientCapsule,type RecipientIdentity } from './recipient-keys';
export async function sealSignedMessage(message:string,recipientCard:string,signer:SigningIdentity){
  if(!message || new TextEncoder().encode(message).length>8192)throw new Error('Enter a message up to 8 KiB.');
  const recipient=await inspectPublicCard(recipientCard);
  const signed=await signMessage(JSON.stringify({kind:'encryptium-signed-recipient',version:1,to:recipient.fingerprint,message}),signer);
  if(new TextEncoder().encode(signed).length>16384)throw new Error('Encoded message is too large. Shorten the message.');
  return sealForRecipient(signed,recipientCard);
}
export async function openSignedMessage(capsule:string,recipient:RecipientIdentity,expectedSigner:string){
  if(!expectedSigner.trim())throw new Error('Enter the expected signer fingerprint from a trusted source.');
  const signed=await openRecipientCapsule(capsule,recipient);
  const verified=await verifySignedMessage(signed,expectedSigner);
  const content=JSON.parse(verified.message);
  if(content.kind!=='encryptium-signed-recipient'||content.version!==1||content.to!==recipient.fingerprint||typeof content.message!=='string')throw new Error('Invalid signed recipient message.');
  return{message:content.message,fingerprint:verified.fingerprint};
}
async function fileHash(file:File){
  if(file.size>25*1024*1024)throw new Error('Choose a file up to 25 MiB.');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function createFileReceipt(file:File,identity:SigningIdentity){
  const hash=await fileHash(file);
  return signMessage(JSON.stringify({kind:'encryptium-file-receipt',version:1,algorithm:'SHA-256',name:file.name,size:file.size,hash}),identity);
}
export async function verifyFileReceipt(file:File,receipt:string,expectedSigner:string){
  if(!expectedSigner.trim())throw new Error('Enter the expected signer fingerprint from a trusted source.');
  const verified=await verifySignedMessage(receipt,expectedSigner);const content=JSON.parse(verified.message);
  if(content.kind!=='encryptium-file-receipt'||content.version!==1||content.algorithm!=='SHA-256'||typeof content.name!=='string'||!Number.isSafeInteger(content.size)||content.size<0||typeof content.hash!=='string'||!/^[a-f0-9]{64}$/.test(content.hash))throw new Error('Not a supported signed file receipt.');
  if(file.size!==content.size||await fileHash(file)!==content.hash)throw new Error('File mismatch. These bytes do not match the signed receipt.');
  return{fingerprint:verified.fingerprint,hash:content.hash,originalName:content.name,nameMatches:file.name===content.name,size:content.size};
}
export type BatchResult={index:number;valid:boolean;fingerprint?:string;expectedKeyMatched?:boolean;error?:string};
export async function verifySignatureBatch(text:string,expectedSigner=''):Promise<BatchResult[]>{
  if(text.length>450020)throw new Error('Batch exceeds the size limit.');
  const lines=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if(!lines.length||lines.length>20)throw new Error('Paste 1 to 20 packages, one per line.');
  const results:BatchResult[]=[];
  for(const [index,line] of lines.entries()){
    try{const result=await verifySignedMessage(line,expectedSigner);results.push({index:index+1,valid:true,fingerprint:result.fingerprint,expectedKeyMatched:result.trustedKey});}
    catch(e){results.push({index:index+1,valid:false,error:e instanceof Error?e.message:'Verification failed.'});}
  }
  return results;
}
