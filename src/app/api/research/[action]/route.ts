import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, benchmark } from '@/lib/research/engine';
export const runtime='nodejs';
export const maxDuration=60;
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request,{params}:{params:Promise<{action:string}>}) {
 if(request.headers.get('origin')!==new URL(request.url).origin)return reply({error:'Origin mismatch'},403);
 try {
  const raw=await request.text(); if(raw.length>700000)return reply({error:'Request too large'},413);
  const data=JSON.parse(raw); const {action}=await params;
  if(action==='execute') { const d=z.object({operation:z.string().max(50),input:z.string().max(8000),tamper:z.boolean().default(false)}).parse(data);return reply(await execute(d.operation,d.input,d.tamper)); }
  if(action==='frontier') { const d=z.object({model:z.string().min(1).max(150),apiKey:z.string().min(10).max(512)}).parse(data);return reply(await (await import('@/lib/research/frontier')).frontierBenchmark(d.model,d.apiKey)); }
  if(action==='benchmark')return reply(benchmark());
  if(action==='fhe') {
   const d=z.object({ciphertext:z.string().min(100).max(600000).regex(/^[A-Za-z0-9+/=]+$/)}).parse(data);
   const seal=await (await import('node-seal')).default();
   const {evaluateCiphertext}=await import('@/lib/research/seal');
   const start=performance.now(); const ciphertext=evaluateCiphertext(seal,d.ciphertext);
   return reply({ciphertext,evaluationMs:performance.now()-start});
  }
  if(action==='prove') { const {x}=z.object({x:z.number().int().min(0).max(255)}).parse(data);return reply(await (await import('@/lib/research/proof')).prove(x)); }
  if(action==='verify') {
   const d=z.object({publicSignals:z.array(z.string().regex(/^\d{1,78}$/)).length(1),proof:z.object({pi_a:z.array(z.string()).length(3),pi_b:z.array(z.array(z.string()).length(2)).length(3),pi_c:z.array(z.string()).length(3),protocol:z.literal('groth16'),curve:z.literal('bn128')})}).parse(data);
   return reply(await (await import('@/lib/research/proof')).verifyProof(d.proof,d.publicSignals));
  }
  return reply({error:'Unknown research operation'},404);
 } catch(error) { return reply({error:error instanceof z.ZodError?'Invalid input or unsupported proof format':'Cryptographic operation failed. Check the input and retry.'},400); }
}
