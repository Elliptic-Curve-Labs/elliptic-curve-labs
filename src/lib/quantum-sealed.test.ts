import {describe, expect, it} from 'vitest';
import {encode, fingerprint, openQuantum, quantumKeys, sealQuantum} from './quantum-capsule';
import {quantumSigningKeys, signQuantum} from './quantum-signatures';
import {openSignedQuantum, sealSignedQuantum} from './quantum-sealed';
describe('quantum sealed messages',()=>{
 it('round trips and rejects sender substitution, wrong recipients and tampering',async()=>{
  const receiver=quantumKeys(), signer=quantumSigningKeys(), other=quantumKeys();
  const expected=await fingerprint(signer.publicKey);
  const capsule=await sealSignedQuantum(encode(receiver.publicKey),'Private test message',signer);
  expect(await openSignedQuantum(capsule,receiver,expected)).toBe('Private test message');
  await expect(openSignedQuantum(capsule,receiver,'0'.repeat(64))).rejects.toThrow();
  await expect(openSignedQuantum(capsule,other,expected)).rejects.toThrow();
  const tampered=JSON.parse(capsule);tampered.encrypted=(tampered.encrypted[0]==='A'?'B':'A')+tampered.encrypted.slice(1);
  await expect(openSignedQuantum(JSON.stringify(tampered),receiver,expected)).rejects.toThrow();
  const signed=await openQuantum(capsule,receiver);
  const forwarded=await sealQuantum(encode(other.publicKey),signed);
  await expect(openSignedQuantum(forwarded,other,expected)).rejects.toThrow('bound');
  const unsigned=await sealQuantum(encode(receiver.publicKey),'plain message');
  await expect(openSignedQuantum(unsigned,receiver,expected)).rejects.toThrow();
  const unrelated=await sealQuantum(encode(receiver.publicKey),signQuantum('ordinary signature',signer));
  await expect(openSignedQuantum(unrelated,receiver,expected)).rejects.toThrow();
 });
 it('enforces byte limits and handles worst-case JSON escaping',async()=>{
  const receiver=quantumKeys(), signer=quantumSigningKeys(), key=encode(receiver.publicKey), id=await fingerprint(signer.publicKey);
  for(const message of ['x'.repeat(512),'\u0000'.repeat(512),'😀'.repeat(128)]){
   const capsule=await sealSignedQuantum(key,message,signer);
   expect(await openSignedQuantum(capsule,receiver,id)).toBe(message);
  }
  await expect(sealSignedQuantum(key,'😀'.repeat(129),signer)).rejects.toThrow('512');
  await expect(sealSignedQuantum(key,'',signer)).rejects.toThrow();
 });
});
