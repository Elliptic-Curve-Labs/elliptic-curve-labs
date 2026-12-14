import {ml_dsa65 as ml} from '@noble/post-quantum/ml-dsa.js'
const hex=(b:Uint8Array)=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('')
function decode(s:string,n:number){
 if(typeof s!=='string'||s.length!==2*n||!/^[0-9a-f]+$/.test(s))throw Error('Invalid proof encoding')
 return Uint8Array.from(s.match(/../g)!,x=>parseInt(x,16))
}
const hash=async(b:Uint8Array)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(b))))
const encode=(s:string)=>new TextEncoder().encode(s)
const leaf=async(f:Blob)=>hash(encode('ECL:leaf:v1:'+await hash(new Uint8Array(await f.arrayBuffer()))))
const parent=(l:string,r:string)=>hash(encode('ECL:node:v1:'+l+r))
const payload=(count:number,root:string)=>encode('ECL:ML-DSA-65:v1:'+count+':'+root)
export async function seal(files:Blob[]){
 const count=files.length
 if(count<2||count>64||files.some(f=>f.size>32*1024*1024))throw Error('Choose 2–64 files, each up to 32 MiB.')
 let level:string[]=[]
 for(const file of files)level.push(await leaf(file))
 const paths=files.map(()=>[] as string[])
 for(let stride=1;level.length>1;stride*=2){
  paths.forEach((p,i)=>{const j=Math.floor(i/stride);p.push(level[j^1]??level[j])})
  const next:string[]=[]
  for(let i=0;i<level.length;i+=2)next.push(await parent(level[i],level[i+1]??level[i]))
  level=next
 }
 const root=level[0],{secretKey,publicKey}=ml.keygen()
 try{
  const signature=ml.sign(payload(count,root),secretKey)
  const fingerprint=await hash(publicKey)
  return {fingerprint,root,proofs:paths.map((path,index)=>JSON.stringify({version:1,count,index,path,root,key:hex(publicKey),signature:hex(signature)}))}
 }finally{secretKey.fill(0)}
}
export async function verify(file:Blob,json:string,pin:string){
 if(file.size>32*1024*1024||json.length>16000)throw Error('Input exceeds size limit.')
 const {version,count,index,path,root,key,signature}=JSON.parse(json)
 if(version!==1||!Number.isInteger(count)||count<2||count>64||!Number.isInteger(index)||index<0||index>=count||!Array.isArray(path)||path.length!==Math.ceil(Math.log2(count)))throw Error('Invalid receipt.')
 const pk=decode(key,1952), fingerprint=await hash(pk)
 if(pin.trim()&&fingerprint!==pin.trim().toLowerCase())throw Error('Signing key does not match the expected fingerprint.')
 let node=await leaf(file),i=index,width=count
 for(const sibling of path){
  decode(sibling,32)
  if((i^1)>=width&&node!==sibling)throw Error('Invalid branch.')
  node=i%2?await parent(sibling,node):await parent(node,sibling)
  i=Math.floor(i/2);width=Math.ceil(width/2)
 }
 if(node!==root||!ml.verify(decode(signature,3309),payload(count,node),pk))throw Error('File, path or signature mismatch.')
 return {fingerprint,root,count,index}
}
