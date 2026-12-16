import {checkProof} from '../reveal/reveal'

export async function mergeReceipts(inputs:string[],pin=''){
 if(!inputs.length||inputs.length>16||inputs.reduce((n,s)=>n+s.length,0)>4000000)throw Error('Select 1–16 receipts up to 4 MB combined.')
 const entries=new Map<number,{line:string,salt:string,proof:string}>()
 let root='',fingerprint='',count=0,total=0
 for(const raw of inputs){
  const checked=await checkProof(raw,pin)
  if(root&&(root!==checked.root||fingerprint!==checked.fingerprint||count!==checked.count))throw Error('Receipts must share the same signed document and key.')
  root=checked.root;fingerprint=checked.fingerprint;count=checked.count
  for(const {line,salt,proof} of JSON.parse(raw).items){
   const {version,count,index,path,root,key,signature}=JSON.parse(proof)
   entries.set(index,{line,salt,proof:JSON.stringify({version,count,index,path,root,key,signature})})
   total++
  }
 }
 const rows=Array.from(entries,([index,{line}])=>({index,line})).sort((a,b)=>a.index-b.index)
 return {rows,count,root,fingerprint,overlap:total-rows.length,async exportLines(ids:number[]){
  if(!ids.length||ids.some(i=>!entries.has(i)))throw Error('Choose verified lines first.')
  const items=Array.from(new Set(ids)).sort((a,b)=>a-b).map(i=>entries.get(i))
  const receipt=JSON.stringify({format:'ECL-Reveal-1',items})
  const checked=await checkProof(receipt,fingerprint)
  if(checked.root!==root)throw Error('Root mismatch.')
  return receipt
 }}
}
