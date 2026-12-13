import {spawn} from 'node:child_process';
import SEAL from 'node-seal';
const base=process.env.SMOKE_URL||'http://localhost:3117';
const server=process.env.SMOKE_URL?null:spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3117','--hostname','127.0.0.1'],{stdio:'inherit'});
try {
 for(let i=0;i<40;i++){try{const r=await fetch(base,{signal:AbortSignal.timeout(2000)});if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 async function post(action,data){const r=await fetch(base+'/api/research/'+action,{signal:AbortSignal.timeout(20000),method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(data)});const d=await r.json();if(!r.ok)throw Error(JSON.stringify(d));return d;}
 for(const op of ['digest','network.send']){const r=await post('execute',{operation:op,input:'test'});console.log(op,r.decision.allowed,r.issuer);if(r.decision.allowed!==(op==='digest'))throw Error('Policy failure');}
 const p=await post('prove',{x:7});const good=await post('verify',p),bad=await post('verify',{...p,publicSignals:['73']});console.log('proof',good.valid,'tampered',bad.valid);if(!good.valid||bad.valid)throw Error('Proof failure');
 console.log('replay blocked', (await post('benchmark',{})).blocked);
 const seal=await SEAL();const parms=seal.EncryptionParameters(seal.SchemeType.bfv);parms.setPolyModulusDegree(4096);parms.setCoeffModulus(seal.CoeffModulus.BFVDefault(4096,seal.SecurityLevel.tc128));parms.setPlainModulus(seal.PlainModulus.Batching(4096,20));const ctx=seal.Context(parms,true,seal.SecurityLevel.tc128),kg=seal.KeyGenerator(ctx),pk=kg.createPublicKey(),sk=kg.secretKey(),enc=seal.Encryptor(ctx,pk),dec=seal.Decryptor(ctx,sk),encoder=seal.BatchEncoder(ctx),plain=seal.PlainText(),cipher=seal.CipherText(),result=seal.CipherText(),out=seal.PlainText();encoder.encode(Int32Array.from([7]),plain);enc.encrypt(plain,cipher);const answer=await post('fhe',{ciphertext:cipher.save()});result.load(ctx,answer.ciphertext);dec.decrypt(result,out);const value=encoder.decode(out)[0];console.log('fhe',value,answer.evaluationMs);if(value!==23)throw Error('FHE failure');
 for(const route of ['/research','/about','/models','/playground','/research/licenses.txt','/research/verification-key.json']){const r=await fetch(base+route);console.log(route,r.status);if(!r.ok)throw Error('Route failed');}
}finally{server?.kill();}
process.exit(0);
