import {it,expect} from 'vitest';
import {PublicKey} from '@solana/web3.js';
import {memoInstruction} from './solana';
it('constructs only a signed memo instruction, never a transfer',()=>{const i=memoInstruction(new PublicKey('11111111111111111111111111111111'),'a'.repeat(64));expect(i.programId.toString()).toBe('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');expect(i.keys[0].isWritable).toBe(false);expect(i.data.toString()).toBe('nitoai:proof-receipt:v1:'+'a'.repeat(64));expect(()=>memoInstruction(i.programId,'bad')).toThrow();});
