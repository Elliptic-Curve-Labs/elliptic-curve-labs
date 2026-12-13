import {ed25519 as curve} from '@noble/curves/ed25519.js'
import {ml_dsa44 as ml} from '@noble/post-quantum/ml-dsa.js'

const el=id=>document.getElementById(id)
for(let i=0;i<34;i++)el('waves').innerHTML+='<ellipse cx="160" cy="115" rx="146" ry="'+(15+i*1.75)+'" transform="rotate('+(i*2-38)+' 160 115)" stroke="'+(i<17?'#23b7ae':'#65efcf')+'" opacity=".54"/>'
const raw=el('raw'),flip=el('flip'),result=el('result'),heading=el('statusText'),note=el('note')
let revision=0,changed=false
function reset(){revision++;changed=false;flip.disabled=true;flip.textContent='Flip one bit';heading.textContent='Ready';result.replaceChildren();note.textContent=''}
raw.oninput=reset
function base58(a){
 let x=0n,s=''
 for(const v of a)x=x*256n+BigInt(v)
 while(x){s='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[Number(x%58n)]+s;x/=58n}
 for(const v of a){if(v)break;s='1'+s}
 return s
}
function check(ok){if(!ok)throw Error('Malformed or unsupported transaction. Use legacy or v0 wire bytes.')}
function parse(a){
 let p=0
 function take(n){check(p+n<=a.length);let bytes=a.slice(p,p+n);p+=n;return bytes}
 const byte=()=>take(1)[0]
 function count(){let n=byte();if(n<128)return n;let h=byte();check(h>0&&h<128);return (n&127)+128*h}
 let n=count();check(n>0&&n<=19)
 const signatures=Array.from({length:n},()=>take(64)),msg=a.slice(p),v=msg[0]===128
 if(v)byte()
 check(byte()===n&&byte()<n)
 const readonly=byte(),size=count()
 check(size>=n+readonly)
 const keys=Array.from({length:size},()=>take(32))
 take(32)
 let indices=[],instructions=count()
 for(let i=0;i<instructions;i++){let program=byte();check(program>0&&program<size);indices.push(...take(count()));take(count())}
 let total=size
 if(v){let tables=count();while(tables--){take(32);total+=take(count()).length+take(count()).length}}
 check(total<=256&&indices.every(i=>i<total)&&p===a.length)
 return {msg,signatures,keys,v}
}
function error(e){heading.textContent='Unable to verify';result.textContent=e.name==='NotSupportedError'||!globalThis.crypto?.subtle?'Open in a modern browser with Ed25519 support on HTTPS or localhost.':e.message;flip.disabled=true}
async function run(){
 const id=++revision
 result.replaceChildren();heading.textContent='Checking…';flip.disabled=true
 try{
 let s=raw.value.replace(/\s/g,'');check(s.length<=1644)
 let bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0));check(bytes.length<=1232)
 let {msg,signatures,keys,v}=parse(bytes)
 if(changed)msg[msg.length-1]^=1
 let rows=[],valid=0
 for(let [i,sig] of signatures.entries()){
 let key=keys[i]
 let ok=curve.verify(sig,msg,key,{zip215:false})
 valid+=Number(ok)
 rows.push([(i?'SIGNER '+(i+1):'FEE PAYER')+' · '+(ok?'VALID':'INVALID'),base58(keys[i])])
 }
 let hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',msg)),x=>x.toString(16).padStart(2,'0')).join('')
 if(id!==revision)return
 heading.textContent=valid+' / '+signatures.length+' verified'+(changed?' · modified':'')
 heading.style.color=valid===signatures.length?'#78efca':'#ff9d99'
 rows.unshift(['FORMAT / MESSAGE',(v?'Version 0':'Legacy')+' · '+msg.length+' bytes'])
 rows.push(['SHA-256',hash])
 for(let [label,val] of rows){let l=document.createElement('small'),c=document.createElement('code');l.textContent=label;c.textContent=val;result.append(l,c)}
 flip.disabled=false
 }catch(e){if(id===revision)error(e)}
}
flip.onclick=()=>{changed=!changed;flip.textContent=changed?'Restore original':'Flip one bit';run()}
el('verify').onclick=()=>{changed=false;flip.textContent='Flip one bit';run()}
async function demo(){
 reset();let id=revision
 try{
 let pair=curve.keygen()
 let pub=pair.publicKey
 let msg=Uint8Array.of(1,0,1,3,...pub,...crypto.getRandomValues(new Uint8Array(32)),...new Uint8Array(32),...crypto.getRandomValues(new Uint8Array(32)),1,2,2,0,1,12,2,0,0,0,1,0,0,0,0,0,0,0)
 let sig=curve.sign(msg,pair.secretKey)
 if(id!==revision)return
 raw.value=btoa(String.fromCharCode(1,...sig,...msg))
 note.textContent='Local example · 1 lamport transfer with a temporary key and synthetic blockhash.'
 run()
 }catch(e){if(id===revision)error(e)}
}
el('sample').onclick=demo;demo()
const intro=document.querySelector('section p'), title=document.querySelector('h1'),tag=document.querySelector('section small')
const original=[intro.textContent,title.textContent,tag.textContent]
function switchTab(hybrid){
 el('inspector').hidden=hybrid
 el('hybrid').hidden=!hybrid
 el('tx').classList.toggle('active',!hybrid)
 el('pq').classList.toggle('active',hybrid)
 ;[intro.textContent,title.textContent,tag.textContent]=hybrid?['Compare Solana’s elliptic curve signature scheme with lattice-based ML-DSA-44 on the same message.','One message, two keys.','02  /  POST-QUANTUM LAB']:original
}
el('tx').onclick=()=>switchTab(false)
el('pq').onclick=()=>switchTab(true)
const encode=s=>new TextEncoder().encode(s)
el('connect').onclick=async()=>{
 const proof=el('proof'),wallet=window.phantom?.solana
 if(!wallet?.isPhantom){proof.textContent='Open this page in the Phantom browser or enable the Phantom extension.';return}
 try{
 const {publicKey}=await wallet.connect()
 const message=encode('Elliptic Curve Labs local ownership test on '+location.origin+'\nNo transaction. Nonce '+crypto.randomUUID())
 const {signature}=await wallet.signMessage(message,'utf8')
 const key=publicKey.toBytes()
 proof.textContent=(curve.verify(signature,message,key,{zip215:false}))?'Verified · '+publicKey.toString():'Invalid signature'
 }catch{proof.textContent='Challenge canceled or unavailable.'}
}
let record
const message=el('message'),pairs=el('pairs')
message.oninput=()=>{pairs.textContent='Message changed. Verify again or sign a new pair.'}
async function compare(create){
 const input=message.value,data=encode(input)
 message.disabled=el('sign').disabled=el('recheck').disabled=true
 try{
 if(create){
 const pair=curve.keygen()
 const ed=curve.sign(data,pair.secretKey)
 const {publicKey,secretKey}=ml.keygen()
 try{record={ed,key:pair.publicKey,publicKey,pq:ml.sign(data,secretKey)}}finally{secretKey.fill(0)}
 }
 const {ed,key,publicKey,pq}=record
 const a=curve.verify(ed,data,key,{zip215:false}),b=ml.verify(pq,data,publicKey)
 pairs.innerHTML='<h2>'+(a&&b?'Both verified':'Verification failed')+'</h2>'
 for(const [name,sig,ok] of [['Ed25519',ed,a],['ML-DSA-44',pq,b]]){
 pairs.innerHTML+='<strong>'+name+' · '+sig.length+' B</strong><meter min="0" max="'+pq.length+'" value="'+sig.length+'"></meter><small>'+(ok?'VALID':'INVALID')+'</small>'
 }
 }catch{pairs.textContent='Signing or verification failed. Try a browser with Ed25519 support.'}
 finally{message.disabled=el('sign').disabled=false;el('recheck').disabled=!record}
}
el('sign').onclick=()=>compare(true)
el('recheck').onclick=()=>compare(false)
