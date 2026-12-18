import {it} from 'vitest'
import assert from 'node:assert/strict'
import {baseline,block} from '../drift/drift'
import {rescue,demo} from './rescue'
it('reconstructs alternating damage and refuses incomplete output',async()=>{
 const r=await demo()
 assert(r.file)
 assert.equal(r.file.size,32*block)
 const bytes=new Uint8Array(await r.file.arrayBuffer())
 assert(bytes.every((v,i)=>v===Math.floor(i/block)))
 assert.equal(r.sources.filter(s=>s===0).length,16)
 const fail=await demo(true)
 assert.deepEqual(fail.missing,[12])
 assert.equal(fail.file,null)
})
it('handles partial blocks, truncation and trust failures',async()=>{
 const b=new Uint8Array(block+7)
 const file=new Blob([b])
 const s=await baseline(file)
 b[0]=1
 const copies=[file.slice(0,block),new Blob([b])]
 const result=await rescue(copies,s.raw,s.fingerprint)
 assert(result.file)
 assert.deepEqual(await result.file.arrayBuffer(),await file.arrayBuffer())
 await assert.rejects(rescue(copies,s.raw,'bad'))
 const m=JSON.parse(s.raw);m.hashes[0]='0'.repeat(64)
 await assert.rejects(rescue(copies,JSON.stringify(m),''))
})