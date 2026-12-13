import { groth16 } from 'snarkjs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
export const MODEL_ID='nito-polynomial-neuron-v1';
export async function prove(x:number) {
  const start=performance.now();
  const root=path.join(process.cwd(),'public/research');
  const {proof,publicSignals}=await groth16.fullProve({x},path.join(root,'inference.wasm'),path.join(root,'inference.zkey'),undefined,undefined,{singleThread:true});
  return {model:MODEL_ID,proof,publicSignals,provingMs:performance.now()-start,setup:'Experimental single-party Groth16 setup',statement:'Exists an 8-bit x such that y=x²+3x+2. Server sees x; public verifier does not receive it.'};
}
export async function verifyProof(proof:Parameters<typeof groth16.verify>[2],publicSignals:string[]) {
  const key=JSON.parse(await readFile(path.join(process.cwd(),'public/research/verification-key.json'),'utf8'));
  const start=performance.now();
  const valid=publicSignals.length===1 && await groth16.verify(key,publicSignals,proof);
  return {valid,model:MODEL_ID,verificationMs:performance.now()-start};
}
