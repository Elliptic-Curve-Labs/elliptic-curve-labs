import {it,expect} from 'vitest';
import {quantumSigningKeys,signingFingerprint} from './quantum-signatures';
import {createQuantumRotation,verifyQuantumRotation} from './quantum-rotation';
it('requires trusted old key and matching signatures from both distinct keys',async()=>{
 const a=quantumSigningKeys(),b=quantumSigningKeys(),c=quantumSigningKeys();
 const id=await signingFingerprint(a.publicKey),next=await signingFingerprint(b.publicKey);
 const packageText=await createQuantumRotation(a,b);
 expect((await verifyQuantumRotation(packageText,id)).next).toBe(next);
 await expect(createQuantumRotation(a,a)).rejects.toThrow();
 await expect(verifyQuantumRotation(packageText,'0'.repeat(64))).rejects.toThrow();
 const p=JSON.parse(packageText),other=JSON.parse(await createQuantumRotation(a,c));
 await expect(verifyQuantumRotation(JSON.stringify({...p,acceptance:other.acceptance}),id)).rejects.toThrow();
 const altered=JSON.parse(p.authorization);altered.message+=' ';
 await expect(verifyQuantumRotation(JSON.stringify({...p,authorization:JSON.stringify(altered)}),id)).rejects.toThrow();
 await expect(verifyQuantumRotation(JSON.stringify({...p,acceptance:''}),id)).rejects.toThrow();
 await expect(verifyQuantumRotation('x'.repeat(40001),id)).rejects.toThrow();
});
