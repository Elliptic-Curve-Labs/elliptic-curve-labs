import {it} from 'vitest'
import {signDocument,checkProof} from './reveal'
import assert from 'node:assert/strict'
for(const n of [2,3,7,64]) it('checks disclosure for '+n+' lines',async()=>{
 const text=Array.from({length:n},(_,i)=>'Line '+i+' 🔑').join('\n')
 const d=await signDocument(text),other=await signDocument(text)
 const ids=Array.from({length:n},(_,i)=>i)
 assert.equal((await checkProof(d.exportProof(ids),d.fingerprint)).rows.length,n)
 const p=d.exportProof([0])
 assert(!p.includes('Line 1'))
 assert.equal((await checkProof(p,'')).rows[0].line,'Line 0 🔑')
 await assert.rejects(checkProof(p,'wrong'))
 await assert.rejects(checkProof(p.replace('Line 0','Line 9'),''))
 await assert.rejects(checkProof(d.exportProof([0,0]),''))
 const mix=JSON.parse(p);mix.items.push(JSON.parse(other.exportProof([1])).items[0])
 await assert.rejects(checkProof(JSON.stringify(mix),''))
 console.log(n,'passed')
})
