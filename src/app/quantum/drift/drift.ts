import {ml_dsa65 as ml} from '@noble/post-quantum/ml-dsa.js'
const hex=(b:Uint8Array)=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('')
function decode(s:string,n:number){
 if(typeof s!=='string'||s.length!==2*n||!/^[0-9a-f]+$/.test(s))throw Error('Invalid proof encoding')
 return Uint8Array.from(s.match(/../g)!,x=>parseInt(x,16))
}
const hash=async(b:Uint8Array)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(b))))
const encode=(s:string)=>new TextEncoder().encode(s)

export const block=65536
const limit=128*1024*1024
async function scan(file:Blob){
 if(file.size>limit)throw Error('Choose a file up to 128 MiB.')
 const hashes:string[]=[]
 for(let start=0;start<file.size;start+=block)
  hashes.push(await hash(new Uint8Array(await file.slice(start,start+block).arrayBuffer())))
 return hashes
}
const message=(size:number,hashes:string[])=>encode(JSON.stringify(['ECL:file-drift:v1',block,size,hashes]))
export async function baseline(file:Blob){
 const hashes=await scan(file)
 const {publicKey,secretKey}=ml.keygen()
 try{
  const signature=ml.sign(message(file.size,hashes),secretKey)
  const raw=JSON.stringify({version:1,size:file.size,hashes,key:hex(publicKey),signature:hex(signature)})
  return {raw,fingerprint:await hash(publicKey)}
 }finally{secretKey.fill(0)}
}
export async function compare(file:Blob,raw:string,pin=''){
 if(raw.length>160000)throw Error('Manifest too large.')
 const {version,size,hashes,key,signature}=JSON.parse(raw)
 if(version!==1||!Number.isSafeInteger(size)||size<0||size>limit||!Array.isArray(hashes)||hashes.length!==Math.ceil(size/block)||hashes.some(x=>typeof x!=='string'||!/^[a-f0-9]{64}$/.test(x)))throw Error('Invalid manifest.')
 const pk=decode(key,1952),fingerprint=await hash(pk)
 if(pin.trim()&&pin.trim().toLowerCase()!==fingerprint)throw Error('Unexpected signer fingerprint.')
 if(!ml.verify(decode(signature,3309),message(size,hashes),pk))throw Error('Invalid manifest signature.')
 const current=await scan(file)
 const states=Array.from({length:Math.max(hashes.length,current.length)},(_,i):"same"|"changed"|"added"|"removed"=>
  i>=hashes.length?'added':i>=current.length?'removed':hashes[i]===current[i]?'same':'changed')
 return {states,fingerprint,size:Number(size),actual:file.size,pinned:!!pin.trim(),match:size===file.size&&states.every(s=>s==='same')}
}