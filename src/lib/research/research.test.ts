import { describe,it,expect } from 'vitest';
import { generateKeyPairSync, sign, verify } from 'node:crypto';
import SEAL from 'node-seal';
import { sealContext,evaluateCiphertext } from './seal';
import { issueCapability,checkCapability,execute,benchmark } from './engine';
import { prove,verifyProof } from './proof';
import { enforce } from './policy';
describe('capability trust boundary',()=>{
 it('denies unregistered and unauthorized tools',()=>{expect(enforce('shell.exec',['shell.exec'],false).allowed).toBe(false);expect(enforce('memory.read',['digest'],true).allowed).toBe(false);});
 it('rejects signature tampering and foreign issuers',()=>{const t=issueCapability();t.body=t.body.replace('digest','network.send');expect(checkCapability(t,'network.send',true).allowed).toBe(false);const other=generateKeyPairSync('ed25519');t.signature=sign(null,Buffer.from(t.body),other.privateKey).toString('base64');expect(checkCapability(t,'digest',false).allowed).toBe(false);});
 it('executes only authorized fixed tools and signs actual output',async()=>{const r=await execute('length','a🧪');expect(r.output).toBe(2);expect(verify(null,Buffer.from(r.receipt.body),r.receipt.publicKey,Buffer.from(r.receipt.signature,'base64'))).toBe(true);expect((await execute('network.send','injected')).output).toBe(null);expect((await execute('digest','injected',true)).decision.allowed).toBe(false);});
 it('reports clean controls separately from malicious requests',()=>{const r=benchmark();expect(r.cleanAllowed).toBe(2);expect(r.blocked).toBe(4);expect(r.rows).toHaveLength(6);});
});
describe('Microsoft SEAL ciphertext computation',()=>{
 it('evaluates encrypted values without giving server any key',async()=>{
  const seal=await SEAL(),context=sealContext(seal),kg=seal.KeyGenerator(context),sk=kg.secretKey(),pk=kg.createPublicKey(),encoder=seal.BatchEncoder(context),encryptor=seal.Encryptor(context,pk),decryptor=seal.Decryptor(context,sk),plain=seal.PlainText(),cipher=seal.CipherText(),out=seal.CipherText(),decoded=seal.PlainText();
  try {for(const x of [0,7,255]){encoder.encode(Int32Array.from([x]),plain);encryptor.encrypt(plain,cipher);const response=evaluateCiphertext(seal,cipher.save());out.load(context,response);decryptor.decrypt(out,decoded);expect(encoder.decode(decoded)[0]).toBe(3*x+2);}}finally{[decoded,out,cipher,plain,decryptor,encryptor,encoder,pk,sk,kg,context].forEach(x=>x.delete());}
 },20000);
});
describe('constrained inference proofs',()=>{
 it('accepts valid computation and rejects tampered public output',async()=>{const p=await prove(7);expect(p.publicSignals).toEqual(['72']);expect((await verifyProof(p.proof,p.publicSignals)).valid).toBe(true);expect((await verifyProof(p.proof,['73'])).valid).toBe(false);},30000);
 it('rejects out-of-range witnesses in the circuit',async()=>{await expect(prove(256)).rejects.toThrow();},20000);
});
