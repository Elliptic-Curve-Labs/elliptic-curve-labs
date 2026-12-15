import {seal,verify} from '../seal/seal'
const pack=(line:string,salt:string)=>new Blob([JSON.stringify(['ECL:line:v1',salt,line])])
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
export async function signDocument(text:string){
 const lines=text.replace(/\r\n?/g,'\n').split('\n')
 if(lines.length<2||lines.length>64||lines.some(l=>l.length>2048||!l.trim()))throw Error('Enter 2–64 nonempty lines of up to 2,048 characters each.')
 const salts=lines.map(random)
 const signed=await seal(lines.map((l,i)=>pack(l,salts[i])))
 return {lines,root:signed.root,fingerprint:signed.fingerprint,exportProof(indices:number[]){
  if(!indices.length)throw Error('Select at least one line.')
  return JSON.stringify({format:'ECL-Reveal-1',items:indices.map(i=>({line:lines[i],salt:salts[i],proof:signed.proofs[i]}))})
 }}
}
export async function checkProof(raw:string,pin:string){
 if(raw.length>2000000)throw Error('Receipt too large.')
 const {format,items}=JSON.parse(raw)
 if(format!=='ECL-Reveal-1'||!Array.isArray(items)||!items.length||items.length>64)throw Error('Invalid receipt.')
 const rows:{line:string,index:number}[]=[]
 let root='',fingerprint='',count=0
 for(const {line,salt,proof} of items){
  if(typeof line!=='string'||!line.trim()||line.length>2048||/[\r\n]/.test(line)||typeof salt!=='string'||!/^[a-f0-9]{64}$/.test(salt)||typeof proof!=='string')throw Error('Invalid line.')
  const result=await verify(pack(line,salt),proof,pin)
  if(rows.length&&(result.root!==root||result.fingerprint!==fingerprint||result.count!==count||rows.some(r=>r.index===result.index)))throw Error('Mixed documents or duplicate lines.')
  rows.push({line,index:result.index})
  ;({root,fingerprint,count}=result)
 }
 return {root,fingerprint,count,rows:rows.sort((a,b)=>a.index-b.index)}
}
