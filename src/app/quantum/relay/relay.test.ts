import {it} from 'vitest'
import assert from 'node:assert/strict'
import {signDocument,checkProof} from '../reveal/reveal'
import {mergeReceipts} from './relay'

it('merges overlapping disclosures and preserves original verification',async()=>{
 const d=await signDocument('private budget\napproved\nsecret name\ncompleted')
 const a=d.exportProof([3,1]),b=d.exportProof([0,1])
 const merged=await mergeReceipts([a,b],d.fingerprint)
 assert.equal(merged.overlap,1)
 assert.deepEqual(merged.rows.map(x=>x.index),[0,1,3])
 const out=await merged.exportLines([1])
 assert(!out.includes('private budget')&&!out.includes('completed'))
 const checked=await checkProof(out,d.fingerprint)
 assert.equal(checked.root,d.root)
 assert.deepEqual(checked.rows,[{index:1,line:'approved'}])
 await assert.rejects(merged.exportLines([2]))
 await assert.rejects(mergeReceipts([a],'wrong'))
 await assert.rejects(mergeReceipts([a.replace('approved','denied')]))
 const other=await signDocument('a\nb')
 await assert.rejects(mergeReceipts([a,other.exportProof([0])]))
})
