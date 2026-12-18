import {block,compare} from '../drift/drift'

export async function rescue(copies:Blob[],manifest:string,pin:string){
 if(copies.length<2||copies.length>8)throw Error('Choose 2–8 copies.')
 if(copies.some(f=>f.size>128*1024*1024))throw Error('Each copy must be 128 MiB or smaller.')
 const first=await compare(copies[0],manifest,pin)
 const sources=Array<number>(Math.ceil(first.size/block)).fill(-1)
 for(const [i,copy] of copies.entries()){
  const report=i===0?first:await compare(copy,manifest,pin)
  for(let j=0;j<sources.length;j++){
   if(sources[j]===-1&&report.states[j]==='same')sources[j]=i
  }
  if(!sources.includes(-1))break
 }
 const missing=sources.flatMap((s,i)=>s===-1?[i+1]:[])
 const info={sources,missing,size:first.size,fingerprint:first.fingerprint,pinned:first.pinned}
 if(missing.length)return {...info,file:null}
 const file=new Blob(sources.map((s,i)=>copies[s].slice(i*block,Math.min(first.size,(i+1)*block))),{type:'application/octet-stream'})
 if(!(await compare(file,manifest,first.fingerprint)).match)throw Error('Final verification failed.')
 return {...info,file}
}

export async function demo(shared=false){
 const data=new Uint8Array(32*block)
 for(let i=0;i<32;i++)data.fill(i,i*block,(i+1)*block)
 const {baseline}=await import('../drift/drift')
 const signed=await baseline(new Blob([data]))
 const copies=[0,1].map(k=>{
  const copy=data.slice()
  for(let i=k;i<32;i+=2)copy[block*i]^=1
  if(shared)copy[block*11]=255
  return new Blob([copy])
 })
 return rescue(copies,signed.raw,signed.fingerprint)
}