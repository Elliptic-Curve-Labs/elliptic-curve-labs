'use client';
import {useEffect,useRef,useState} from 'react';
import {QuantumSealed} from './quantum-sealed';

export function QuantumBunker(){
 const [locked,setLocked]=useState(false),[reason,setReason]=useState('');
 const [minutes,setMinutes]=useState(5),[hideLock,setHideLock]=useState(false),[remaining,setRemaining]=useState(300);
 const lastActivity=useRef(0);
 function lock(message:string){setReason(message);setLocked(true);}
 useEffect(()=>{
  if(locked)return;
  lastActivity.current=Date.now();
  const limit=minutes*60000;
  function check(){
   const elapsed=Date.now()-lastActivity.current;
   if(elapsed>=limit){lock('Inactivity limit reached.');return false;}
   setRemaining(Math.ceil((limit-elapsed)/1000));return true;
  }
  function activity(){if(check()){lastActivity.current=Date.now();setRemaining(minutes*60);}}
  function visibility(){if(document.hidden&&hideLock)lock('Tab left the foreground.');else check();}
  check();
  const timer=window.setInterval(check,1000);
  window.addEventListener('pointerdown',activity);window.addEventListener('keydown',activity);window.addEventListener('focus',visibility);document.addEventListener('visibilitychange',visibility);
  return()=>{clearInterval(timer);window.removeEventListener('pointerdown',activity);window.removeEventListener('keydown',activity);window.removeEventListener('focus',visibility);document.removeEventListener('visibilitychange',visibility);};
 },[locked,minutes,hideLock]);
 return <><section className="glass-panel mt-6 rounded-xl p-5 sm:p-8" aria-label="Quantum Bunker controls">
 <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Quantum Bunker · Local session defense</p><h2 className="mt-2 text-2xl">{locked?'Session sealed off.':'Keys in session. Ciphertext out.'}</h2></div>{!locked&&<button className="button-secondary" onClick={()=>lock('Emergency lock activated.')}>Lock & clear now</button>}</div>
 <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Auto-lock removes the sealed-message and receipt workspaces, clears their in-page state, and runs private-key cleanup. Save encrypted key backups before locking. Starting again creates an empty session.</p>
 {locked?<div className="mt-5"><p role="status" className="text-[var(--accent)]">{reason} In-page session cleared.</p><button className="button-primary mt-4" onClick={()=>{setLocked(false);setReason('');}}>Start fresh session</button></div>:<div className="mt-5 flex flex-wrap items-center gap-5"><label className="flex items-center gap-3 text-sm">Inactivity lock<select aria-label="Inactivity lock" className="rounded-lg border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2" value={minutes} onChange={e=>setMinutes(Number(e.target.value))}><option value={1}>1 minute</option><option value={5}>5 minutes</option><option value={15}>15 minutes</option></select></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hideLock} onChange={e=>setHideLock(e.target.checked)}/>Lock when tab is hidden</label><span className="font-mono text-xs text-[var(--accent)]" aria-label="Time until inactivity lock">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')} until lock</span></div>}
 <p className="mt-4 text-xs leading-5 text-[var(--muted)]">Session hygiene, not hardware isolation or a new encryption algorithm. Clipboard, downloaded files and other tabs are unaffected. JavaScript cannot guarantee memory erasure; background timers may be delayed. An overdue session locks when execution resumes. Hidden-tab locking can also trigger when changing apps or opening a file picker.</p>
 </section>{!locked&&<QuantumSealed/>}</>;
}
