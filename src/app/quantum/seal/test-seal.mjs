import {seal,verify} from './seal.ts'
import assert from 'node:assert/strict'
for(const n of [2,3,5,64]){
 const files=Array.from({length:n},(_,i)=>new Blob(['file'+i]))
 const {proofs,fingerprint}=await seal(files)
 for(const [i,p] of proofs.entries())await verify(files[i],p,fingerprint)
 const p=proofs[0]
 await assert.rejects(verify(files[1],p,''))
 await assert.rejects(verify(files[0],p,'0'.repeat(64)))
 for(const k of ['signature','root','path','count','key']){
  const r=JSON.parse(p);r[k]=k==='count'?n+1:k==='path'?r.path.map(()=>'0'.repeat(64)):'00'.repeat(r[k].length/2)
  await assert.rejects(verify(files[0],JSON.stringify(r),''))
 }
 console.log(n,'verified, negative checks passed')
}
