const utf8=new TextEncoder();
export function hex(bytes:Uint8Array){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
function unhex(value:string){if(typeof value!=='string'||!/^[a-f0-9]{64}$/.test(value))throw new Error('Expected a 64-character SHA-256 digest.');return Uint8Array.from(value.match(/../g)!,b=>parseInt(b,16));}
async function hash(bytes:Uint8Array<ArrayBuffer>){return new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));}
function join(...parts:Uint8Array[]){const result=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let offset=0;for(const p of parts){result.set(p,offset);offset+=p.length;}return result;}
function messageBytes(message:string){if(typeof message!=='string'||!message.length||utf8.encode(message).length>16384)throw new Error('Enter a message up to 16 KiB.');}
async function commitmentHash(message:string,salt:string){messageBytes(message);unhex(salt);return hex(await hash(utf8.encode(JSON.stringify(['encryptium-commitment-v1',salt,message]))));}
export async function createCommitment(message:string){messageBytes(message);const salt=hex(crypto.getRandomValues(new Uint8Array(32)));return{commitment:await commitmentHash(message,salt),reveal:JSON.stringify({format:'encryptium-reveal-v1',message,salt},null,2)};}
export async function verifyCommitment(reveal:string,expected:string){if(reveal.length>120000)throw new Error('Reveal package is too large.');unhex(expected.trim().toLowerCase());const value=JSON.parse(reveal);if(value.format!=='encryptium-reveal-v1'||typeof value.message!=='string'||typeof value.salt!=='string')throw new Error('Invalid reveal package.');if(await commitmentHash(value.message,value.salt)!==expected.trim().toLowerCase())throw new Error('Commitment mismatch. This reveal does not match the expected digest.');return value.message as string;}
export type MerkleProof={format:'encryptium-merkle-v1';count:number;index:number;siblings:string[];root:string};
export type MerkleCollection={root:string;entries:{name:string;size:number;proof:MerkleProof}[]};
async function fileDigest(file:File){if(file.size>25*1024*1024)throw new Error('Each file must be at most 25 MiB.');return hash(new Uint8Array(await file.arrayBuffer()));}
async function leaf(file:File){return hash(join(new Uint8Array([0]),await fileDigest(file)));}
async function branch(left:Uint8Array,right:Uint8Array){return hash(join(new Uint8Array([1]),left,right));}
async function bindRoot(root:Uint8Array,count:number){const n=new Uint8Array(4);new DataView(n.buffer).setUint32(0,count);return hex(await hash(join(new Uint8Array([2]),n,root)));}
/** Elliptic Curve Labs format, not an RFC 9162/Certificate Transparency proof. Odd nodes duplicate; root binds count. */
export async function buildMerkleCollection(files:File[]):Promise<MerkleCollection>{
  if(files.length<1||files.length>32)throw new Error('Choose 1 to 32 files.');if(files.reduce((n,f)=>n+f.size,0)>100*1024*1024)throw new Error('Collection exceeds 100 MiB.');
  const leaves:Uint8Array<ArrayBuffer>[]=[];for(const file of files)leaves.push(await leaf(file));const levels=[leaves];
  while(levels.at(-1)!.length>1){const current=levels.at(-1)!;const next=[];for(let i=0;i<current.length;i+=2)next.push(await branch(current[i],current[i+1]??current[i]));levels.push(next);}
  const root=await bindRoot(levels.at(-1)![0],files.length);
  const entries=files.map((file,index)=>{let position=index;const siblings:string[]=[];for(let level=0;level<levels.length-1;level++){const nodes=levels[level];siblings.push(hex(nodes[position^1]??nodes[position]));position=Math.floor(position/2);}return{name:file.name,size:file.size,proof:{format:'encryptium-merkle-v1' as const,count:files.length,index,siblings,root}};});return{root,entries};
}
export async function verifyMerkleFile(file:File,proofText:string,expectedRoot:string){
  const expected=expectedRoot.trim().toLowerCase();unhex(expected);if(proofText.length>10000)throw new Error('Proof is too large.');const p=JSON.parse(proofText);
  if(p.format!=='encryptium-merkle-v1'||!Number.isInteger(p.count)||p.count<1||p.count>32||!Number.isInteger(p.index)||p.index<0||p.index>=p.count||!Array.isArray(p.siblings)||p.siblings.length!==Math.ceil(Math.log2(p.count))||p.root!==expected)throw new Error('Invalid proof or expected root mismatch.');
  let value=await leaf(file),position=p.index,width=p.count;
  for(const siblingHex of p.siblings){const sibling=unhex(siblingHex);if(position%2===0){if(position+1===width&&hex(value)!==siblingHex)throw new Error('Invalid odd-node proof.');value=await branch(value,sibling);}else value=await branch(sibling,value);position=Math.floor(position/2);width=Math.ceil(width/2);}
  if(await bindRoot(value,p.count)!==expected)throw new Error('File inclusion failed. File bytes or proof do not match the root.');return{index:p.index,count:p.count,root:expected};
}
export type EntropyKind='password'|'hex'|'base64url';
export function generateSecret(kind:EntropyKind,length:number){
  if(!Number.isInteger(length)||![16,24,32,64].includes(length))throw new Error('Choose a supported length.');
  const bytes=crypto.getRandomValues(new Uint8Array(length));
  if(kind==='password'){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';const value=Array.from(bytes,b=>alphabet[b&63]).join('');bytes.fill(0);return{value,bits:length*6,description:`${length} uniformly selected characters from a 64-character alphabet`};}
  if(kind==='hex'){const value=hex(bytes);bytes.fill(0);return{value,bits:length*8,description:`${length} random bytes encoded as hexadecimal`};}
  if(kind!=='base64url')throw new Error('Unsupported secret format.');const value=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');bytes.fill(0);return{value,bits:length*8,description:`${length} random bytes encoded as Base64URL`};
}
