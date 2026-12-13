import { Connection, PublicKey, Transaction, TransactionInstruction } from '@solana/web3.js';
export function memoInstruction(address:PublicKey,hash:string) {
 if(!/^[a-f0-9]{64}$/.test(hash))throw new Error('Invalid receipt hash');
 return new TransactionInstruction({keys:[{pubkey:address,isSigner:true,isWritable:false}],programId:new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr'),data:Buffer.from(`nitoai:proof-receipt:v1:${hash}`)});
}
type Wallet={publicKey?:PublicKey;signTransaction?:(tx:Transaction)=>Promise<Transaction>};
export async function registerReceipt(receipt:string) {
 const w=window as Window & {phantom?:{solana?:Wallet};solflare?:Wallet;backpack?:{solana?:Wallet}};
 const wallet=[w.phantom?.solana,w.solflare,w.backpack?.solana].find(w=>w?.publicKey&&w?.signTransaction);
 if(!wallet?.publicKey||!wallet.signTransaction)throw new Error('Connect a supported Solana wallet first. Registration uses devnet SOL.');
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(receipt));const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 const connection=new Connection('https://api.devnet.solana.com','confirmed');
 const block=await connection.getLatestBlockhash();
 const tx=new Transaction({feePayer:new PublicKey(wallet.publicKey.toString()),recentBlockhash:block.blockhash}).add(memoInstruction(new PublicKey(wallet.publicKey.toString()),hash));
 const signed=await wallet.signTransaction(tx);const signature=await connection.sendRawTransaction(signed.serialize());
 const result=await connection.confirmTransaction({...block,signature},'confirmed');if(result.value.err)throw new Error(`Registration failed: ${signature}`);
 return {hash,signature,url:`https://explorer.solana.com/tx/${signature}?cluster=devnet`,network:'Solana devnet',meaning:'Receipt hash timestamp only; no on-chain proof verification'};
}
