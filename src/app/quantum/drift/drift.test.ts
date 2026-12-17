import {it} from 'vitest'
import assert from 'node:assert/strict'
import {baseline,compare,block} from './drift'
it('verifies snapshots, localizes edits and rejects tampering',async()=>{
 const bytes=new Uint8Array(3*block),file=new Blob([bytes])
 const {raw,fingerprint}=await baseline(file)
 assert((await compare(file,raw,fingerprint)).match)
 bytes[block]^=1
 assert.deepEqual((await compare(new Blob([bytes]),raw)).states,['same','changed','same'])
 assert.deepEqual((await compare(file.slice(0,block),raw)).states,['same','removed','removed'])
 assert.deepEqual((await compare(new Blob([file,'a']),raw)).states,['same','same','same','added'])
 await assert.rejects(compare(file,raw,'bad'))
 const m=JSON.parse(raw);m.hashes[0]='0'.repeat(64)
 await assert.rejects(compare(file,JSON.stringify(m)))
 const empty=new Blob([])
 assert((await compare(empty,(await baseline(empty)).raw)).match)
})