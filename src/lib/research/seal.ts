import type { SEALLibrary } from 'node-seal/implementation/seal';
export function sealContext(seal: SEALLibrary) {
  const parameters = seal.EncryptionParameters(seal.SchemeType.bfv);
  parameters.setPolyModulusDegree(4096);
  const coefficients = seal.CoeffModulus.BFVDefault(4096, seal.SecurityLevel.tc128);
  const plainModulus = seal.PlainModulus.Batching(4096, 20);
  parameters.setCoeffModulus(coefficients); parameters.setPlainModulus(plainModulus);
  const context = seal.Context(parameters, true, seal.SecurityLevel.tc128);
  coefficients.delete(); plainModulus.delete(); parameters.delete();
  if(!context.parametersSet())throw new Error('Invalid SEAL parameters');
  return context;
}
export function evaluateCiphertext(seal: SEALLibrary, ciphertext: string) {
  const context = sealContext(seal), cipher = seal.CipherText(), result = seal.CipherText(), encoder = seal.BatchEncoder(context), weight=seal.PlainText(), bias=seal.PlainText(), evaluator=seal.Evaluator(context);
  try {
    cipher.load(context,ciphertext);
    encoder.encode(Int32Array.from({length:encoder.slotCount},()=>3),weight);
    encoder.encode(Int32Array.from({length:encoder.slotCount},()=>2),bias);
    evaluator.multiplyPlain(cipher,weight,result); evaluator.addPlain(result,bias,result);
    return result.save();
  } finally { [cipher,result,weight,bias,evaluator,encoder,context].forEach(x=>x.delete()); }
}
export async function encryptedInference(input: number, request: (ciphertext:string)=>Promise<{ciphertext:string;evaluationMs:number}>) {
  const start=performance.now();
  const seal=await (await import('node-seal')).default();
  const context=sealContext(seal), generator=seal.KeyGenerator(context), secret=generator.secretKey(), publicKey=generator.createPublicKey(), encoder=seal.BatchEncoder(context), plain=seal.PlainText(), cipher=seal.CipherText(), result=seal.CipherText(), decoded=seal.PlainText(), encryptor=seal.Encryptor(context,publicKey), decryptor=seal.Decryptor(context,secret);
  try {
    encoder.encode(Int32Array.from([input]),plain); encryptor.encrypt(plain,cipher);
    const ciphertext=cipher.save(), encryptionMs=performance.now()-start;
    const response=await request(ciphertext);
    const decryptStart=performance.now(); result.load(context,response.ciphertext); decryptor.decrypt(result,decoded);
    const output=encoder.decode(decoded)[0];
    return {output,expected:3*input+2,match:output===3*input+2,encryptionMs,evaluationMs:response.evaluationMs,decryptionMs:performance.now()-decryptStart,totalMs:performance.now()-start,ciphertextBytes:Math.floor(ciphertext.length*3/4),ciphertext:ciphertext.slice(0,320),scheme:'Microsoft SEAL BFV · 4096 · tc128 · fixed affine neuron y=3x+2'};
  } finally { [encryptor,decryptor,plain,cipher,result,decoded,encoder,publicKey,secret,generator,context].forEach(x=>x.delete()); }
}
